/**
 * Orders Page Object
 * Encapsulates orders list page interactions
 */

import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class OrdersPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // Page elements
  get pageTitle(): Locator {
    return this.getByTestId('page-title');
  }

  get createOrderLink(): Locator {
    return this.getByTestId('create-order-link');
  }

  get statusFilter(): Locator {
    return this.getByTestId('status-filter');
  }

  get ordersList(): Locator {
    return this.getByTestId('orders-list');
  }

  get emptyState(): Locator {
    return this.getByTestId('empty-state');
  }

  get loadingSpinner(): Locator {
    return this.getByTestId('loading-spinner');
  }

  get ordersError(): Locator {
    return this.getByTestId('orders-error');
  }

  /**
   * Navigate to orders page
   */
  async goto(): Promise<void> {
    await this.navigate('/orders');
    await this.waitForElement('orders-page');
  }

  /**
   * Wait for orders to load
   */
  async waitForOrdersToLoad(): Promise<void> {
    // Wait for loading spinner to disappear
    await this.loadingSpinner.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {
      // Spinner might not appear if data loads quickly
    });

    // Wait for either orders list or empty state
    await Promise.race([
      this.ordersList.waitFor({ state: 'visible', timeout: 10000 }),
      this.emptyState.waitFor({ state: 'visible', timeout: 10000 })
    ]);
  }

  /**
   * Get all order cards
   */
  getOrderCards(): Locator {
    return this.page.locator('[data-testid^="order-card-"]');
  }

  /**
   * Get order card by ID
   */
  getOrderCard(orderId: string): Locator {
    return this.getByTestId(`order-card-${orderId}`);
  }

  /**
   * Get order count
   */
  async getOrderCount(): Promise<number> {
    return this.getOrderCards().count();
  }

  /**
   * Check if orders list is empty
   */
  async isOrdersListEmpty(): Promise<boolean> {
    return this.emptyState.isVisible();
  }

  /**
   * Filter orders by status
   */
  async filterByStatus(status: string): Promise<void> {
    await this.statusFilter.selectOption(status);
    await this.waitForOrdersToLoad();
  }

  /**
   * Click create order button
   */
  async clickCreateOrder(): Promise<void> {
    await this.createOrderLink.click();
    await this.page.waitForURL('**/orders/new');
  }

  /**
   * Get order status from card
   */
  async getOrderStatus(orderId: string): Promise<string> {
    const card = this.getOrderCard(orderId);
    const statusBadge = card.locator('[data-testid="order-status"]');
    return (await statusBadge.textContent()) || '';
  }

  /**
   * Get order total from card
   */
  async getOrderTotal(orderId: string): Promise<string> {
    const card = this.getOrderCard(orderId);
    const total = card.locator('[data-testid="order-total"]');
    return (await total.textContent()) || '';
  }

  /**
   * Cancel an order
   */
  async cancelOrder(orderId: string): Promise<void> {
    const card = this.getOrderCard(orderId);
    const cancelButton = card.locator('[data-testid="cancel-order-button"]');

    // Handle confirmation dialog
    this.page.on('dialog', (dialog) => dialog.accept());

    await cancelButton.click();

    // Wait for status to update
    await this.page.waitForResponse((response) =>
      response.url().includes('/cancel') && response.status() === 200
    );
  }

  /**
   * Check if cancel button is visible for an order
   */
  async isCancelButtonVisible(orderId: string): Promise<boolean> {
    const card = this.getOrderCard(orderId);
    const cancelButton = card.locator('[data-testid="cancel-order-button"]');
    return cancelButton.isVisible();
  }

  /**
   * Verify orders page is displayed
   */
  async verifyPageDisplayed(): Promise<void> {
    await expect(this.pageTitle).toBeVisible();
    await expect(this.pageTitle).toHaveText('My Orders');
    await expect(this.createOrderLink).toBeVisible();
    await expect(this.statusFilter).toBeVisible();
  }

  /**
   * Get first order ID from the list
   */
  async getFirstOrderId(): Promise<string | null> {
    const firstCard = this.getOrderCards().first();
    const testId = await firstCard.getAttribute('data-testid');
    return testId ? testId.replace('order-card-', '') : null;
  }
}
