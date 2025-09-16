'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Buyer } from '@/lib/db/schema';
import { BuyerFilters } from '@/lib/validations/buyer';
import { apiClient } from '@/lib/api-client';
import { formatBudgetRange, formatDate } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';

interface BuyersListResult {
  buyers: Buyer[];
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function BuyersList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [buyers, setBuyers] = useState<BuyersListResult>({
    buyers: [],
    totalCount: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Get filters from URL
  const filters: Partial<BuyerFilters> = useMemo(() => ({
    search: searchParams.get('search') || undefined,
    city: searchParams.get('city') || undefined,
    propertyType: searchParams.get('propertyType') || undefined,
    status: searchParams.get('status') || undefined,
    timeline: searchParams.get('timeline') || undefined,
    page: parseInt(searchParams.get('page') || '1'),
    limit: parseInt(searchParams.get('limit') || '10'),
    sortBy: (searchParams.get('sortBy') as any) || 'updatedAt',
    sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
  }), [searchParams]);

  // Update URL with new filters
  const updateFilters = (newFilters: Partial<BuyerFilters>) => {
    const params = new URLSearchParams();
    
    const allFilters = { ...filters, ...newFilters, page: 1 }; // Reset to page 1 on filter change
    
    Object.entries(allFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    });

    router.push(`/buyers?${params.toString()}`);
  };

  // Load buyers data
  const loadBuyers = async () => {
    try {
      setLoading(true);
      const result = await apiClient.getBuyers(filters);
      setBuyers(result);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load buyers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBuyers();
  }, [searchParams]);

  // Debounced search
  const [searchValue, setSearchValue] = useState(filters.search || '');
  
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchValue !== filters.search) {
        updateFilters({ search: searchValue || undefined });
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchValue]);

  const handlePageChange = (newPage: number) => {
    updateFilters({ page: newPage });
  };

  const handleExport = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('demo_user') || 'null');
      if (!user) {
        alert('Authentication required');
        return;
      }

      // Build export URL with current filters (excluding page/limit)
      const exportParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (key !== 'page' && key !== 'limit' && value !== undefined && value !== null && value !== '') {
          exportParams.set(key, String(value));
        }
      });

      const response = await fetch(`/api/buyers/export?${exportParams.toString()}`, {
        headers: {
          'x-demo-user': JSON.stringify(user),
        },
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || 'Export failed');
      }

      // Get filename from response headers or create default
      const contentDisposition = response.headers.get('content-disposition');
      let filename = 'buyers-export.csv';
      if (contentDisposition) {
        const matches = contentDisposition.match(/filename="(.+)"/);
        if (matches) {
          filename = matches[1];
        }
      }

      // Download the file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      // Show success message
      alert(`Successfully exported ${response.headers.get('x-exported-count') || buyers.buyers.length} buyers`);
    } catch (err) {
      console.error('Export error:', err);
      alert(err instanceof Error ? err.message : 'Failed to export data');
    }
  };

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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-lg">Loading buyers...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        Error: {error}
        <Button 
          variant="outline" 
          size="sm" 
          onClick={loadBuyers} 
          className="ml-4"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Search & Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <label htmlFor="search" className="block text-sm font-medium mb-1">
                Search
              </label>
              <Input
                id="search"
                type="text"
                placeholder="Search by name, phone, or email..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            </div>

            {/* City Filter */}
            <div>
              <label htmlFor="city-filter" className="block text-sm font-medium mb-1">
                City
              </label>
              <Select
                id="city-filter"
                value={filters.city || ''}
                onChange={(e) => updateFilters({ city: e.target.value || undefined })}
              >
                <option value="">All Cities</option>
                <option value="Chandigarh">Chandigarh</option>
                <option value="Mohali">Mohali</option>
                <option value="Zirakpur">Zirakpur</option>
                <option value="Panchkula">Panchkula</option>
                <option value="Other">Other</option>
              </Select>
            </div>

            {/* Property Type Filter */}
            <div>
              <label htmlFor="property-filter" className="block text-sm font-medium mb-1">
                Property Type
              </label>
              <Select
                id="property-filter"
                value={filters.propertyType || ''}
                onChange={(e) => updateFilters({ propertyType: e.target.value || undefined })}
              >
                <option value="">All Types</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Plot">Plot</option>
                <option value="Office">Office</option>
                <option value="Retail">Retail</option>
              </Select>
            </div>

            {/* Status Filter */}
            <div>
              <label htmlFor="status-filter" className="block text-sm font-medium mb-1">
                Status
              </label>
              <Select
                id="status-filter"
                value={filters.status || ''}
                onChange={(e) => updateFilters({ status: e.target.value || undefined })}
              >
                <option value="">All Statuses</option>
                <option value="New">New</option>
                <option value="Qualified">Qualified</option>
                <option value="Contacted">Contacted</option>
                <option value="Visited">Visited</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Converted">Converted</option>
                <option value="Dropped">Dropped</option>
              </Select>
            </div>

            {/* Timeline Filter */}
            <div>
              <label htmlFor="timeline-filter" className="block text-sm font-medium mb-1">
                Timeline
              </label>
              <Select
                id="timeline-filter"
                value={filters.timeline || ''}
                onChange={(e) => updateFilters({ timeline: e.target.value || undefined })}
              >
                <option value="">All Timelines</option>
                <option value="0-3m">0-3 months</option>
                <option value="3-6m">3-6 months</option>
                <option value=">6m">More than 6 months</option>
                <option value="Exploring">Just exploring</option>
              </Select>
            </div>

            {/* Sort */}
            <div>
              <label htmlFor="sort-filter" className="block text-sm font-medium mb-1">
                Sort By
              </label>
              <Select
                id="sort-filter"
                value={`${filters.sortBy}-${filters.sortOrder}`}
                onChange={(e) => {
                  const [sortBy, sortOrder] = e.target.value.split('-');
                  updateFilters({ sortBy: sortBy as any, sortOrder: sortOrder as any });
                }}
              >
                <option value="updatedAt-desc">Recently Updated</option>
                <option value="createdAt-desc">Recently Created</option>
                <option value="fullName-asc">Name A-Z</option>
                <option value="fullName-desc">Name Z-A</option>
              </Select>
            </div>

            {/* Clear Filters */}
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => router.push('/buyers')}
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Showing {buyers.buyers.length} of {buyers.totalCount} buyers
          {buyers.totalPages > 1 && ` (Page ${buyers.page} of ${buyers.totalPages})`}
        </div>
        <div className="flex gap-2">
          <Link href="/buyers/new">
            <Button size="sm">Add Buyer</Button>
          </Link>
          <Link href="/buyers/import">
            <Button variant="outline" size="sm">Import CSV</Button>
          </Link>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleExport()}
            disabled={buyers.buyers.length === 0}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* Buyers Table */}
      {buyers.buyers.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              {Object.values(filters).some(v => v !== undefined && v !== '') 
                ? 'No buyers match your filters.' 
                : 'No buyers found. Add your first buyer to get started.'}
            </p>
            <Link href="/buyers/new">
              <Button>Add First Buyer</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="text-left p-4 font-medium">Name</th>
                    <th className="text-left p-4 font-medium">Phone</th>
                    <th className="text-left p-4 font-medium">City</th>
                    <th className="text-left p-4 font-medium">Property</th>
                    <th className="text-left p-4 font-medium">Budget</th>
                    <th className="text-left p-4 font-medium">Timeline</th>
                    <th className="text-left p-4 font-medium">Status</th>
                    <th className="text-left p-4 font-medium">Updated</th>
                    <th className="text-left p-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {buyers.buyers.map((buyer) => (
                    <tr key={buyer.id} className="border-b hover:bg-muted/25">
                      <td className="p-4">
                        <div>
                          <div className="font-medium">{buyer.fullName}</div>
                          {buyer.email && (
                            <div className="text-sm text-muted-foreground">{buyer.email}</div>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-sm">{buyer.phone}</td>
                      <td className="p-4 text-sm">{buyer.city}</td>
                      <td className="p-4 text-sm">
                        <div>
                          {buyer.propertyType}
                          {buyer.bhk && ` - ${buyer.bhk} BHK`}
                        </div>
                        <div className="text-xs text-muted-foreground">{buyer.purpose}</div>
                      </td>
                      <td className="p-4 text-sm">
                        {formatBudgetRange(buyer.budgetMin, buyer.budgetMax)}
                      </td>
                      <td className="p-4 text-sm">{buyer.timeline}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(buyer.status)}`}>
                          {buyer.status}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {formatDate(buyer.updatedAt)}
                      </td>
                      <td className="p-4">
                        <Link href={`/buyers/${buyer.id}`}>
                          <Button variant="ghost" size="sm">View</Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {buyers.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(buyers.page - 1)}
            disabled={buyers.page <= 1}
          >
            Previous
          </Button>
          
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, buyers.totalPages) }, (_, i) => {
              const page = Math.max(1, Math.min(buyers.totalPages - 4, buyers.page - 2)) + i;
              return (
                <Button
                  key={page}
                  variant={page === buyers.page ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </Button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(buyers.page + 1)}
            disabled={buyers.page >= buyers.totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}