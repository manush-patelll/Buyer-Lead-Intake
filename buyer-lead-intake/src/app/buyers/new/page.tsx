import { AppLayout } from '@/components/AppLayout';
import { BuyerForm } from '@/components/BuyerForm';

export default function NewBuyerPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Add New Buyer</h1>
          <p className="text-muted-foreground">
            Create a new buyer lead with all the necessary information.
          </p>
        </div>
        
        <BuyerForm mode="create" />
      </div>
    </AppLayout>
  );
}