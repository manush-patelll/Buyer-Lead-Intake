import { NextResponse } from 'next/server';
import { generateCSVTemplate } from '@/lib/services/csv';

// GET /api/buyers/template - Download CSV template
export async function GET() {
  try {
    const csvContent = generateCSVTemplate();

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="buyers-template.csv"',
      },
    });

  } catch (error) {
    console.error('Error generating template:', error);

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}