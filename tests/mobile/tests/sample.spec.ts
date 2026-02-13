/**
 * Sample Mobile Tests
 * Demonstrates mobile automation patterns with Appium + WebdriverIO
 *
 * Note: These tests run against the web UI in a mobile browser.
 * For native app testing, you would need an actual mobile app.
 *
 * Prerequisites:
 * 1. Start the services: docker-compose up
 * 2. Start Appium: appium
 * 3. Start Android emulator or connect device
 * 4. Run tests: npm run test:android
 */

import LoginScreen from '../pages/LoginScreen';

const TEST_USER = {
  email: 'testuser@example.com',
  password: 'TestPassword123!'
};

describe('Mobile Web - Login Flow', () => {
  beforeEach(async () => {
    // Navigate to login page before each test
    await LoginScreen.open();
  });

  it('should display login page correctly', async () => {
    // Verify page elements are visible
    await expect(LoginScreen.loginTitle).toBeDisplayed();
    await expect(LoginScreen.emailInput).toBeDisplayed();
    await expect(LoginScreen.passwordInput).toBeDisplayed();
    await expect(LoginScreen.loginButton).toBeDisplayed();
  });

  it('should login successfully with valid credentials', async () => {
    // Perform login
    await LoginScreen.login(TEST_USER.email, TEST_USER.password);

    // Hide keyboard after input
    await LoginScreen.hideKeyboard();

    // Wait for redirect to orders page
    await browser.waitUntil(
      async () => {
        const url = await browser.getUrl();
        return url.includes('/orders');
      },
      {
        timeout: 10000,
        timeoutMsg: 'Expected to navigate to orders page after login'
      }
    );

    // Verify we're on orders page
    const currentUrl = await browser.getUrl();
    expect(currentUrl).toContain('/orders');
  });

  it('should show error for invalid credentials', async () => {
    // Attempt login with wrong password
    await LoginScreen.login(TEST_USER.email, 'WrongPassword!');
    await LoginScreen.hideKeyboard();

    // Wait for error message
    await browser.waitUntil(
      async () => await LoginScreen.isErrorDisplayed(),
      {
        timeout: 5000,
        timeoutMsg: 'Expected error message to be displayed'
      }
    );

    // Verify error is shown
    const errorDisplayed = await LoginScreen.isErrorDisplayed();
    expect(errorDisplayed).toBe(true);
  });

  it('should handle touch interactions', async () => {
    // Fill email
    await LoginScreen.enterEmail(TEST_USER.email);

    // Tap outside to dismiss keyboard (mobile-specific)
    await LoginScreen.hideKeyboard();

    // Fill password
    await LoginScreen.enterPassword(TEST_USER.password);

    // Hide keyboard
    await LoginScreen.hideKeyboard();

    // Verify inputs have values
    const emailValue = await (await LoginScreen.emailInput).getValue();
    expect(emailValue).toBe(TEST_USER.email);
  });
});

describe('Mobile Web - Navigation', () => {
  beforeEach(async () => {
    // Login before each navigation test
    await LoginScreen.open();
    await LoginScreen.login(TEST_USER.email, TEST_USER.password);
    await LoginScreen.hideKeyboard();

    // Wait for orders page
    await browser.waitUntil(
      async () => (await browser.getUrl()).includes('/orders'),
      { timeout: 10000 }
    );
  });

  it('should navigate to create order page', async () => {
    // Click create order link
    const createOrderLink = await $('[data-testid="nav-create-order"]');
    await createOrderLink.waitForClickable();
    await createOrderLink.click();

    // Verify navigation
    await browser.waitUntil(
      async () => (await browser.getUrl()).includes('/orders/new'),
      { timeout: 5000 }
    );

    const currentUrl = await browser.getUrl();
    expect(currentUrl).toContain('/orders/new');
  });

  it('should handle back navigation', async () => {
    // Navigate to create order
    const createOrderLink = await $('[data-testid="nav-create-order"]');
    await createOrderLink.click();

    await browser.waitUntil(
      async () => (await browser.getUrl()).includes('/orders/new'),
      { timeout: 5000 }
    );

    // Go back
    await browser.back();

    // Should be back on orders page
    await browser.waitUntil(
      async () => (await browser.getUrl()).includes('/orders'),
      { timeout: 5000 }
    );
  });
});

describe('Mobile Web - Responsive Behavior', () => {
  it('should handle orientation change', async () => {
    // Get initial orientation (if supported)
    try {
      const orientation = await browser.getOrientation();
      console.log('Initial orientation:', orientation);

      // Change orientation
      await browser.setOrientation(orientation === 'PORTRAIT' ? 'LANDSCAPE' : 'PORTRAIT');

      // Verify page still works
      await LoginScreen.open();
      await expect(LoginScreen.loginTitle).toBeDisplayed();

      // Reset orientation
      await browser.setOrientation('PORTRAIT');
    } catch (error) {
      console.log('Orientation change not supported on this device');
    }
  });

  it('should handle touch scrolling', async () => {
    await LoginScreen.open();

    // Scroll down (if page is scrollable)
    try {
      await browser.execute('window.scrollBy(0, 200)');

      // Scroll back up
      await browser.execute('window.scrollTo(0, 0)');
    } catch (error) {
      console.log('Scroll not applicable');
    }
  });
});
