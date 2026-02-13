/**
 * End-to-End Flow Tests
 * Complete user journey tests covering multiple pages
 */

import { test, expect, testCredentials, testOrderData } from '../fixtures/test-fixtures';
import { LoginPage } from '../pages/LoginPage';
import { OrdersPage } from '../pages/OrdersPage';
import { CreateOrderPage } from '../pages/CreateOrderPage';

test.describe('E2E User Flows', () => {
  test.describe('Flow 1: Login, Create Order, Verify in List', () => {
    test('@smoke @regression complete order creation flow', async ({ page }) => {
      // Step 1: Login
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.login(testCredentials.email, testCredentials.password);

      // Wait for redirect to orders page
      await page.waitForURL('**/orders');

      // Step 2: Navigate to create order page
      const ordersPage = new OrdersPage(page);
      await ordersPage.clickCreateOrder();

      // Step 3: Create a new order
      const createOrderPage = new CreateOrderPage(page);
      await createOrderPage.verifyPageDisplayed();

      const uniqueProductName = `E2E Test Product ${Date.now()}`;
      await createOrderPage.fillItemRow(0, {
        productName: uniqueProductName,
        quantity: '3',
        price: '33.33'
      });

      // Verify total is calculated correctly
      const displayedTotal = await createOrderPage.getDisplayedTotal();
      expect(displayedTotal).toContain('99.99');

      // Submit the order
      await createOrderPage.submitOrder();

      // Step 4: Verify redirect to orders page
      await page.waitForURL('**/orders');

      // Step 5: Verify new order appears in the list
      await ordersPage.waitForOrdersToLoad();

      // The new order should be visible (search for the unique product name)
      const orderWithProduct = page.locator(`text=${uniqueProductName}`);
      await expect(orderWithProduct).toBeVisible();

      // Verify order status is pending
      const orderCard = orderWithProduct.locator('xpath=ancestor::div[contains(@data-testid, "order-card")]');
      const statusBadge = orderCard.locator('[data-testid="order-status"]');
      await expect(statusBadge).toHaveText('pending');
    });
  });

  test.describe('Flow 2: Login, Create Order, Cancel Order', () => {
    test('@smoke @regression complete order cancellation flow', async ({ page }) => {
      // Step 1: Login
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAndWaitForRedirect(testCredentials.email, testCredentials.password);

      // Step 2: Create a new order
      const ordersPage = new OrdersPage(page);
      await ordersPage.clickCreateOrder();

      const createOrderPage = new CreateOrderPage(page);
      const uniqueProductName = `Cancel Test ${Date.now()}`;

      await createOrderPage.fillItemRow(0, {
        productName: uniqueProductName,
        quantity: '1',
        price: '100.00'
      });
      await createOrderPage.submitOrder();

      // Step 3: Wait for redirect and find the order
      await page.waitForURL('**/orders');
      await ordersPage.waitForOrdersToLoad();

      // Find the order card
      const orderWithProduct = page.locator(`text=${uniqueProductName}`);
      await expect(orderWithProduct).toBeVisible();

      const orderCard = orderWithProduct.locator('xpath=ancestor::div[contains(@data-testid, "order-card")]');

      // Step 4: Cancel the order
      page.on('dialog', (dialog) => dialog.accept());
      await orderCard.locator('[data-testid="cancel-order-button"]').click();

      // Wait for the API response
      await page.waitForResponse((response) =>
        response.url().includes('/cancel') && response.status() === 200
      );

      // Step 5: Verify order status changed to cancelled
      await page.waitForTimeout(500); // Brief wait for UI update
      const statusBadge = orderCard.locator('[data-testid="order-status"]');
      await expect(statusBadge).toHaveText('cancelled');

      // Step 6: Verify cancel button is no longer visible
      const cancelButton = orderCard.locator('[data-testid="cancel-order-button"]');
      await expect(cancelButton).not.toBeVisible();
    });
  });

  test.describe('Flow 3: Create Order with Multiple Items', () => {
    test('@regression create order with multiple items and shipping info', async ({ page }) => {
      // Login
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAndWaitForRedirect(testCredentials.email, testCredentials.password);

      // Navigate to create order
      const ordersPage = new OrdersPage(page);
      await ordersPage.clickCreateOrder();

      // Create order with multiple items
      const createOrderPage = new CreateOrderPage(page);

      // Fill first item
      await createOrderPage.fillItemRow(0, {
        productName: 'Multi-Item Product A',
        quantity: '2',
        price: '25.00'
      });

      // Add and fill second item
      await createOrderPage.addItem();
      await createOrderPage.fillItemRow(1, {
        productName: 'Multi-Item Product B',
        quantity: '3',
        price: '15.00'
      });

      // Add and fill third item
      await createOrderPage.addItem();
      await createOrderPage.fillItemRow(2, {
        productName: 'Multi-Item Product C',
        quantity: '1',
        price: '50.00'
      });

      // Verify total (2*25 + 3*15 + 1*50 = 50 + 45 + 50 = 145)
      const displayedTotal = await createOrderPage.getDisplayedTotal();
      expect(displayedTotal).toContain('145.00');

      // Add shipping address and notes
      await createOrderPage.fillShippingAddress('123 Test Street, Test City, TC 12345');
      await createOrderPage.fillNotes('Please handle with care');

      // Submit
      await createOrderPage.submitOrder();

      // Verify redirect and order appears
      await page.waitForURL('**/orders');
      await ordersPage.waitForOrdersToLoad();

      // Check for one of the products in the list
      await expect(page.locator('text=Multi-Item Product A')).toBeVisible();
    });
  });

  test.describe('Flow 4: Session Persistence', () => {
    test('@regression user session persists across navigation', async ({ page }) => {
      // Login
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAndWaitForRedirect(testCredentials.email, testCredentials.password);

      // Navigate to create order
      await page.click('[data-testid="nav-create-order"]');
      await expect(page).toHaveURL(/.*\/orders\/new/);

      // Navigate back to orders
      await page.click('[data-testid="nav-orders"]');
      await expect(page).toHaveURL(/.*\/orders/);

      // Refresh page
      await page.reload();

      // Should still be logged in
      await expect(page.locator('[data-testid="user-name"]')).toBeVisible();
      await expect(page.locator('[data-testid="logout-button"]')).toBeVisible();
    });
  });

  test.describe('Flow 5: Error Handling', () => {
    test('@regression handles create order validation', async ({ page }) => {
      // Login
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAndWaitForRedirect(testCredentials.email, testCredentials.password);

      // Navigate to create order
      const ordersPage = new OrdersPage(page);
      await ordersPage.clickCreateOrder();

      const createOrderPage = new CreateOrderPage(page);

      // Try to submit with empty fields (HTML5 validation should prevent)
      await createOrderPage.submitButton.click();

      // Should still be on create order page
      await expect(page).toHaveURL(/.*\/orders\/new/);
    });
  });

  test.describe('Flow 6: Remove Item from Order', () => {
    test('@regression can add and remove items before submitting', async ({ page }) => {
      // Login
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAndWaitForRedirect(testCredentials.email, testCredentials.password);

      // Navigate to create order
      const ordersPage = new OrdersPage(page);
      await ordersPage.clickCreateOrder();

      const createOrderPage = new CreateOrderPage(page);

      // Add multiple items
      await createOrderPage.fillItemRow(0, {
        productName: 'Item to Keep',
        quantity: '1',
        price: '100.00'
      });

      await createOrderPage.addItem();
      await createOrderPage.fillItemRow(1, {
        productName: 'Item to Remove',
        quantity: '1',
        price: '50.00'
      });

      // Verify we have 2 items
      let itemCount = await createOrderPage.getItemRowCount();
      expect(itemCount).toBe(2);

      // Total should be $150
      let total = await createOrderPage.getDisplayedTotal();
      expect(total).toContain('150.00');

      // Remove the second item
      await createOrderPage.removeItem(1);

      // Verify we have 1 item
      itemCount = await createOrderPage.getItemRowCount();
      expect(itemCount).toBe(1);

      // Total should be $100
      total = await createOrderPage.getDisplayedTotal();
      expect(total).toContain('100.00');

      // Submit the order
      await createOrderPage.submitOrder();

      // Should redirect to orders
      await page.waitForURL('**/orders');
    });
  });
});
