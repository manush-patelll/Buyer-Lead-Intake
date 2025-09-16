import { db } from '@/lib/db';
import { buyers, buyerHistory, type Buyer, type NewBuyer, type NewBuyerHistory } from '@/lib/db/schema';
import { eq, and, like, or, desc, asc, count } from 'drizzle-orm';
import { CreateBuyerInput, UpdateBuyerInput, BuyerFilters } from '@/lib/validations/buyer';
import { isRateLimited, getRateLimitKey } from '@/lib/utils';

export interface BuyerWithHistory extends Buyer {
  history?: Array<{
    id: string;
    changedBy: string;
    changedAt: Date;
    diff: Record<string, { old: any; new: any }>;
  }>;
}

export interface BuyersListResult {
  buyers: Buyer[];
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Rate limit checking
export function checkRateLimit(userId?: string, ip?: string): boolean {
  return isRateLimited(getRateLimitKey(userId, ip), 10, 60000); // 10 requests per minute
}

// Create a new buyer
export async function createBuyer(
  data: CreateBuyerInput,
  ownerId: string,
  userId?: string,
  ip?: string
): Promise<Buyer> {
  // Rate limiting
  if (checkRateLimit(userId, ip)) {
    throw new Error('Rate limit exceeded. Please try again later.');
  }

  const buyerData: NewBuyer = {
    ...data,
    ownerId,
    tags: data.tags || [],
  };

  const [newBuyer] = await db.insert(buyers).values(buyerData).returning();
  
  // Create history entry
  await createHistoryEntry(newBuyer.id, ownerId, {
    created: { old: null, new: 'Lead created' }
  });

  return newBuyer;
}

// Get buyer by ID
export async function getBuyerById(id: string, userId?: string, userRole?: string): Promise<BuyerWithHistory | null> {
  const buyer = await db.select().from(buyers).where(eq(buyers.id, id)).get();
  
  if (!buyer) return null;

  // Check ownership (unless admin)
  if (userRole !== 'admin' && buyer.ownerId !== userId) {
    throw new Error('Unauthorized: You can only view your own leads');
  }

  // Get history (last 5 entries)
  const history = await db
    .select()
    .from(buyerHistory)
    .where(eq(buyerHistory.buyerId, id))
    .orderBy(desc(buyerHistory.changedAt))
    .limit(5);

  return {
    ...buyer,
    history,
  };
}

// Update buyer
export async function updateBuyer(
  id: string,
  data: Omit<UpdateBuyerInput, 'id'>,
  currentUser: { id: string; role: string },
  userId?: string,
  ip?: string
): Promise<Buyer> {
  // Rate limiting
  if (checkRateLimit(userId, ip)) {
    throw new Error('Rate limit exceeded. Please try again later.');
  }

  // Get current buyer for ownership and concurrency checks
  const currentBuyer = await db.select().from(buyers).where(eq(buyers.id, id)).get();
  
  if (!currentBuyer) {
    throw new Error('Buyer not found');
  }

  // Check ownership (unless admin)
  if (currentUser.role !== 'admin' && currentBuyer.ownerId !== currentUser.id) {
    throw new Error('Unauthorized: You can only edit your own leads');
  }

  // Concurrency check
  if (data.updatedAt && currentBuyer.updatedAt.getTime() !== data.updatedAt.getTime()) {
    throw new Error('Record has been modified by another user. Please refresh and try again.');
  }

  // Create diff for history
  const diff: Record<string, { old: any; new: any }> = {};
  const updateData: Partial<NewBuyer> = {};

  for (const [key, value] of Object.entries(data)) {
    if (key === 'updatedAt') continue;
    if (currentBuyer[key as keyof Buyer] !== value) {
      diff[key] = {
        old: currentBuyer[key as keyof Buyer],
        new: value,
      };
      updateData[key as keyof NewBuyer] = value as any;
    }
  }

  // If no changes, return current buyer
  if (Object.keys(diff).length === 0) {
    return currentBuyer;
  }

  updateData.updatedAt = new Date();

  // Update buyer
  const [updatedBuyer] = await db
    .update(buyers)
    .set(updateData)
    .where(eq(buyers.id, id))
    .returning();

  // Create history entry
  await createHistoryEntry(id, currentUser.id, diff);

  return updatedBuyer;
}

// Delete buyer
export async function deleteBuyer(
  id: string,
  currentUser: { id: string; role: string }
): Promise<void> {
  const buyer = await db.select().from(buyers).where(eq(buyers.id, id)).get();
  
  if (!buyer) {
    throw new Error('Buyer not found');
  }

  // Check ownership (unless admin)
  if (currentUser.role !== 'admin' && buyer.ownerId !== currentUser.id) {
    throw new Error('Unauthorized: You can only delete your own leads');
  }

  await db.delete(buyers).where(eq(buyers.id, id));
}

// List buyers with filtering and pagination
export async function listBuyers(
  filters: BuyerFilters,
  currentUser?: { id: string; role: string }
): Promise<BuyersListResult> {
  let query = db.select().from(buyers);
  let countQuery = db.select({ count: count() }).from(buyers);

  // Build where conditions
  const conditions = [];

  // User can only see their own leads (unless admin)
  if (currentUser && currentUser.role !== 'admin') {
    conditions.push(eq(buyers.ownerId, currentUser.id));
  }

  // Search filter
  if (filters.search) {
    const searchCondition = or(
      like(buyers.fullName, `%${filters.search}%`),
      like(buyers.phone, `%${filters.search}%`),
      like(buyers.email, `%${filters.search}%`)
    );
    conditions.push(searchCondition);
  }

  // Other filters
  if (filters.city) {
    conditions.push(eq(buyers.city, filters.city));
  }
  if (filters.propertyType) {
    conditions.push(eq(buyers.propertyType, filters.propertyType));
  }
  if (filters.status) {
    conditions.push(eq(buyers.status, filters.status));
  }
  if (filters.timeline) {
    conditions.push(eq(buyers.timeline, filters.timeline));
  }

  // Apply where conditions
  if (conditions.length > 0) {
    const whereCondition = conditions.length === 1 ? conditions[0] : and(...conditions);
    query = query.where(whereCondition);
    countQuery = countQuery.where(whereCondition);
  }

  // Sorting
  const sortColumn = buyers[filters.sortBy as keyof typeof buyers];
  const sortOrder = filters.sortOrder === 'asc' ? asc(sortColumn) : desc(sortColumn);
  query = query.orderBy(sortOrder);

  // Pagination
  const offset = (filters.page - 1) * filters.limit;
  query = query.limit(filters.limit).offset(offset);

  // Execute queries
  const [buyersList, totalResult] = await Promise.all([
    query,
    countQuery,
  ]);

  const totalCount = totalResult[0]?.count || 0;
  const totalPages = Math.ceil(totalCount / filters.limit);

  return {
    buyers: buyersList,
    totalCount,
    page: filters.page,
    limit: filters.limit,
    totalPages,
  };
}

// Create history entry helper
async function createHistoryEntry(
  buyerId: string,
  changedBy: string,
  diff: Record<string, { old: any; new: any }>
): Promise<void> {
  const historyData: NewBuyerHistory = {
    buyerId,
    changedBy,
    diff,
  };

  await db.insert(buyerHistory).values(historyData);
}

// Get buyer statistics
export async function getBuyerStats(userId?: string, role?: string) {
  let query = db.select().from(buyers);
  
  if (role !== 'admin' && userId) {
    query = query.where(eq(buyers.ownerId, userId));
  }

  const allBuyers = await query;
  
  const total = allBuyers.length;
  const newLeads = allBuyers.filter(b => b.status === 'New').length;
  const converted = allBuyers.filter(b => b.status === 'Converted').length;
  
  // Recent leads (this week)
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const recentLeads = allBuyers.filter(b => new Date(b.createdAt) >= weekAgo).length;

  return {
    total,
    newLeads,
    converted,
    recentLeads,
  };
}