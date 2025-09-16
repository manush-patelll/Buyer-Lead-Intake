import Papa from 'papaparse';
import { csvBuyerSchema, CsvBuyerInput } from '@/lib/validations/buyer';
import { Buyer } from '@/lib/db/schema';
import { createBuyer } from './buyers';
import { ZodError } from 'zod';

export interface CsvImportError {
  row: number;
  errors: string[];
  data?: any;
}

export interface CsvImportResult {
  success: boolean;
  imported: number;
  errors: CsvImportError[];
  totalRows: number;
}

// CSV Headers mapping
export const CSV_HEADERS = [
  'fullName',
  'email',
  'phone',
  'city',
  'propertyType',
  'bhk',
  'purpose',
  'budgetMin',
  'budgetMax',
  'timeline',
  'source',
  'notes',
  'tags',
  'status'
] as const;

export const CSV_HEADER_LABELS: Record<string, string> = {
  fullName: 'Full Name',
  email: 'Email',
  phone: 'Phone',
  city: 'City',
  propertyType: 'Property Type',
  bhk: 'BHK',
  purpose: 'Purpose',
  budgetMin: 'Budget Min',
  budgetMax: 'Budget Max',
  timeline: 'Timeline',
  source: 'Source',
  notes: 'Notes',
  tags: 'Tags',
  status: 'Status'
};

// Parse CSV file and validate data
export function parseAndValidateCsv(csvContent: string, maxRows = 200): {
  validRows: CsvBuyerInput[];
  errors: CsvImportError[];
  totalRows: number;
} {
  const results = Papa.parse(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header: string) => {
      // Normalize headers (remove spaces, convert to camelCase)
      const normalized = header.trim().toLowerCase().replace(/\s+/g, '');
      const headerMap: Record<string, string> = {
        'fullname': 'fullName',
        'propertytype': 'propertyType',
        'budgetmin': 'budgetMin',
        'budgetmax': 'budgetMax',
      };
      return headerMap[normalized] || normalized;
    }
  });

  const data = results.data as any[];
  const totalRows = data.length;

  if (totalRows > maxRows) {
    return {
      validRows: [],
      errors: [{
        row: 0,
        errors: [`CSV contains ${totalRows} rows. Maximum allowed is ${maxRows} rows.`]
      }],
      totalRows
    };
  }

  const validRows: CsvBuyerInput[] = [];
  const errors: CsvImportError[] = [];

  data.forEach((row, index) => {
    const rowNumber = index + 1;

    try {
      const validatedRow = csvBuyerSchema.parse(row);
      validRows.push(validatedRow);
    } catch (error) {
      if (error instanceof ZodError) {
        errors.push({
          row: rowNumber,
          errors: error.errors.map(err => `${err.path.join('.')}: ${err.message}`),
          data: row
        });
      } else {
        errors.push({
          row: rowNumber,
          errors: ['Unknown validation error'],
          data: row
        });
      }
    }
  });

  return { validRows, errors, totalRows };
}

// Import buyers from CSV
export async function importBuyersFromCsv(
  csvContent: string,
  ownerId: string,
  userId?: string,
  ip?: string
): Promise<CsvImportResult> {
  const { validRows, errors, totalRows } = parseAndValidateCsv(csvContent);

  if (errors.length > 0 && validRows.length === 0) {
    return {
      success: false,
      imported: 0,
      errors,
      totalRows
    };
  }

  // Import valid rows in a transaction-like manner
  const importErrors: CsvImportError[] = [...errors];
  let imported = 0;

  for (let i = 0; i < validRows.length; i++) {
    const row = validRows[i];
    const rowNumber = i + 1;

    try {
      await createBuyer(row, ownerId, userId, ip);
      imported++;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Import failed';
      importErrors.push({
        row: rowNumber,
        errors: [errorMessage],
        data: row
      });
    }
  }

  return {
    success: imported > 0,
    imported,
    errors: importErrors,
    totalRows
  };
}

// Export buyers to CSV
export function exportBuyersToCSV(buyers: Buyer[]): string {
  const csvData = buyers.map(buyer => ({
    fullName: buyer.fullName,
    email: buyer.email || '',
    phone: buyer.phone,
    city: buyer.city,
    propertyType: buyer.propertyType,
    bhk: buyer.bhk || '',
    purpose: buyer.purpose,
    budgetMin: buyer.budgetMin || '',
    budgetMax: buyer.budgetMax || '',
    timeline: buyer.timeline,
    source: buyer.source,
    notes: buyer.notes || '',
    tags: Array.isArray(buyer.tags) ? buyer.tags.join(', ') : '',
    status: buyer.status
  }));

  return Papa.unparse(csvData, {
    header: true,
    columns: CSV_HEADERS as any
  });
}

// Generate CSV template
export function generateCSVTemplate(): string {
  const templateData = [{
    fullName: 'John Doe',
    email: 'john@example.com',
    phone: '9876543210',
    city: 'Chandigarh',
    propertyType: 'Apartment',
    bhk: '2',
    purpose: 'Buy',
    budgetMin: '5000000',
    budgetMax: '7000000',
    timeline: '3-6m',
    source: 'Website',
    notes: 'Looking for a 2BHK apartment in Sector 20',
    tags: 'urgent, first-time buyer',
    status: 'New'
  }];

  return Papa.unparse(templateData, {
    header: true,
    columns: CSV_HEADERS as any
  });
}

// Validate CSV file before upload
export function validateCSVFile(file: File): string | null {
  if (!file) return 'No file selected';
  
  if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
    return 'Please select a CSV file';
  }
  
  if (file.size > 5 * 1024 * 1024) { // 5MB limit
    return 'File size must be less than 5MB';
  }
  
  return null;
}