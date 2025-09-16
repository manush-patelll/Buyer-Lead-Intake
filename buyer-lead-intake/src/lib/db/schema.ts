import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { createId } from '@paralleldrive/cuid2';

// Users table for simple auth
export const users = sqliteTable('users', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  email: text('email').notNull().unique(),
  name: text('name'),
  role: text('role', { enum: ['user', 'admin'] }).notNull().default('user'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
});

// Buyers (leads) table
export const buyers = sqliteTable('buyers', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  fullName: text('full_name').notNull(),
  email: text('email'),
  phone: text('phone').notNull(),
  city: text('city', { enum: ['Chandigarh', 'Mohali', 'Zirakpur', 'Panchkula', 'Other'] }).notNull(),
  propertyType: text('property_type', { enum: ['Apartment', 'Villa', 'Plot', 'Office', 'Retail'] }).notNull(),
  bhk: text('bhk', { enum: ['1', '2', '3', '4', 'Studio'] }),
  purpose: text('purpose', { enum: ['Buy', 'Rent'] }).notNull(),
  budgetMin: integer('budget_min'),
  budgetMax: integer('budget_max'),
  timeline: text('timeline', { enum: ['0-3m', '3-6m', '>6m', 'Exploring'] }).notNull(),
  source: text('source', { enum: ['Website', 'Referral', 'Walk-in', 'Call', 'Other'] }).notNull(),
  status: text('status', { enum: ['New', 'Qualified', 'Contacted', 'Visited', 'Negotiation', 'Converted', 'Dropped'] })
    .notNull().default('New'),
  notes: text('notes'),
  tags: text('tags', { mode: 'json' }).$type<string[]>().default([]),
  ownerId: text('owner_id').notNull().references(() => users.id),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date())
    .$onUpdate(() => new Date()),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
});

// Buyer history table for tracking changes
export const buyerHistory = sqliteTable('buyer_history', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  buyerId: text('buyer_id').notNull().references(() => buyers.id, { onDelete: 'cascade' }),
  changedBy: text('changed_by').notNull().references(() => users.id),
  changedAt: integer('changed_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
  diff: text('diff', { mode: 'json' }).$type<Record<string, { old: any; new: any }>>().notNull(),
});

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Buyer = typeof buyers.$inferSelect;
export type NewBuyer = typeof buyers.$inferInsert;
export type BuyerHistory = typeof buyerHistory.$inferSelect;
export type NewBuyerHistory = typeof buyerHistory.$inferInsert;