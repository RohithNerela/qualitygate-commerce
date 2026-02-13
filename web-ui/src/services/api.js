/**
 * API Service for QualityGate Commerce
 * Handles all HTTP requests to backend services
 */

const AUTH_SERVICE_URL = import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:3001';
const ORDERS_SERVICE_URL = import.meta.env.VITE_ORDERS_SERVICE_URL || 'http://localhost:3002';

class ApiService {
  constructor() {
    this.token = null;
  }

  setToken(token) {
    this.token = token;
  }

  getHeaders() {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  async request(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers
      }
    });

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(data.message || 'Request failed');
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  }

  // Auth endpoints
  async login(email, password) {
    return this.request(`${AUTH_SERVICE_URL}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  async refreshToken(refreshToken) {
    return this.request(`${AUTH_SERVICE_URL}/auth/refresh`, {
      method: 'POST',
      body: JSON.stringify({ refreshToken })
    });
  }

  async logout(refreshToken) {
    return this.request(`${AUTH_SERVICE_URL}/auth/logout`, {
      method: 'POST',
      body: JSON.stringify({ refreshToken })
    });
  }

  // Orders endpoints
  async getOrders(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString
      ? `${ORDERS_SERVICE_URL}/orders?${queryString}`
      : `${ORDERS_SERVICE_URL}/orders`;

    return this.request(url);
  }

  async getOrder(id) {
    return this.request(`${ORDERS_SERVICE_URL}/orders/${id}`);
  }

  async createOrder(orderData) {
    return this.request(`${ORDERS_SERVICE_URL}/orders`, {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  }

  async cancelOrder(id) {
    return this.request(`${ORDERS_SERVICE_URL}/orders/${id}/cancel`, {
      method: 'PATCH'
    });
  }

  // GraphQL endpoint
  async graphql(query, variables = {}) {
    return this.request(`${ORDERS_SERVICE_URL}/graphql`, {
      method: 'POST',
      body: JSON.stringify({ query, variables })
    });
  }
}

export const api = new ApiService();
