/**
 * API Client Utility
 * Handles authentication and provides helper methods for API testing
 */

import { APIRequestContext } from '@playwright/test';

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export interface OrderItem {
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  status: string;
  total: number;
  items: OrderItem[];
  shippingAddress?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  items: OrderItem[];
  shippingAddress?: string;
  notes?: string;
}

export class ApiClient {
  private authServiceUrl: string;
  private ordersServiceUrl: string;
  private request: APIRequestContext;
  private accessToken: string | null = null;

  constructor(request: APIRequestContext) {
    this.request = request;
    this.authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
    this.ordersServiceUrl = process.env.ORDERS_SERVICE_URL || 'http://localhost:3002';
  }

  /**
   * Login and store access token
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.request.post(`${this.authServiceUrl}/auth/login`, {
      data: { email, password }
    });

    const data = await response.json() as LoginResponse;

    if (response.ok()) {
      this.accessToken = data.accessToken;
    }

    return data;
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<LoginResponse> {
    const response = await this.request.post(`${this.authServiceUrl}/auth/refresh`, {
      data: { refreshToken }
    });

    const data = await response.json() as LoginResponse;

    if (response.ok()) {
      this.accessToken = data.accessToken;
    }

    return data;
  }

  /**
   * Get authentication headers
   */
  getAuthHeaders(): Record<string, string> {
    if (!this.accessToken) {
      throw new Error('Not authenticated. Call login() first.');
    }

    return {
      Authorization: `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json'
    };
  }

  /**
   * Set access token manually (for testing)
   */
  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  /**
   * Clear access token
   */
  clearAccessToken(): void {
    this.accessToken = null;
  }

  /**
   * Check auth service health
   */
  async checkAuthHealth(): Promise<boolean> {
    const response = await this.request.get(`${this.authServiceUrl}/health`);
    return response.ok();
  }

  /**
   * Check orders service health
   */
  async checkOrdersHealth(): Promise<boolean> {
    const response = await this.request.get(`${this.ordersServiceUrl}/health`);
    return response.ok();
  }

  /**
   * Create an order
   */
  async createOrder(orderData: CreateOrderRequest): Promise<{ order: Order; message: string }> {
    const response = await this.request.post(`${this.ordersServiceUrl}/orders`, {
      headers: this.getAuthHeaders(),
      data: orderData
    });

    return response.json();
  }

  /**
   * Get all orders
   */
  async getOrders(params?: Record<string, string>): Promise<{ orders: Order[]; pagination: any }> {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    const response = await this.request.get(`${this.ordersServiceUrl}/orders${queryString}`, {
      headers: this.getAuthHeaders()
    });

    return response.json();
  }

  /**
   * Get order by ID
   */
  async getOrder(orderId: string): Promise<{ order: Order }> {
    const response = await this.request.get(`${this.ordersServiceUrl}/orders/${orderId}`, {
      headers: this.getAuthHeaders()
    });

    return response.json();
  }

  /**
   * Cancel an order
   */
  async cancelOrder(orderId: string): Promise<{ order: Order; message: string }> {
    const response = await this.request.patch(`${this.ordersServiceUrl}/orders/${orderId}/cancel`, {
      headers: this.getAuthHeaders()
    });

    return response.json();
  }

  /**
   * Execute GraphQL query
   */
  async graphql(query: string, variables?: Record<string, any>): Promise<any> {
    const response = await this.request.post(`${this.ordersServiceUrl}/graphql`, {
      headers: this.getAuthHeaders(),
      data: { query, variables }
    });

    return response.json();
  }
}
