import { NextRequest, NextResponse } from 'next/server';
import { listBuyers } from '@/lib/services/buyers';
import { exportBuyersToCSV } from '@/lib/services/csv';
import { buyerFiltersSchema } from '@/lib/validations/buyer';
import { ZodError } from 'zod';

// Helper to get current user from request (demo implementation)
function getCurrentUser(request: NextRequest) {
  const userHeader = request.headers.get('x-demo-user');
  if (!userHeader) return null;
  
  try {
    return JSON.parse(userHeader);
  } catch {
    return null;
  }
}

// GET /api/buyers/export - Export buyers to CSV with filters
export async function GET(request: NextRequest) {
  try {
    const currentUser = getCurrentUser(request);
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    
    // Get filters from query parameters
    const filters = {
      search: searchParams.get('search') || undefined,
      city: searchParams.get('city') || undefined,
      propertyType: searchParams.get('propertyType') || undefined,
      status: searchParams.get('status') || undefined,
      timeline: searchParams.get('timeline') || undefined,
      page: 1, // Always start from page 1 for export
      limit: 1000, // Export up to 1000 records at once
      sortBy: (searchParams.get('sortBy') as any) || 'updatedAt',
      sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
    };

    // Validate filters
    const validatedFilters = buyerFiltersSchema.parse(filters);

    // Get buyers with the applied filters
    const result = await listBuyers(validatedFilters, currentUser);

    if (result.buyers.length === 0) {
      return NextResponse.json(
        { error: 'No buyers found to export' },
        { status: 404 }
      );
    }

    // Convert to CSV
    const csvContent = exportBuyersToCSV(result.buyers);

    // Generate filename with current date and filters info
    const date = new Date().toISOString().split('T')[0];
    let filename = `buyers-export-${date}`;
    
    if (Object.values(filters).some(v => v !== undefined && v !== '')) {
      filename += '-filtered';
    }
    
    filename += '.csv';

    // Return CSV file
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'X-Total-Count': result.totalCount.toString(),
        'X-Exported-Count': result.buyers.length.toString(),
      },
    });

  } catch (error) {
    console.error('Error exporting CSV:', error);
    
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