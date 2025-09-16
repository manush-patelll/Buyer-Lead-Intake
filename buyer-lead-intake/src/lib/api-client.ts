'use client';

import { CreateBuyerInput, UpdateBuyerInput, BuyerFilters } from './validations/buyer';
import { Buyer } from './db/schema';

interface BuyersListResponse {
  buyers: Buyer[];
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
}

class ApiClient {
  private baseUrl = '/api';

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const user = JSON.parse(localStorage.getItem('demo_user') || 'null');
    
    const url = `${this.baseUrl}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(user && { 'x-demo-user': JSON.stringify(user) }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  // Buyers API
  async getBuyers(filters: Partial<BuyerFilters> = {}): Promise<BuyersListResponse> {
    const searchParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, String(value));
      }
    });

    const query = searchParams.toString();
    return this.request<BuyersListResponse>(`/buyers${query ? `?${query}` : ''}`);
  }

  async getBuyer(id: string): Promise<Buyer> {
    return this.request<Buyer>(`/buyers/${id}`);
  }

  async createBuyer(data: CreateBuyerInput): Promise<Buyer> {
    return this.request<Buyer>('/buyers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateBuyer(id: string, data: Omit<UpdateBuyerInput, 'id'>): Promise<Buyer> {
    return this.request<Buyer>(`/buyers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteBuyer(id: string): Promise<void> {
    return this.request<void>(`/buyers/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiClient = new ApiClient();