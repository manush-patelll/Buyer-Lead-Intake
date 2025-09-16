import { z } from 'zod';

// Enum schemas
export const citySchema = z.enum(['Chandigarh', 'Mohali', 'Zirakpur', 'Panchkula', 'Other']);
export const propertyTypeSchema = z.enum(['Apartment', 'Villa', 'Plot', 'Office', 'Retail']);
export const bhkSchema = z.enum(['1', '2', '3', '4', 'Studio']);
export const purposeSchema = z.enum(['Buy', 'Rent']);
export const timelineSchema = z.enum(['0-3m', '3-6m', '>6m', 'Exploring']);
export const sourceSchema = z.enum(['Website', 'Referral', 'Walk-in', 'Call', 'Other']);
export const statusSchema = z.enum(['New', 'Qualified', 'Contacted', 'Visited', 'Negotiation', 'Converted', 'Dropped']);

// Base buyer schema
const buyerBaseSchema = z.object({
  fullName: z.string()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Full name must be at most 80 characters')
    .trim(),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string()
    .regex(/^\d{10,15}$/, 'Phone must be 10-15 digits')
    .transform(val => val.replace(/\s+/g, '')),
  city: citySchema,
  propertyType: propertyTypeSchema,
  bhk: bhkSchema.optional(),
  purpose: purposeSchema,
  budgetMin: z.coerce.number().int().positive().optional(),
  budgetMax: z.coerce.number().int().positive().optional(),
  timeline: timelineSchema,
  source: sourceSchema,
  notes: z.string().max(1000, 'Notes must be at most 1000 characters').optional(),
  tags: z.array(z.string().trim()).optional().default([]),
  status: statusSchema.optional().default('New'),
});

// Base schema with validation
const baseValidationSchema = buyerBaseSchema
  .refine((data) => {
    // BHK required for Apartment and Villa
    if (['Apartment', 'Villa'].includes(data.propertyType) && !data.bhk) {
      return false;
    }
    return true;
  }, {
    message: 'BHK is required for Apartment and Villa properties',
    path: ['bhk'],
  })
  .refine((data) => {
    // Budget validation
    if (data.budgetMin && data.budgetMax && data.budgetMin > data.budgetMax) {
      return false;
    }
    return true;
  }, {
    message: 'Maximum budget must be greater than or equal to minimum budget',
    path: ['budgetMax'],
  });

// Create buyer schema with transformation
export const createBuyerSchema = baseValidationSchema
  .transform((data) => ({
    ...data,
    email: data.email === '' ? undefined : data.email,
  }));

// Update buyer schema (includes ID and updatedAt for concurrency check)
export const updateBuyerSchema = baseValidationSchema
  .safeExtend({
    id: z.string(),
    updatedAt: z.coerce.date(),
  })
  .transform((data) => ({
    ...data,
    email: data.email === '' ? undefined : data.email,
  }));

// CSV import schema (more flexible for import)
export const csvBuyerSchema = z.object({
  fullName: z.string().min(2).max(80).trim(),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().regex(/^\d{10,15}$/),
  city: citySchema,
  propertyType: propertyTypeSchema,
  bhk: bhkSchema.optional().or(z.literal('')),
  purpose: purposeSchema,
  budgetMin: z.string().optional().transform(val => val && val !== '' ? parseInt(val, 10) : undefined),
  budgetMax: z.string().optional().transform(val => val && val !== '' ? parseInt(val, 10) : undefined),
  timeline: timelineSchema,
  source: sourceSchema,
  notes: z.string().max(1000).optional().or(z.literal('')),
  tags: z.string().optional().transform(val => 
    val && val !== '' ? val.split(',').map(tag => tag.trim()).filter(Boolean) : []
  ),
  status: statusSchema.optional().default('New'),
});

// Search/filter schemas
export const buyerFiltersSchema = z.object({
  search: z.string().optional(),
  city: citySchema.optional(),
  propertyType: propertyTypeSchema.optional(),
  status: statusSchema.optional(),
  timeline: timelineSchema.optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  sortBy: z.enum(['updatedAt', 'createdAt', 'fullName']).default('updatedAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Types
export type CreateBuyerInput = z.infer<typeof createBuyerSchema>;
export type UpdateBuyerInput = z.infer<typeof updateBuyerSchema>;
export type CsvBuyerInput = z.infer<typeof csvBuyerSchema>;
export type BuyerFilters = z.infer<typeof buyerFiltersSchema>;

// Validation errors helper
export type ValidationErrors = {
  [key: string]: string[];
};