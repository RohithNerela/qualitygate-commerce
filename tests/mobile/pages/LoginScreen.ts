/**
 * Login Screen Page Object for Mobile
 * Demonstrates mobile page object pattern for Appium
 */

class LoginScreen {
  /**
   * Selectors - Use accessibility IDs for cross-platform compatibility
   * These map to data-testid attributes in web view
   */
  get emailInput() {
    return $('[data-testid="email-input"]');
  }

  get passwordInput() {
    return $('[data-testid="password-input"]');
  }

  get loginButton() {
    return $('[data-testid="login-button"]');
  }

  get errorMessage() {
    return $('[data-testid="login-error"]');
  }

  get loginTitle() {
    return $('[data-testid="login-title"]');
  }

  /**
   * Navigate to login page
   */
  async open(): Promise<void> {
    await browser.url('/login');
    await this.waitForPageLoad();
  }

  /**
   * Wait for page to load
   */
  async waitForPageLoad(): Promise<void> {
    await this.loginTitle.waitForDisplayed({ timeout: 30000 });
  }

  /**
   * Fill email field
   */
  async enterEmail(email: string): Promise<void> {
    const input = await this.emailInput;
    await input.waitForDisplayed();
    await input.setValue(email);
  }

  /**
   * Fill password field
   */
  async enterPassword(password: string): Promise<void> {
    const input = await this.passwordInput;
    await input.waitForDisplayed();
    await input.setValue(password);
  }

  /**
   * Click login button
   */
  async tapLoginButton(): Promise<void> {
    const button = await this.loginButton;
    await button.waitForClickable();
    await button.click();
  }

  /**
   * Complete login flow
   */
  async login(email: string, password: string): Promise<void> {
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.tapLoginButton();
  }

  /**
   * Check if error message is displayed
   */
  async isErrorDisplayed(): Promise<boolean> {
    try {
      const error = await this.errorMessage;
      return await error.isDisplayed();
    } catch {
      return false;
    }
  }

  /**
   * Get error message text
   */
  async getErrorText(): Promise<string> {
    const error = await this.errorMessage;
    return await error.getText();
  }

  /**
   * Hide keyboard (mobile specific)
   */
  async hideKeyboard(): Promise<void> {
    try {
      await browser.hideKeyboard();
    } catch {
      // Keyboard might not be visible
    }
  }

  /**
   * Scroll to element (mobile specific)
   */
  async scrollToElement(element: WebdriverIO.Element): Promise<void> {
    await element.scrollIntoView();
  }
}

export default new LoginScreen();
