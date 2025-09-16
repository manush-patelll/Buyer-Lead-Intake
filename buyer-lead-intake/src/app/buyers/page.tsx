import { Suspense } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { BuyersList } from '@/components/BuyersList';

function BuyersListFallback() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="text-lg">Loading buyers...</div>
    </div>
  );
}

export default function BuyersPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Buyers</h1>
          <p className="text-muted-foreground">
            Manage and track your buyer leads with advanced filtering and search.
          </p>
        </div>
        
        <Suspense fallback={<BuyersListFallback />}>
          <BuyersList />
        </Suspense>
      </div>
    </AppLayout>
  );
}