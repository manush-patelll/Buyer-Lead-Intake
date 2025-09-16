import { describe, test, expect } from '@jest/globals';
import { createBuyerSchema, csvBuyerSchema } from '@/lib/validations/buyer';

describe('Buyer Validation', () => {
  describe('createBuyerSchema', () => {
    test('should validate a valid buyer', () => {
      const validBuyer = {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        bhk: '2',
        purpose: 'Buy',
        budgetMin: 5000000,
        budgetMax: 7000000,
        timeline: '3-6m',
        source: 'Website',
        notes: 'Looking for a good apartment',
        tags: ['urgent', 'first-time'],
        status: 'New'
      };

      const result = createBuyerSchema.parse(validBuyer);
      expect(result).toMatchObject(validBuyer);
    });

    test('should require fullName with minimum length', () => {
      const invalidBuyer = {
        fullName: 'A', // Too short
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        purpose: 'Buy',
        timeline: '3-6m',
        source: 'Website'
      };

      expect(() => createBuyerSchema.parse(invalidBuyer))
        .toThrow(/Full name must be at least 2 characters/);
    });

    test('should require phone with correct format', () => {
      const invalidBuyer = {
        fullName: 'John Doe',
        phone: '123', // Invalid phone
        city: 'Chandigarh',
        propertyType: 'Apartment',
        purpose: 'Buy',
        timeline: '3-6m',
        source: 'Website'
      };

      expect(() => createBuyerSchema.parse(invalidBuyer))
        .toThrow(/Phone must be 10-15 digits/);
    });

    test('should require BHK for Apartment and Villa', () => {
      const invalidBuyer = {
        fullName: 'John Doe',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        // bhk missing
        purpose: 'Buy',
        timeline: '3-6m',
        source: 'Website'
      };

      expect(() => createBuyerSchema.parse(invalidBuyer))
        .toThrow(/BHK is required for Apartment and Villa/);
    });

    test('should not require BHK for non-residential properties', () => {
      const validBuyer = {
        fullName: 'John Doe',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Plot',
        // no bhk needed
        purpose: 'Buy',
        timeline: '3-6m',
        source: 'Website'
      };

      const result = createBuyerSchema.parse(validBuyer);
      expect(result.propertyType).toBe('Plot');
    });

    test('should validate budget range correctly', () => {
      const invalidBuyer = {
        fullName: 'John Doe',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Plot',
        purpose: 'Buy',
        budgetMin: 10000000,
        budgetMax: 5000000, // Max less than min
        timeline: '3-6m',
        source: 'Website'
      };

      expect(() => createBuyerSchema.parse(invalidBuyer))
        .toThrow(/Maximum budget must be greater than or equal to minimum budget/);
    });

    test('should allow equal min and max budgets', () => {
      const validBuyer = {
        fullName: 'John Doe',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Plot',
        purpose: 'Buy',
        budgetMin: 5000000,
        budgetMax: 5000000, // Equal values should be allowed
        timeline: '3-6m',
        source: 'Website'
      };

      const result = createBuyerSchema.parse(validBuyer);
      expect(result.budgetMin).toBe(5000000);
      expect(result.budgetMax).toBe(5000000);
    });

    test('should validate email format when provided', () => {
      const invalidBuyer = {
        fullName: 'John Doe',
        email: 'invalid-email',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Plot',
        purpose: 'Buy',
        timeline: '3-6m',
        source: 'Website'
      };

      expect(() => createBuyerSchema.parse(invalidBuyer))
        .toThrow(/Invalid email address/);
    });

    test('should allow empty email', () => {
      const validBuyer = {
        fullName: 'John Doe',
        email: '',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Plot',
        purpose: 'Buy',
        timeline: '3-6m',
        source: 'Website'
      };

      const result = createBuyerSchema.parse(validBuyer);
      expect(result.email).toBeUndefined();
    });

    test('should limit notes to 1000 characters', () => {
      const longNotes = 'A'.repeat(1001);
      const invalidBuyer = {
        fullName: 'John Doe',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Plot',
        purpose: 'Buy',
        timeline: '3-6m',
        source: 'Website',
        notes: longNotes
      };

      expect(() => createBuyerSchema.parse(invalidBuyer))
        .toThrow(/Notes must be at most 1000 characters/);
    });
  });

  describe('csvBuyerSchema', () => {
    test('should validate CSV row data', () => {
      const validCsvRow = {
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
        notes: 'Looking for apartment',
        tags: 'urgent,first-time',
        status: 'New'
      };

      const result = csvBuyerSchema.parse(validCsvRow);
      
      expect(result).toMatchObject({
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        bhk: '2',
        purpose: 'Buy',
        budgetMin: 5000000,
        budgetMax: 7000000,
        timeline: '3-6m',
        source: 'Website',
        notes: 'Looking for apartment',
        tags: ['urgent', 'first-time'],
        status: 'New'
      });
    });

    test('should handle empty optional fields in CSV', () => {
      const csvRowWithEmpties = {
        fullName: 'Jane Doe',
        email: '',
        phone: '9876543211',
        city: 'Mohali',
        propertyType: 'Plot',
        bhk: '',
        purpose: 'Buy',
        budgetMin: '',
        budgetMax: '',
        timeline: '0-3m',
        source: 'Call',
        notes: '',
        tags: '',
        status: 'New'
      };

      const result = csvBuyerSchema.parse(csvRowWithEmpties);
      
      expect(result.email).toBe('');
      expect(result.bhk).toBe('');
      expect(result.budgetMin).toBeUndefined();
      expect(result.budgetMax).toBeUndefined();
      expect(result.notes).toBe('');
      expect(result.tags).toEqual([]);
    });

    test('should convert string budget values to numbers', () => {
      const csvRow = {
        fullName: 'Test User',
        phone: '9876543212',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        bhk: '3',
        purpose: 'Buy',
        budgetMin: '6000000',
        budgetMax: '8000000',
        timeline: '3-6m',
        source: 'Website'
      };

      const result = csvBuyerSchema.parse(csvRow);
      
      expect(typeof result.budgetMin).toBe('number');
      expect(typeof result.budgetMax).toBe('number');
      expect(result.budgetMin).toBe(6000000);
      expect(result.budgetMax).toBe(8000000);
    });
  });
});