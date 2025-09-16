import { NextRequest, NextResponse } from 'next/server';
import { importBuyersFromCsv } from '@/lib/services/csv';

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

// POST /api/buyers/import - Import buyers from CSV
export async function POST(request: NextRequest) {
  try {
    const currentUser = getCurrentUser(request);
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type and size
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      return NextResponse.json(
        { error: 'Please upload a CSV file' },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      return NextResponse.json(
        { error: 'File size must be less than 5MB' },
        { status: 400 }
      );
    }

    const csvContent = await file.text();
    
    // Get client IP for rate limiting
    const clientIP = request.headers.get('x-forwarded-for') || 'unknown';

    const result = await importBuyersFromCsv(
      csvContent,
      currentUser.id,
      currentUser.id,
      clientIP
    );

    if (!result.success && result.imported === 0) {
      return NextResponse.json(
        { 
          error: 'Import failed', 
          details: result.errors,
          totalRows: result.totalRows 
        },
        { status: 400 }
      );
    }

    return NextResponse.json(result, { 
      status: result.success ? 200 : 207 // 207 for partial success
    });

  } catch (error) {
    console.error('Error importing CSV:', error);
    
    if (error instanceof Error && error.message.includes('Rate limit')) {
      return NextResponse.json(
        { error: error.message },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}