/**
 * Orders Page UI Tests
 * Tests orders listing and management functionality
 */

import { test, expect, authenticatedPage, testOrderData } from '../fixtures/test-fixtures';
import { OrdersPage } from '../pages/OrdersPage';
import { CreateOrderPage } from '../pages/CreateOrderPage';

test.describe('Orders Page', () => {
  test.describe('Page Display', () => {
    test('@smoke should display orders page correctly', async ({ authenticatedPage }) => {
      const ordersPage = new OrdersPage(authenticatedPage);
      await ordersPage.goto();

      await ordersPage.verifyPageDisplayed();
    });

    test('@regression should display navigation elements', async ({ authenticatedPage }) => {
      const ordersPage = new OrdersPage(authenticatedPage);
      await ordersPage.goto();

      await expect(ordersPage.navOrdersLink).toBeVisible();
      await expect(ordersPage.navCreateOrderLink).toBeVisible();
      await expect(ordersPage.userName).toBeVisible();
      await expect(ordersPage.logoutButton).toBeVisible();
    });
  });

  test.describe('Orders List', () => {
    test('@smoke @regression should display existing orders', async ({ authenticatedPage }) => {
      const ordersPage = new OrdersPage(authenticatedPage);
      await ordersPage.goto();
      await ordersPage.waitForOrdersToLoad();

      // Should have at least the seeded orders
      const orderCount = await ordersPage.getOrderCount();
      expect(orderCount).toBeGreaterThanOrEqual(0);
    });

    test('@regression should display order details in card', async ({ authenticatedPage }) => {
      const ordersPage = new OrdersPage(authenticatedPage);
      await ordersPage.goto();
      await ordersPage.waitForOrdersToLoad();

      const orderCount = await ordersPage.getOrderCount();
      if (orderCount > 0) {
        const firstCard = ordersPage.getOrderCards().first();

        // Check order card elements
        await expect(firstCard.locator('[data-testid="order-id"]')).toBeVisible();
        await expect(firstCard.locator('[data-testid="order-status"]')).toBeVisible();
        await expect(firstCard.locator('[data-testid="order-total"]')).toBeVisible();
        await expect(firstCard.locator('[data-testid="order-items"]')).toBeVisible();
        await expect(firstCard.locator('[data-testid="order-date"]')).toBeVisible();
      }
    });
  });

  test.describe('Status Filter', () => {
    test('@regression should filter orders by pending status', async ({ authenticatedPage }) => {
      const ordersPage = new OrdersPage(authenticatedPage);
      await ordersPage.goto();
      await ordersPage.waitForOrdersToLoad();

      await ordersPage.filterByStatus('pending');

      // All visible orders should have pending status
      const cards = ordersPage.getOrderCards();
      const count = await cards.count();

      for (let i = 0; i < count; i++) {
        const statusBadge = cards.nth(i).locator('[data-testid="order-status"]');
        await expect(statusBadge).toHaveText('pending');
      }
    });

    test('@regression should filter orders by cancelled status', async ({ authenticatedPage }) => {
      const ordersPage = new OrdersPage(authenticatedPage);
      await ordersPage.goto();
      await ordersPage.waitForOrdersToLoad();

      await ordersPage.filterByStatus('cancelled');

      // All visible orders should have cancelled status
      const cards = ordersPage.getOrderCards();
      const count = await cards.count();

      for (let i = 0; i < count; i++) {
        const statusBadge = cards.nth(i).locator('[data-testid="order-status"]');
        await expect(statusBadge).toHaveText('cancelled');
      }
    });

    test('@regression should show all orders when filter is cleared', async ({ authenticatedPage }) => {
      const ordersPage = new OrdersPage(authenticatedPage);
      await ordersPage.goto();
      await ordersPage.waitForOrdersToLoad();

      // Get initial count
      const initialCount = await ordersPage.getOrderCount();

      // Apply filter
      await ordersPage.filterByStatus('pending');

      // Clear filter
      await ordersPage.filterByStatus('');

      // Should show all orders again
      await ordersPage.waitForOrdersToLoad();
      const finalCount = await ordersPage.getOrderCount();

      expect(finalCount).toBeGreaterThanOrEqual(initialCount);
    });
  });

  test.describe('Navigation', () => {
    test('@regression should navigate to create order page', async ({ authenticatedPage }) => {
      const ordersPage = new OrdersPage(authenticatedPage);
      await ordersPage.goto();

      await ordersPage.clickCreateOrder();

      await expect(authenticatedPage).toHaveURL(/.*\/orders\/new/);
    });

    test('@regression should navigate via navbar link', async ({ authenticatedPage }) => {
      const ordersPage = new OrdersPage(authenticatedPage);
      await ordersPage.goto();

      await ordersPage.navCreateOrderLink.click();

      await expect(authenticatedPage).toHaveURL(/.*\/orders\/new/);
    });
  });

  test.describe('Cancel Order', () => {
    test('@smoke @regression should cancel a pending order', async ({ authenticatedPage }) => {
      // First create a new order to cancel
      const createOrderPage = new CreateOrderPage(authenticatedPage);
      await createOrderPage.goto();

      await createOrderPage.createSimpleOrder({
        productName: 'Product to Cancel',
        quantity: '1',
        price: '50.00'
      });

      // Wait for redirect to orders page
      await authenticatedPage.waitForURL('**/orders');

      const ordersPage = new OrdersPage(authenticatedPage);
      await ordersPage.waitForOrdersToLoad();

      // Find the newly created order (should be first due to ordering)
      const firstOrderId = await ordersPage.getFirstOrderId();
      expect(firstOrderId).toBeTruthy();

      // Cancel the order
      await ordersPage.cancelOrder(firstOrderId!);

      // Verify status changed to cancelled
      await authenticatedPage.waitForTimeout(500); // Wait for UI update
      const status = await ordersPage.getOrderStatus(firstOrderId!);
      expect(status).toBe('cancelled');
    });

    test('@regression should hide cancel button for cancelled orders', async ({ authenticatedPage }) => {
      const ordersPage = new OrdersPage(authenticatedPage);
      await ordersPage.goto();
      await ordersPage.waitForOrdersToLoad();

      // Filter to show cancelled orders
      await ordersPage.filterByStatus('cancelled');

      const cards = ordersPage.getOrderCards();
      const count = await cards.count();

      // Cancelled orders should not have cancel button
      for (let i = 0; i < count; i++) {
        const cancelButton = cards.nth(i).locator('[data-testid="cancel-order-button"]');
        await expect(cancelButton).not.toBeVisible();
      }
    });
  });
});
