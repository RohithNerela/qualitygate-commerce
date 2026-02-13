/**
 * Create Order Page Object
 * Encapsulates create order page interactions
 */

import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface OrderItem {
  productName: string;
  quantity: string;
  price: string;
}

export class CreateOrderPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // Page elements
  get pageTitle(): Locator {
    return this.getByTestId('page-title');
  }

  get createOrderForm(): Locator {
    return this.getByTestId('create-order-form');
  }

  get orderItemsList(): Locator {
    return this.getByTestId('order-items-list');
  }

  get addItemButton(): Locator {
    return this.getByTestId('add-item-button');
  }

  get shippingAddressInput(): Locator {
    return this.getByTestId('shipping-address');
  }

  get notesInput(): Locator {
    return this.getByTestId('order-notes');
  }

  get orderTotal(): Locator {
    return this.getByTestId('order-total');
  }

  get submitButton(): Locator {
    return this.getByTestId('submit-order-button');
  }

  get cancelButton(): Locator {
    return this.getByTestId('cancel-button');
  }

  get errorMessage(): Locator {
    return this.getByTestId('create-order-error');
  }

  /**
   * Navigate to create order page
   */
  async goto(): Promise<void> {
    await this.navigate('/orders/new');
    await this.waitForElement('create-order-page');
  }

  /**
   * Get product name input for a specific row
   */
  getProductNameInput(index: number): Locator {
    return this.getByTestId(`product-name-${index}`);
  }

  /**
   * Get quantity input for a specific row
   */
  getQuantityInput(index: number): Locator {
    return this.getByTestId(`quantity-${index}`);
  }

  /**
   * Get price input for a specific row
   */
  getPriceInput(index: number): Locator {
    return this.getByTestId(`price-${index}`);
  }

  /**
   * Get remove button for a specific row
   */
  getRemoveButton(index: number): Locator {
    return this.getByTestId(`remove-item-${index}`);
  }

  /**
   * Fill item row with data
   */
  async fillItemRow(index: number, item: OrderItem): Promise<void> {
    await this.getProductNameInput(index).fill(item.productName);
    await this.getQuantityInput(index).fill(item.quantity);
    await this.getPriceInput(index).fill(item.price);
  }

  /**
   * Add a new item row
   */
  async addItem(): Promise<void> {
    await this.addItemButton.click();
  }

  /**
   * Remove an item row
   */
  async removeItem(index: number): Promise<void> {
    await this.getRemoveButton(index).click();
  }

  /**
   * Fill shipping address
   */
  async fillShippingAddress(address: string): Promise<void> {
    await this.shippingAddressInput.fill(address);
  }

  /**
   * Fill order notes
   */
  async fillNotes(notes: string): Promise<void> {
    await this.notesInput.fill(notes);
  }

  /**
   * Submit the order form
   */
  async submitOrder(): Promise<void> {
    await this.submitButton.click();
  }

  /**
   * Cancel order creation
   */
  async cancel(): Promise<void> {
    await this.cancelButton.click();
    await this.page.waitForURL('**/orders');
  }

  /**
   * Create a simple order with one item
   */
  async createSimpleOrder(item: OrderItem): Promise<void> {
    await this.fillItemRow(0, item);
    await this.submitOrder();
  }

  /**
   * Create an order with multiple items
   */
  async createOrderWithMultipleItems(items: OrderItem[]): Promise<void> {
    for (let i = 0; i < items.length; i++) {
      if (i > 0) {
        await this.addItem();
      }
      await this.fillItemRow(i, items[i]);
    }
    await this.submitOrder();
  }

  /**
   * Create a complete order with all fields
   */
  async createCompleteOrder(
    items: OrderItem[],
    shippingAddress: string,
    notes: string
  ): Promise<void> {
    for (let i = 0; i < items.length; i++) {
      if (i > 0) {
        await this.addItem();
      }
      await this.fillItemRow(i, items[i]);
    }

    await this.fillShippingAddress(shippingAddress);
    await this.fillNotes(notes);
    await this.submitOrder();
  }

  /**
   * Get displayed order total
   */
  async getDisplayedTotal(): Promise<string> {
    return (await this.orderTotal.textContent()) || '';
  }

  /**
   * Check if submit button is enabled
   */
  async isSubmitButtonEnabled(): Promise<boolean> {
    return this.submitButton.isEnabled();
  }

  /**
   * Get number of item rows
   */
  async getItemRowCount(): Promise<number> {
    return this.page.locator('[data-testid^="item-row-"]').count();
  }

  /**
   * Verify page is displayed correctly
   */
  async verifyPageDisplayed(): Promise<void> {
    await expect(this.pageTitle).toBeVisible();
    await expect(this.pageTitle).toHaveText('Create New Order');
    await expect(this.createOrderForm).toBeVisible();
    await expect(this.submitButton).toBeVisible();
  }

  /**
   * Verify error message is displayed
   */
  async verifyErrorDisplayed(expectedMessage?: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    if (expectedMessage) {
      await expect(this.errorMessage).toContainText(expectedMessage);
    }
  }
}
