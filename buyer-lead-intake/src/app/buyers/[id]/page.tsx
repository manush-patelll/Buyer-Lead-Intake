'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Buyer } from '@/lib/db/schema';
import { apiClient } from '@/lib/api-client';
import { formatBudgetRange, formatDate } from '@/lib/utils';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface BuyerWithHistory extends Buyer {
  history?: Array<{
    id: string;
    changedBy: string;
    changedAt: Date | string;
    diff: Record<string, { old: any; new: any }>;
  }>;
}

export default function BuyerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [buyer, setBuyer] = useState<BuyerWithHistory | null>(null);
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

  const handleDelete = async () => {
    if (!buyer || !confirm('Are you sure you want to delete this buyer? This action cannot be undone.')) {
      return;
    }

    try {
      await apiClient.deleteBuyer(buyer.id);
      router.push('/buyers?deleted=true');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete buyer');
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-lg">Loading buyer details...</div>
        </div>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            Error: {error}
          </div>
          <div className="mt-4">
            <Link href="/buyers">
              <Button variant="outline">← Back to Buyers</Button>
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!buyer) {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4">Buyer Not Found</h2>
            <p className="text-muted-foreground mb-6">
              The buyer you're looking for doesn't exist or you don't have permission to view it.
            </p>
            <Link href="/buyers">
              <Button>← Back to Buyers</Button>
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  const getStatusBadgeColor = (status: string) => {
    const colors = {
      New: 'bg-blue-100 text-blue-800',
      Qualified: 'bg-green-100 text-green-800',
      Contacted: 'bg-yellow-100 text-yellow-800',
      Visited: 'bg-purple-100 text-purple-800',
      Negotiation: 'bg-orange-100 text-orange-800',
      Converted: 'bg-emerald-100 text-emerald-800',
      Dropped: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const renderFieldChange = (field: string, change: { old: any; new: any }) => {
    const fieldLabels: Record<string, string> = {
      fullName: 'Full Name',
      email: 'Email',
      phone: 'Phone',
      city: 'City',
      propertyType: 'Property Type',
      bhk: 'BHK',
      purpose: 'Purpose',
      budgetMin: 'Min Budget',
      budgetMax: 'Max Budget',
      timeline: 'Timeline',
      source: 'Source',
      status: 'Status',
      notes: 'Notes',
      tags: 'Tags',
    };

    const formatValue = (value: any) => {
      if (value === null || value === undefined) return 'Not set';
      if (Array.isArray(value)) return value.join(', ') || 'None';
      if (field.includes('budget') && typeof value === 'number') {
        return new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0,
        }).format(value);
      }
      return String(value);
    };

    return (
      <div key={field} className="text-sm">
        <span className="font-medium">{fieldLabels[field] || field}:</span>{' '}
        <span className="text-red-600">{formatValue(change.old)}</span>{' '}
        →{' '}
        <span className="text-green-600">{formatValue(change.new)}</span>
      </div>
    );
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{buyer.fullName}</h1>
            <p className="text-muted-foreground">
              Buyer lead details and history
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/buyers">
              <Button variant="outline">← Back to List</Button>
            </Link>
            <Link href={`/buyers/${buyer.id}/edit`}>
              <Button>Edit Buyer</Button>
            </Link>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                    <p className="text-lg">{buyer.fullName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Phone</label>
                    <p className="text-lg">{buyer.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <p className="text-lg">{buyer.email || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">City</label>
                    <p className="text-lg">{buyer.city}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Property Requirements */}
            <Card>
              <CardHeader>
                <CardTitle>Property Requirements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Property Type</label>
                    <p className="text-lg">{buyer.propertyType}</p>
                  </div>
                  {buyer.bhk && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">BHK</label>
                      <p className="text-lg">{buyer.bhk} BHK</p>
                    </div>
                  )}
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Purpose</label>
                    <p className="text-lg">{buyer.purpose}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Timeline</label>
                    <p className="text-lg">{buyer.timeline}</p>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Budget Range</label>
                  <p className="text-lg">{formatBudgetRange(buyer.budgetMin, buyer.budgetMax)}</p>
                </div>
              </CardContent>
            </Card>

            {/* Additional Information */}
            <Card>
              <CardHeader>
                <CardTitle>Additional Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Source</label>
                    <p className="text-lg">{buyer.source}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Status</label>
                    <p>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeColor(buyer.status)}`}>
                        {buyer.status}
                      </span>
                    </p>
                  </div>
                </div>

                {buyer.notes && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Notes</label>
                    <p className="text-lg whitespace-pre-wrap">{buyer.notes}</p>
                  </div>
                )}

                {buyer.tags && buyer.tags.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Tags</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {buyer.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="bg-primary/10 text-primary px-2 py-1 rounded-full text-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div>
                    <label className="font-medium">Created</label>
                    <p>{buyer.createdAt ? formatDate(buyer.createdAt) : 'N/A'}</p>
                  </div>
                  <div>
                    <label className="font-medium">Last Updated</label>
                    <p>{buyer.updatedAt ? formatDate(buyer.updatedAt) : 'N/A'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link href={`/buyers/${buyer.id}/edit`}>
                  <Button className="w-full">Edit Details</Button>
                </Link>
                <Link href={`tel:${buyer.phone}`}>
                  <Button variant="outline" className="w-full">Call {buyer.phone}</Button>
                </Link>
                {buyer.email && (
                  <Link href={`mailto:${buyer.email}`}>
                    <Button variant="outline" className="w-full">Email {buyer.email}</Button>
                  </Link>
                )}
              </CardContent>
            </Card>

            {/* Recent History */}
            {buyer.history && buyer.history.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Changes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {buyer.history.map((entry) => (
                    <div key={entry.id} className="border-b pb-3 last:border-b-0">
                      <div className="text-sm text-muted-foreground mb-2">
                        {formatDate(entry.changedAt)}
                      </div>
                      <div className="space-y-1">
                        {Object.entries(entry.diff).map(([field, change]) => 
                          renderFieldChange(field, change)
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}