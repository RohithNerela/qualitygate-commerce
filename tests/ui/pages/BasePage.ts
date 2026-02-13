/**
 * Base Page Object
 * Contains common methods and properties for all page objects
 */

import { Page, Locator } from '@playwright/test';

export class BasePage {
  protected page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to a specific URL
   */
  async navigate(path: string): Promise<void> {
    await this.page.goto(path);
  }

  /**
   * Wait for page to be fully loaded
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get element by test ID
   */
  getByTestId(testId: string): Locator {
    return this.page.locator(`[data-testid="${testId}"]`);
  }

  /**
   * Check if element is visible
   */
  async isVisible(testId: string): Promise<boolean> {
    return this.getByTestId(testId).isVisible();
  }

  /**
   * Wait for element to be visible
   */
  async waitForElement(testId: string, timeout = 10000): Promise<void> {
    await this.getByTestId(testId).waitFor({ state: 'visible', timeout });
  }

  /**
   * Get text content of an element
   */
  async getText(testId: string): Promise<string> {
    return (await this.getByTestId(testId).textContent()) || '';
  }

  /**
   * Click an element by test ID
   */
  async click(testId: string): Promise<void> {
    await this.getByTestId(testId).click();
  }

  /**
   * Fill an input by test ID
   */
  async fill(testId: string, value: string): Promise<void> {
    await this.getByTestId(testId).fill(value);
  }

  /**
   * Get current page URL
   */
  getUrl(): string {
    return this.page.url();
  }

  /**
   * Take a screenshot
   */
  async screenshot(name: string): Promise<Buffer> {
    return this.page.screenshot({ path: `screenshots/${name}.png` });
  }

  // Navbar elements (common across pages)
  get navbar(): Locator {
    return this.getByTestId('navbar');
  }

  get navOrdersLink(): Locator {
    return this.getByTestId('nav-orders');
  }

  get navCreateOrderLink(): Locator {
    return this.getByTestId('nav-create-order');
  }

  get logoutButton(): Locator {
    return this.getByTestId('logout-button');
  }

  get userName(): Locator {
    return this.getByTestId('user-name');
  }

  /**
   * Logout from the application
   */
  async logout(): Promise<void> {
    await this.logoutButton.click();
    await this.page.waitForURL('**/login');
  }
}
