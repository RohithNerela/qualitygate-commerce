import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: '../playwright-report/api' }],
    ['allure-playwright', { outputFolder: '../allure-results' }]
  ],
  use: {
    baseURL: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
    extraHTTPHeaders: {
      'Content-Type': 'application/json'
    },
    trace: 'on-first-retry'
  },
  timeout: 30000,
  expect: {
    timeout: 5000
  },
  projects: [
    {
      name: 'api-tests',
      testMatch: '**/*.spec.ts'
    }
  ]
});
