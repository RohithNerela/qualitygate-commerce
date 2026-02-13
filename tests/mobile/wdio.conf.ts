/**
 * WebdriverIO Configuration for Mobile Testing
 * Supports both Android and iOS platforms
 *
 * Prerequisites:
 * - Appium 2.x installed: npm install -g appium
 * - Android: Android SDK, emulator or real device
 * - iOS: Xcode, simulator or real device
 *
 * Usage:
 * - Start Appium: appium
 * - Run tests: npm run test:android or npm run test:ios
 */

import type { Options } from '@wdio/types';

const platform = process.env.PLATFORM || 'android';

// Android capabilities
const androidCapabilities = {
  platformName: 'Android',
  'appium:deviceName': 'Android Emulator',
  'appium:platformVersion': '13.0',
  'appium:automationName': 'UiAutomator2',
  // For web testing in mobile browser
  browserName: 'Chrome',
  // For native app testing, use:
  // 'appium:app': '/path/to/app.apk',
  'appium:noReset': false,
  'appium:fullReset': false
};

// iOS capabilities
const iosCapabilities = {
  platformName: 'iOS',
  'appium:deviceName': 'iPhone 15 Pro',
  'appium:platformVersion': '17.0',
  'appium:automationName': 'XCUITest',
  // For web testing in mobile browser
  browserName: 'Safari',
  // For native app testing, use:
  // 'appium:app': '/path/to/app.app',
  'appium:noReset': false,
  'appium:fullReset': false
};

export const config: Options.Testrunner = {
  runner: 'local',
  autoCompileOpts: {
    autoCompile: true,
    tsNodeOpts: {
      project: './tsconfig.json',
      transpileOnly: true
    }
  },

  specs: ['./tests/**/*.spec.ts'],
  exclude: [],

  maxInstances: 1,

  capabilities: [platform === 'ios' ? iosCapabilities : androidCapabilities],

  logLevel: 'info',

  bail: 0,

  baseUrl: process.env.WEB_UI_URL || 'http://localhost:5173',

  waitforTimeout: 30000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,

  services: [
    [
      'appium',
      {
        args: {
          address: 'localhost',
          port: 4723
        },
        logPath: './logs'
      }
    ]
  ],

  framework: 'mocha',
  mochaOpts: {
    ui: 'bdd',
    timeout: 120000
  },

  reporters: [
    'spec',
    [
      'allure',
      {
        outputDir: '../allure-results',
        disableWebdriverStepsReporting: true,
        disableWebdriverScreenshotsReporting: false
      }
    ]
  ],

  // Hooks
  beforeSession: function (config, capabilities, specs, cid) {
    console.log(`Starting mobile test session on ${platform}`);
  },

  afterTest: async function (test, context, { error, result, duration, passed, retries }) {
    if (!passed) {
      // Take screenshot on failure
      await browser.takeScreenshot();
    }
  }
};
