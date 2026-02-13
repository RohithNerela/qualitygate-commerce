/**
 * Auth Service API Tests
 * Tests authentication endpoints: login, refresh, logout
 */

import { test, expect, APIRequestContext } from '@playwright/test';
import { ApiClient } from '../utils/api-client';
import { validateLoginResponse, validateErrorResponse, validateHealthResponse, validateSchema } from '../utils/schema-validator';
import { testUsers, loginTestCases } from '../fixtures/test-data';

test.describe('Auth Service API Tests', () => {
  let apiClient: ApiClient;
  const authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';

  test.beforeEach(async ({ request }) => {
    apiClient = new ApiClient(request);
  });

  test.describe('Health Check', () => {
    test('@smoke should return healthy status', async ({ request }) => {
      const response = await request.get(`${authServiceUrl}/health`);

      expect(response.status()).toBe(200);

      const data = await response.json();
      const validation = validateSchema(validateHealthResponse, data);

      expect(validation.valid).toBe(true);
      expect(data.status).toBe('healthy');
      expect(data.service).toBe('auth-service');
    });
  });

  test.describe('POST /auth/login', () => {
    test('@smoke @regression should login with valid credentials', async ({ request }) => {
      const response = await request.post(`${authServiceUrl}/auth/login`, {
        data: testUsers.validUser
      });

      expect(response.status()).toBe(200);

      const data = await response.json();
      const validation = validateSchema(validateLoginResponse, data);

      expect(validation.valid).toBe(true);
      expect(data.accessToken).toBeTruthy();
      expect(data.refreshToken).toBeTruthy();
      expect(data.tokenType).toBe('Bearer');
      expect(data.user.email).toBe(testUsers.validUser.email);
    });

    test('@regression should return 401 for invalid password', async ({ request }) => {
      const response = await request.post(`${authServiceUrl}/auth/login`, {
        data: {
          email: testUsers.validUser.email,
          password: 'WrongPassword123!'
        }
      });

      expect(response.status()).toBe(401);

      const data = await response.json();
      expect(data.error).toBe('Authentication Failed');
    });

    test('@regression should return 401 for non-existent user', async ({ request }) => {
      const response = await request.post(`${authServiceUrl}/auth/login`, {
        data: testUsers.invalidUser
      });

      expect(response.status()).toBe(401);

      const data = await response.json();
      expect(data.error).toBe('Authentication Failed');
    });

    test('@regression should return 400 for missing email', async ({ request }) => {
      const response = await request.post(`${authServiceUrl}/auth/login`, {
        data: {
          password: 'SomePassword123!'
        }
      });

      expect(response.status()).toBe(400);

      const data = await response.json();
      expect(data.error).toBe('Validation Error');
    });

    test('@regression should return 400 for missing password', async ({ request }) => {
      const response = await request.post(`${authServiceUrl}/auth/login`, {
        data: {
          email: testUsers.validUser.email
        }
      });

      expect(response.status()).toBe(400);

      const data = await response.json();
      expect(data.error).toBe('Validation Error');
    });

    test('@regression should return 400 for invalid email format', async ({ request }) => {
      const response = await request.post(`${authServiceUrl}/auth/login`, {
        data: testUsers.malformedEmail
      });

      expect(response.status()).toBe(400);

      const data = await response.json();
      expect(data.error).toBe('Validation Error');
    });

    // Data-driven tests
    for (const testCase of loginTestCases) {
      test(`@regression [Data-Driven] ${testCase.name}`, async ({ request }) => {
        const response = await request.post(`${authServiceUrl}/auth/login`, {
          data: {
            email: testCase.email,
            password: testCase.password
          }
        });

        expect(response.status()).toBe(testCase.expectedStatus);

        if (testCase.shouldSucceed) {
          const data = await response.json();
          expect(data.accessToken).toBeTruthy();
        }
      });
    }
  });

  test.describe('POST /auth/refresh', () => {
    test('@smoke @regression should refresh token with valid refresh token', async ({ request }) => {
      // First login to get tokens
      const loginResponse = await request.post(`${authServiceUrl}/auth/login`, {
        data: testUsers.validUser
      });

      const loginData = await loginResponse.json();
      const { refreshToken: originalRefresh } = loginData;

      // Now refresh
      const refreshResponse = await request.post(`${authServiceUrl}/auth/refresh`, {
        data: { refreshToken: originalRefresh }
      });

      expect(refreshResponse.status()).toBe(200);

      const refreshData = await refreshResponse.json();
      expect(refreshData.accessToken).toBeTruthy();
      expect(refreshData.refreshToken).toBeTruthy();
      expect(refreshData.refreshToken).not.toBe(originalRefresh); // New token issued
    });

    test('@regression should return 401 for invalid refresh token', async ({ request }) => {
      const response = await request.post(`${authServiceUrl}/auth/refresh`, {
        data: { refreshToken: 'invalid-refresh-token' }
      });

      expect(response.status()).toBe(401);

      const data = await response.json();
      expect(data.error).toBe('Invalid Token');
    });

    test('@regression should return 400 for missing refresh token', async ({ request }) => {
      const response = await request.post(`${authServiceUrl}/auth/refresh`, {
        data: {}
      });

      expect(response.status()).toBe(400);

      const data = await response.json();
      expect(data.error).toBe('Validation Error');
    });
  });

  test.describe('GET /auth/me', () => {
    test('@smoke @regression should return user info with valid token', async ({ request }) => {
      // Login first
      await apiClient.login(testUsers.validUser.email, testUsers.validUser.password);

      const response = await request.get(`${authServiceUrl}/auth/me`, {
        headers: apiClient.getAuthHeaders()
      });

      expect(response.status()).toBe(200);

      const data = await response.json();
      expect(data.user.email).toBe(testUsers.validUser.email);
    });

    test('@regression should return 401 without token', async ({ request }) => {
      const response = await request.get(`${authServiceUrl}/auth/me`);

      expect(response.status()).toBe(401);
    });

    test('@regression should return 403 with invalid token', async ({ request }) => {
      const response = await request.get(`${authServiceUrl}/auth/me`, {
        headers: {
          Authorization: 'Bearer invalid-token'
        }
      });

      expect(response.status()).toBe(403);
    });
  });
});
