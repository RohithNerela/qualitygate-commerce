/**
 * UI Test Fixtures
 * Provides authenticated page and test data for UI tests
 */

import { test as base, Page } from '@playwright/test';

// Test credentials
export const testCredentials = {
  email: 'testuser@example.com',
  password: 'TestPassword123!'
};

// Test order data
export const testOrderData = {
  simple: {
    productName: 'Test Product',
    quantity: '2',
    price: '29.99'
  },
  multiple: [
    { productName: 'Item A', quantity: '1', price: '10.00' },
    { productName: 'Item B', quantity: '2', price: '25.00' }
  ]
};

// Custom fixture type
type Fixtures = {
  authenticatedPage: Page;
};

/**
 * Extended test with authenticated page fixture
 * Automatically logs in before each test that uses authenticatedPage
 */
export const test = base.extend<Fixtures>({
  authenticatedPage: async ({ page }, use) => {
    // Navigate to login page
    await page.goto('/login');

    // Wait for page to load
    await page.waitForSelector('[data-testid="login-form"]');

    // Fill in credentials
    await page.fill('[data-testid="email-input"]', testCredentials.email);
    await page.fill('[data-testid="password-input"]', testCredentials.password);

    // Submit form
    await page.click('[data-testid="login-button"]');

    // Wait for redirect to orders page
    await page.waitForURL('**/orders');
    await page.waitForSelector('[data-testid="orders-page"]');

    // Use the authenticated page
    await use(page);
  }
});

export { expect } from '@playwright/test';
