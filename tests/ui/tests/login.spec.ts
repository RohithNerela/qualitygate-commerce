/**
 * Login Page UI Tests
 * Tests login functionality and validation
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { testCredentials } from '../fixtures/test-fixtures';

test.describe('Login Page', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test.describe('Page Display', () => {
    test('@smoke should display login page correctly', async () => {
      await loginPage.verifyPageDisplayed();
    });

    test('@regression should display test credentials hint', async ({ page }) => {
      await expect(page.getByText('Test Credentials')).toBeVisible();
      await expect(page.getByText(testCredentials.email)).toBeVisible();
    });
  });

  test.describe('Successful Login', () => {
    test('@smoke @regression should login with valid credentials', async ({ page }) => {
      await loginPage.login(testCredentials.email, testCredentials.password);

      // Should redirect to orders page
      await page.waitForURL('**/orders');

      // Should show user name in navbar
      await expect(page.locator('[data-testid="user-name"]')).toBeVisible();
      await expect(page.locator('[data-testid="logout-button"]')).toBeVisible();
    });

    test('@regression should persist login state after page refresh', async ({ page }) => {
      await loginPage.loginAndWaitForRedirect(testCredentials.email, testCredentials.password);

      // Refresh the page
      await page.reload();

      // Should still be logged in
      await expect(page.locator('[data-testid="orders-page"]')).toBeVisible();
      await expect(page.locator('[data-testid="user-name"]')).toBeVisible();
    });
  });

  test.describe('Failed Login', () => {
    test('@regression should show error for invalid password', async () => {
      await loginPage.login(testCredentials.email, 'WrongPassword123!');

      await loginPage.verifyErrorDisplayed('Invalid email or password');
    });

    test('@regression should show error for non-existent user', async () => {
      await loginPage.login('nonexistent@example.com', 'SomePassword123!');

      await loginPage.verifyErrorDisplayed('Invalid email or password');
    });

    test('@regression should not redirect on failed login', async ({ page }) => {
      await loginPage.login(testCredentials.email, 'WrongPassword123!');

      // Should still be on login page
      expect(page.url()).toContain('/login');
    });
  });

  test.describe('Form Validation', () => {
    test('@regression should require email field', async ({ page }) => {
      // Try to submit with only password
      await loginPage.passwordInput.fill(testCredentials.password);
      await loginPage.submit();

      // Should show HTML5 validation (still on login page)
      expect(page.url()).toContain('/login');
    });

    test('@regression should require password field', async ({ page }) => {
      // Try to submit with only email
      await loginPage.emailInput.fill(testCredentials.email);
      await loginPage.submit();

      // Should show HTML5 validation (still on login page)
      expect(page.url()).toContain('/login');
    });

    test('@regression should validate email format', async ({ page }) => {
      await loginPage.login('invalid-email', testCredentials.password);

      // Should show validation error or remain on login page
      expect(page.url()).toContain('/login');
    });
  });

  test.describe('Logout', () => {
    test('@smoke @regression should logout successfully', async ({ page }) => {
      // Login first
      await loginPage.loginAndWaitForRedirect(testCredentials.email, testCredentials.password);

      // Click logout
      await page.click('[data-testid="logout-button"]');

      // Should redirect to login page
      await page.waitForURL('**/login');
      await expect(page.locator('[data-testid="login-form"]')).toBeVisible();
    });

    test('@regression should clear session on logout', async ({ page }) => {
      // Login first
      await loginPage.loginAndWaitForRedirect(testCredentials.email, testCredentials.password);

      // Logout
      await page.click('[data-testid="logout-button"]');
      await page.waitForURL('**/login');

      // Try to access protected page
      await page.goto('/orders');

      // Should redirect back to login
      await page.waitForURL('**/login');
    });
  });

  test.describe('Navigation', () => {
    test('@regression should redirect to orders when accessing login while logged in', async ({ page }) => {
      // Login first
      await loginPage.loginAndWaitForRedirect(testCredentials.email, testCredentials.password);

      // Try to access login page
      await page.goto('/login');

      // Should redirect to orders
      await page.waitForURL('**/orders');
    });
  });
});
