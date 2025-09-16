import { NextRequest, NextResponse } from 'next/server';
import { createBuyer, listBuyers } from '@/lib/services/buyers';
import { createBuyerSchema, buyerFiltersSchema } from '@/lib/validations/buyer';
import { ZodError } from 'zod';

// Helper to get current user from request (demo implementation)
function getCurrentUser(request: NextRequest) {
  // In a real app, this would verify JWT token or session
  const userHeader = request.headers.get('x-demo-user');
  if (!userHeader) return null;
  
  try {
    return JSON.parse(userHeader);
  } catch {
    return null;
  }
}

// GET /api/buyers - List buyers with filters
export async function GET(request: NextRequest) {
  try {
    const currentUser = getCurrentUser(request);
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filters = {
      search: searchParams.get('search') || undefined,
      city: searchParams.get('city') || undefined,
      propertyType: searchParams.get('propertyType') || undefined,
      status: searchParams.get('status') || undefined,
      timeline: searchParams.get('timeline') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '10'),
      sortBy: searchParams.get('sortBy') || 'updatedAt',
      sortOrder: searchParams.get('sortOrder') || 'desc',
    };

    // Validate filters
    const validatedFilters = buyerFiltersSchema.parse(filters);

    const result = await listBuyers(validatedFilters, currentUser);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error listing buyers:', error);
    
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Invalid request parameters', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/buyers - Create a new buyer
export async function POST(request: NextRequest) {
  try {
    const currentUser = getCurrentUser(request);
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    // Validate request body
    const validatedData = createBuyerSchema.parse(body);

    // Get client IP for rate limiting
    const clientIP = request.headers.get('x-forwarded-for') || 'unknown';

    const newBuyer = await createBuyer(
      validatedData,
      currentUser.id,
      currentUser.id,
      clientIP
    );

    return NextResponse.json(newBuyer, { status: 201 });
  } catch (error) {
    console.error('Error creating buyer:', error);
    
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      );
    }

    if (error instanceof Error) {
      if (error.message.includes('Rate limit')) {
        return NextResponse.json(
          { error: error.message },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}