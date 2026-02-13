/**
 * Orders Service API Tests
 * Tests order endpoints: create, list, get, cancel
 */

import { test, expect } from '@playwright/test';
import { ApiClient, CreateOrderRequest } from '../utils/api-client';
import {
  validateCreateOrderResponse,
  validateGetOrdersResponse,
  validateSchema
} from '../utils/schema-validator';
import { testUsers, testOrders, createOrderTestCases } from '../fixtures/test-data';

test.describe('Orders Service API Tests', () => {
  let apiClient: ApiClient;
  const ordersServiceUrl = process.env.ORDERS_SERVICE_URL || 'http://localhost:3002';

  test.beforeEach(async ({ request }) => {
    apiClient = new ApiClient(request);
    // Login before each test
    await apiClient.login(testUsers.validUser.email, testUsers.validUser.password);
  });

  test.describe('Health Check', () => {
    test('@smoke should return healthy status', async ({ request }) => {
      const response = await request.get(`${ordersServiceUrl}/health`);

      expect(response.status()).toBe(200);

      const data = await response.json();
      expect(data.status).toBe('healthy');
      expect(data.service).toBe('orders-service');
    });
  });

  test.describe('POST /orders', () => {
    test('@smoke @regression should create order with valid data', async ({ request }) => {
      const response = await request.post(`${ordersServiceUrl}/orders`, {
        headers: apiClient.getAuthHeaders(),
        data: testOrders.validOrder
      });

      expect(response.status()).toBe(201);

      const data = await response.json();
      const validation = validateSchema(validateCreateOrderResponse, data);

      expect(validation.valid).toBe(true);
      expect(data.message).toBe('Order created successfully');
      expect(data.order.status).toBe('pending');
      expect(data.order.items).toHaveLength(testOrders.validOrder.items.length);
    });

    test('@regression should calculate total correctly', async ({ request }) => {
      const orderData = testOrders.multipleItemsOrder;
      const expectedTotal = orderData.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      const response = await request.post(`${ordersServiceUrl}/orders`, {
        headers: apiClient.getAuthHeaders(),
        data: orderData
      });

      expect(response.status()).toBe(201);

      const data = await response.json();
      expect(data.order.total).toBeCloseTo(expectedTotal, 2);
    });

    test('@regression should return 400 for empty items', async ({ request }) => {
      const response = await request.post(`${ordersServiceUrl}/orders`, {
        headers: apiClient.getAuthHeaders(),
        data: testOrders.emptyItemsOrder
      });

      expect(response.status()).toBe(400);

      const data = await response.json();
      expect(data.error).toBe('Validation Error');
    });

    test('@regression should return 401 without authentication', async ({ request }) => {
      const response = await request.post(`${ordersServiceUrl}/orders`, {
        data: testOrders.validOrder
      });

      expect(response.status()).toBe(401);
    });

    // Data-driven tests for order creation
    for (const testCase of createOrderTestCases) {
      test(`@regression [Data-Driven] ${testCase.name}`, async ({ request }) => {
        const response = await request.post(`${ordersServiceUrl}/orders`, {
          headers: apiClient.getAuthHeaders(),
          data: testCase.data
        });

        expect(response.status()).toBe(testCase.expectedStatus);

        if (testCase.shouldSucceed) {
          const data = await response.json();
          expect(data.order).toBeTruthy();
          expect(data.order.status).toBe('pending');
        }
      });
    }
  });

  test.describe('GET /orders', () => {
    test('@smoke @regression should return orders list', async ({ request }) => {
      const response = await request.get(`${ordersServiceUrl}/orders`, {
        headers: apiClient.getAuthHeaders()
      });

      expect(response.status()).toBe(200);

      const data = await response.json();
      const validation = validateSchema(validateGetOrdersResponse, data);

      expect(validation.valid).toBe(true);
      expect(Array.isArray(data.orders)).toBe(true);
      expect(data.pagination).toBeTruthy();
    });

    test('@regression should filter orders by status', async ({ request }) => {
      const response = await request.get(`${ordersServiceUrl}/orders?status=pending`, {
        headers: apiClient.getAuthHeaders()
      });

      expect(response.status()).toBe(200);

      const data = await response.json();

      // All returned orders should have pending status
      for (const order of data.orders) {
        expect(order.status).toBe('pending');
      }
    });

    test('@regression should respect pagination limit', async ({ request }) => {
      const limit = 2;
      const response = await request.get(`${ordersServiceUrl}/orders?limit=${limit}`, {
        headers: apiClient.getAuthHeaders()
      });

      expect(response.status()).toBe(200);

      const data = await response.json();
      expect(data.orders.length).toBeLessThanOrEqual(limit);
      expect(data.pagination.limit).toBe(limit);
    });

    test('@regression should return 401 without authentication', async ({ request }) => {
      const response = await request.get(`${ordersServiceUrl}/orders`);

      expect(response.status()).toBe(401);
    });

    test('@regression should return 400 for invalid status filter', async ({ request }) => {
      const response = await request.get(`${ordersServiceUrl}/orders?status=invalid`, {
        headers: apiClient.getAuthHeaders()
      });

      expect(response.status()).toBe(400);
    });
  });

  test.describe('GET /orders/:id', () => {
    test('@regression should return order by ID', async ({ request }) => {
      // First create an order
      const createResponse = await request.post(`${ordersServiceUrl}/orders`, {
        headers: apiClient.getAuthHeaders(),
        data: testOrders.singleItemOrder
      });

      const { order: createdOrder } = await createResponse.json();

      // Then fetch it
      const response = await request.get(`${ordersServiceUrl}/orders/${createdOrder.id}`, {
        headers: apiClient.getAuthHeaders()
      });

      expect(response.status()).toBe(200);

      const data = await response.json();
      expect(data.order.id).toBe(createdOrder.id);
    });

    test('@regression should return 404 for non-existent order', async ({ request }) => {
      const response = await request.get(`${ordersServiceUrl}/orders/non-existent-id`, {
        headers: apiClient.getAuthHeaders()
      });

      expect(response.status()).toBe(404);
    });
  });

  test.describe('PATCH /orders/:id/cancel', () => {
    test('@smoke @regression should cancel pending order', async ({ request }) => {
      // Create a new order
      const createResponse = await request.post(`${ordersServiceUrl}/orders`, {
        headers: apiClient.getAuthHeaders(),
        data: testOrders.singleItemOrder
      });

      const { order: createdOrder } = await createResponse.json();
      expect(createdOrder.status).toBe('pending');

      // Cancel it
      const response = await request.patch(`${ordersServiceUrl}/orders/${createdOrder.id}/cancel`, {
        headers: apiClient.getAuthHeaders()
      });

      expect(response.status()).toBe(200);

      const data = await response.json();
      expect(data.message).toBe('Order cancelled successfully');
      expect(data.order.status).toBe('cancelled');
    });

    test('@regression should return 404 for non-existent order', async ({ request }) => {
      const response = await request.patch(`${ordersServiceUrl}/orders/non-existent-id/cancel`, {
        headers: apiClient.getAuthHeaders()
      });

      expect(response.status()).toBe(404);
    });

    test('@regression should return 401 without authentication', async ({ request }) => {
      const response = await request.patch(`${ordersServiceUrl}/orders/some-id/cancel`);

      expect(response.status()).toBe(401);
    });
  });
});
