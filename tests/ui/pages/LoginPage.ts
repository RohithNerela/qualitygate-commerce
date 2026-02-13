/**
 * Login Page Object
 * Encapsulates login page interactions
 */

import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // Page elements
  get loginTitle(): Locator {
    return this.getByTestId('login-title');
  }

  get emailInput(): Locator {
    return this.getByTestId('email-input');
  }

  get passwordInput(): Locator {
    return this.getByTestId('password-input');
  }

  get loginButton(): Locator {
    return this.getByTestId('login-button');
  }

  get loginForm(): Locator {
    return this.getByTestId('login-form');
  }

  get errorMessage(): Locator {
    return this.getByTestId('login-error');
  }

  /**
   * Navigate to login page
   */
  async goto(): Promise<void> {
    await this.navigate('/login');
    await this.waitForElement('login-form');
  }

  /**
   * Fill login form with credentials
   */
  async fillCredentials(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
  }

  /**
   * Submit login form
   */
  async submit(): Promise<void> {
    await this.loginButton.click();
  }

  /**
   * Complete login flow
   */
  async login(email: string, password: string): Promise<void> {
    await this.fillCredentials(email, password);
    await this.submit();
  }

  /**
   * Login and wait for redirect to orders page
   */
  async loginAndWaitForRedirect(email: string, password: string): Promise<void> {
    await this.login(email, password);
    await this.page.waitForURL('**/orders');
  }

  /**
   * Verify login page is displayed
   */
  async verifyPageDisplayed(): Promise<void> {
    await expect(this.loginTitle).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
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

  /**
   * Check if login button is enabled
   */
  async isLoginButtonEnabled(): Promise<boolean> {
    return this.loginButton.isEnabled();
  }

  /**
   * Get error message text
   */
  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent()) || '';
  }
}
