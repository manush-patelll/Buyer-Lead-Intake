import { AppLayout } from '@/components/AppLayout';
import { CSVImport } from '@/components/CSVImport';

export default function ImportBuyersPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Import Buyers</h1>
          <p className="text-muted-foreground">
            Import buyer leads from a CSV file with validation and error reporting.
          </p>
        </div>
        
        <CSVImport />
      </div>
    </AppLayout>
  );
}