/**
 * GraphQL API Tests
 * Tests the GraphQL endpoint for orders queries
 */

import { test, expect } from '@playwright/test';
import { ApiClient } from '../utils/api-client';
import { testUsers, testOrders, graphqlQueries } from '../fixtures/test-data';

test.describe('GraphQL API Tests', () => {
  let apiClient: ApiClient;
  const ordersServiceUrl = process.env.ORDERS_SERVICE_URL || 'http://localhost:3002';

  test.beforeEach(async ({ request }) => {
    apiClient = new ApiClient(request);
    await apiClient.login(testUsers.validUser.email, testUsers.validUser.password);
  });

  test.describe('Query: orders', () => {
    test('@smoke @graphql should fetch all orders', async ({ request }) => {
      const response = await request.post(`${ordersServiceUrl}/graphql`, {
        headers: apiClient.getAuthHeaders(),
        data: {
          query: graphqlQueries.getAllOrders
        }
      });

      expect(response.status()).toBe(200);

      const data = await response.json();
      expect(data.errors).toBeUndefined();
      expect(data.data.orders).toBeTruthy();
      expect(data.data.orders.orders).toBeInstanceOf(Array);
      expect(data.data.orders.pagination).toBeTruthy();
    });

    test('@regression @graphql should filter orders by status', async ({ request }) => {
      const response = await request.post(`${ordersServiceUrl}/graphql`, {
        headers: apiClient.getAuthHeaders(),
        data: {
          query: graphqlQueries.getOrdersWithFilter,
          variables: { status: 'pending' }
        }
      });

      expect(response.status()).toBe(200);

      const data = await response.json();
      expect(data.errors).toBeUndefined();

      // All orders should have pending status
      for (const order of data.data.orders.orders) {
        expect(order.status).toBe('pending');
      }
    });

    test('@regression @graphql should return pagination info', async ({ request }) => {
      const response = await request.post(`${ordersServiceUrl}/graphql`, {
        headers: apiClient.getAuthHeaders(),
        data: {
          query: graphqlQueries.getAllOrders
        }
      });

      expect(response.status()).toBe(200);

      const data = await response.json();
      const pagination = data.data.orders.pagination;

      expect(typeof pagination.total).toBe('number');
      expect(typeof pagination.limit).toBe('number');
      expect(typeof pagination.offset).toBe('number');
      expect(typeof pagination.hasMore).toBe('boolean');
    });
  });

  test.describe('Query: order', () => {
    test('@regression @graphql should fetch single order by ID', async ({ request }) => {
      // First create an order via REST
      const createResponse = await request.post(`${ordersServiceUrl}/orders`, {
        headers: apiClient.getAuthHeaders(),
        data: testOrders.singleItemOrder
      });

      const { order: createdOrder } = await createResponse.json();

      // Then fetch via GraphQL
      const response = await request.post(`${ordersServiceUrl}/graphql`, {
        headers: apiClient.getAuthHeaders(),
        data: {
          query: graphqlQueries.getSingleOrder,
          variables: { id: createdOrder.id }
        }
      });

      expect(response.status()).toBe(200);

      const data = await response.json();
      expect(data.errors).toBeUndefined();
      expect(data.data.order).toBeTruthy();
      expect(data.data.order.id).toBe(createdOrder.id);
      expect(data.data.order.items).toBeInstanceOf(Array);
    });

    test('@regression @graphql should return null for non-existent order', async ({ request }) => {
      const response = await request.post(`${ordersServiceUrl}/graphql`, {
        headers: apiClient.getAuthHeaders(),
        data: {
          query: graphqlQueries.getSingleOrder,
          variables: { id: 'non-existent-id' }
        }
      });

      expect(response.status()).toBe(200);

      const data = await response.json();
      expect(data.data.order).toBeNull();
    });
  });

  test.describe('Authentication', () => {
    test('@regression @graphql should return 401 without auth token', async ({ request }) => {
      const response = await request.post(`${ordersServiceUrl}/graphql`, {
        data: {
          query: graphqlQueries.getAllOrders
        }
      });

      expect(response.status()).toBe(401);
    });

    test('@regression @graphql should return 403 with invalid token', async ({ request }) => {
      const response = await request.post(`${ordersServiceUrl}/graphql`, {
        headers: {
          Authorization: 'Bearer invalid-token',
          'Content-Type': 'application/json'
        },
        data: {
          query: graphqlQueries.getAllOrders
        }
      });

      expect(response.status()).toBe(403);
    });
  });

  test.describe('Error Handling', () => {
    test('@regression @graphql should handle invalid query syntax', async ({ request }) => {
      const response = await request.post(`${ordersServiceUrl}/graphql`, {
        headers: apiClient.getAuthHeaders(),
        data: {
          query: 'invalid { query syntax'
        }
      });

      expect(response.status()).toBe(400);
    });

    test('@regression @graphql should handle unknown fields', async ({ request }) => {
      const response = await request.post(`${ordersServiceUrl}/graphql`, {
        headers: apiClient.getAuthHeaders(),
        data: {
          query: `
            query {
              orders {
                orders {
                  unknownField
                }
              }
            }
          `
        }
      });

      expect(response.status()).toBe(400);
    });
  });
});
