'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { createBuyerSchema, updateBuyerSchema, CreateBuyerInput, UpdateBuyerInput } from '@/lib/validations/buyer';
import { Buyer } from '@/lib/db/schema';
import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Textarea } from './ui/Textarea';
import { TagInput } from './ui/TagInput';

interface BuyerFormProps {
  buyer?: Buyer;
  mode: 'create' | 'edit';
}

export function BuyerForm({ buyer, mode }: BuyerFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const schema = mode === 'create' ? createBuyerSchema : updateBuyerSchema;
  const defaultValues: any = mode === 'edit' && buyer ? {
    ...buyer,
    email: buyer.email || '',
    notes: buyer.notes || '',
    tags: buyer.tags || [],
    updatedAt: buyer.updatedAt,
  } : {
    fullName: '',
    email: '',
    phone: '',
    city: 'Chandigarh' as const,
    propertyType: 'Apartment' as const,
    bhk: '2' as const,
    purpose: 'Buy' as const,
    budgetMin: undefined,
    budgetMax: undefined,
    timeline: '3-6m' as const,
    source: 'Website' as const,
    notes: '',
    tags: [] as string[],
    status: 'New' as const,
  };

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
    setError: setFormError,
  } = useForm<any>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const watchPropertyType = watch('propertyType');
  const isResidential = ['Apartment', 'Villa'].includes(watchPropertyType);

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    setError('');

    try {
      if (mode === 'create') {
        await apiClient.createBuyer(data as CreateBuyerInput);
        router.push('/buyers?created=true');
      } else if (mode === 'edit' && buyer) {
        await apiClient.updateBuyer(buyer.id, data as Omit<UpdateBuyerInput, 'id'>);
        router.push(`/buyers/${buyer.id}?updated=true`);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      
      if (errorMessage.includes('modified by another user')) {
        setFormError('root', {
          type: 'manual',
          message: errorMessage,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (mode === 'edit' && buyer) {
      router.push(`/buyers/${buyer.id}`);
    } else {
      router.push('/buyers');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>
            {mode === 'create' ? 'Add New Buyer' : `Edit ${buyer?.fullName}`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Basic Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium mb-1">
                    Full Name *
                  </label>
                  <Input
                    id="fullName"
                    {...register('fullName')}
                    className={errors.fullName ? 'border-red-500' : ''}
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                  />
                  {errors.fullName && (
                    <p id="fullName-error" className="text-sm text-red-600 mt-1">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium mb-1">
                    Phone *
                  </label>
                  <Input
                    id="phone"
                    {...register('phone')}
                    placeholder="10-15 digits"
                    className={errors.phone ? 'border-red-500' : ''}
                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                  />
                  {errors.phone && (
                    <p id="phone-error" className="text-sm text-red-600 mt-1">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-1">
                    Email
                  </label>
                  <Input
                    id="email"
                    type="email"
                    {...register('email')}
                    className={errors.email ? 'border-red-500' : ''}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                  />
                  {errors.email && (
                    <p id="email-error" className="text-sm text-red-600 mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="city" className="block text-sm font-medium mb-1">
                    City *
                  </label>
                  <Select
                    id="city"
                    {...register('city')}
                    className={errors.city ? 'border-red-500' : ''}
                  >
                    <option value="Chandigarh">Chandigarh</option>
                    <option value="Mohali">Mohali</option>
                    <option value="Zirakpur">Zirakpur</option>
                    <option value="Panchkula">Panchkula</option>
                    <option value="Other">Other</option>
                  </Select>
                  {errors.city && (
                    <p className="text-sm text-red-600 mt-1">{errors.city.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Property Requirements */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Property Requirements</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="propertyType" className="block text-sm font-medium mb-1">
                    Property Type *
                  </label>
                  <Select
                    id="propertyType"
                    {...register('propertyType')}
                    className={errors.propertyType ? 'border-red-500' : ''}
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Plot">Plot</option>
                    <option value="Office">Office</option>
                    <option value="Retail">Retail</option>
                  </Select>
                  {errors.propertyType && (
                    <p className="text-sm text-red-600 mt-1">{errors.propertyType.message}</p>
                  )}
                </div>

                {isResidential && (
                  <div>
                    <label htmlFor="bhk" className="block text-sm font-medium mb-1">
                      BHK *
                    </label>
                    <Select
                      id="bhk"
                      {...register('bhk')}
                      className={errors.bhk ? 'border-red-500' : ''}
                    >
                      <option value="Studio">Studio</option>
                      <option value="1">1 BHK</option>
                      <option value="2">2 BHK</option>
                      <option value="3">3 BHK</option>
                      <option value="4">4 BHK</option>
                    </Select>
                    {errors.bhk && (
                      <p className="text-sm text-red-600 mt-1">{errors.bhk.message}</p>
                    )}
                  </div>
                )}

                <div>
                  <label htmlFor="purpose" className="block text-sm font-medium mb-1">
                    Purpose *
                  </label>
                  <Select
                    id="purpose"
                    {...register('purpose')}
                    className={errors.purpose ? 'border-red-500' : ''}
                  >
                    <option value="Buy">Buy</option>
                    <option value="Rent">Rent</option>
                  </Select>
                  {errors.purpose && (
                    <p className="text-sm text-red-600 mt-1">{errors.purpose.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="timeline" className="block text-sm font-medium mb-1">
                    Timeline *
                  </label>
                  <Select
                    id="timeline"
                    {...register('timeline')}
                    className={errors.timeline ? 'border-red-500' : ''}
                  >
                    <option value="0-3m">0-3 months</option>
                    <option value="3-6m">3-6 months</option>
                    <option value=">6m">More than 6 months</option>
                    <option value="Exploring">Just exploring</option>
                  </Select>
                  {errors.timeline && (
                    <p className="text-sm text-red-600 mt-1">{errors.timeline.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="budgetMin" className="block text-sm font-medium mb-1">
                    Minimum Budget (₹)
                  </label>
                  <Input
                    id="budgetMin"
                    type="number"
                    {...register('budgetMin', { valueAsNumber: true })}
                    placeholder="e.g., 5000000"
                    className={errors.budgetMin ? 'border-red-500' : ''}
                  />
                  {errors.budgetMin && (
                    <p className="text-sm text-red-600 mt-1">{errors.budgetMin.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="budgetMax" className="block text-sm font-medium mb-1">
                    Maximum Budget (₹)
                  </label>
                  <Input
                    id="budgetMax"
                    type="number"
                    {...register('budgetMax', { valueAsNumber: true })}
                    placeholder="e.g., 10000000"
                    className={errors.budgetMax ? 'border-red-500' : ''}
                  />
                  {errors.budgetMax && (
                    <p className="text-sm text-red-600 mt-1">{errors.budgetMax.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Lead Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Lead Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="source" className="block text-sm font-medium mb-1">
                    Source *
                  </label>
                  <Select
                    id="source"
                    {...register('source')}
                    className={errors.source ? 'border-red-500' : ''}
                  >
                    <option value="Website">Website</option>
                    <option value="Referral">Referral</option>
                    <option value="Walk-in">Walk-in</option>
                    <option value="Call">Call</option>
                    <option value="Other">Other</option>
                  </Select>
                  {errors.source && (
                    <p className="text-sm text-red-600 mt-1">{errors.source.message}</p>
                  )}
                </div>

                {mode === 'edit' && (
                  <div>
                    <label htmlFor="status" className="block text-sm font-medium mb-1">
                      Status
                    </label>
                    <Select
                      id="status"
                      {...register('status')}
                      className={errors.status ? 'border-red-500' : ''}
                    >
                      <option value="New">New</option>
                      <option value="Qualified">Qualified</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Visited">Visited</option>
                      <option value="Negotiation">Negotiation</option>
                      <option value="Converted">Converted</option>
                      <option value="Dropped">Dropped</option>
                    </Select>
                    {errors.status && (
                      <p className="text-sm text-red-600 mt-1">{errors.status.message}</p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="notes" className="block text-sm font-medium mb-1">
                  Notes
                </label>
                <Textarea
                  id="notes"
                  {...register('notes')}
                  placeholder="Additional notes about the buyer..."
                  rows={3}
                  className={errors.notes ? 'border-red-500' : ''}
                />
                {errors.notes && (
                  <p className="text-sm text-red-600 mt-1">{errors.notes.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Tags
                </label>
                <Controller
                  name="tags"
                  control={control}
                  render={({ field }) => (
                    <TagInput
                      tags={field.value || []}
                      onTagsChange={field.onChange}
                      placeholder="Add tags like 'urgent', 'VIP', 'callback'..."
                      maxTags={10}
                    />
                  )}
                />
                {errors.tags && (
                  <p className="text-sm text-red-600 mt-1">{errors.tags.message}</p>
                )}
              </div>
            </div>

            {/* Hidden field for concurrency check in edit mode */}
            {mode === 'edit' && buyer && (
              <input type="hidden" {...register('updatedAt')} />
            )}

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            {/* Form Actions */}
            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 md:flex-initial"
              >
                {isSubmitting ? (
                  mode === 'create' ? 'Creating...' : 'Updating...'
                ) : (
                  mode === 'create' ? 'Create Buyer' : 'Update Buyer'
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}