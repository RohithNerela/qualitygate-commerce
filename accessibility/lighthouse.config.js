/**
 * Lighthouse Configuration
 * Customizes accessibility audit settings
 */

module.exports = {
  extends: 'lighthouse:default',
  settings: {
    // Only run accessibility audits for faster results
    // Add 'performance', 'best-practices', 'seo', 'pwa' as needed
    onlyCategories: ['accessibility'],

    // Form factor settings
    formFactor: 'desktop',
    screenEmulation: {
      mobile: false,
      width: 1350,
      height: 940,
      deviceScaleFactor: 1,
      disabled: false
    },

    // Throttling settings (disable for faster local runs)
    throttlingMethod: 'provided',
    throttling: {
      rttMs: 0,
      throughputKbps: 0,
      cpuSlowdownMultiplier: 1
    },

    // Skip some audits that aren't relevant for accessibility
    skipAudits: [
      'screenshot-thumbnails',
      'final-screenshot'
    ]
  }
};
