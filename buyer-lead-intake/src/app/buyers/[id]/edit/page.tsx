'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Buyer } from '@/lib/db/schema';
import { apiClient } from '@/lib/api-client';
import { AppLayout } from '@/components/AppLayout';
import { BuyerForm } from '@/components/BuyerForm';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

export default function EditBuyerPage() {
  const params = useParams();
  const [buyer, setBuyer] = useState<Buyer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const buyerId = params.id as string;

  useEffect(() => {
    const loadBuyer = async () => {
      try {
        setLoading(true);
        const buyerData = await apiClient.getBuyer(buyerId);
        setBuyer(buyerData);
        setError('');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load buyer');
      } finally {
        setLoading(false);
      }
    };

    if (buyerId) {
      loadBuyer();
    }
  }, [buyerId]);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-lg">Loading buyer details...</div>
        </div>
      </AppLayout>
    );
  }

  if (error || !buyer) {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error || 'Buyer not found'}
          </div>
          <Link href="/buyers">
            <Button variant="outline">← Back to Buyers</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit {buyer.fullName}</h1>
          <p className="text-muted-foreground">
            Update the buyer information. Changes will be tracked in the history.
          </p>
        </div>
        
        <BuyerForm buyer={buyer} mode="edit" />
      </div>
    </AppLayout>
  );
}