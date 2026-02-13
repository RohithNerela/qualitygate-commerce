/**
 * Accessibility Audit Runner
 * Uses Lighthouse to audit the web UI for accessibility issues
 */

const lighthouse = require('lighthouse');
const chromeLauncher = require('chrome-launcher');
const fs = require('fs');
const path = require('path');

// Configuration
const WEB_UI_URL = process.env.WEB_UI_URL || 'http://localhost:5173';
const MIN_SCORE_THRESHOLD = parseInt(process.env.A11Y_THRESHOLD || '80', 10);
const IS_CI = process.argv.includes('--ci');

/**
 * Run Lighthouse accessibility audit
 */
async function runAudit() {
  console.log('Starting Accessibility Audit...');
  console.log(`URL: ${WEB_UI_URL}`);
  console.log(`Minimum Score Threshold: ${MIN_SCORE_THRESHOLD}`);
  console.log('');

  let chrome;

  try {
    // Launch Chrome
    console.log('Launching Chrome...');
    chrome = await chromeLauncher.launch({
      chromeFlags: [
        '--headless',
        '--disable-gpu',
        '--no-sandbox',
        '--disable-dev-shm-usage'
      ]
    });

    // Configure Lighthouse
    const options = {
      logLevel: 'error',
      output: 'html',
      port: chrome.port,
      onlyCategories: ['accessibility']
    };

    // Load custom config
    const configPath = path.join(__dirname, 'lighthouse.config.js');
    let config = null;
    if (fs.existsSync(configPath)) {
      config = require(configPath);
    }

    // Run Lighthouse audit on multiple pages
    const pagesToAudit = [
      { name: 'Login Page', path: '/login' },
      // Add more pages as needed
      // { name: 'Orders Page', path: '/orders' },
    ];

    const results = [];

    for (const page of pagesToAudit) {
      console.log(`Auditing: ${page.name} (${page.path})`);

      const url = `${WEB_UI_URL}${page.path}`;
      const runnerResult = await lighthouse(url, options, config);

      const accessibilityScore = runnerResult.lhr.categories.accessibility.score * 100;

      results.push({
        page: page.name,
        path: page.path,
        score: accessibilityScore,
        report: runnerResult.report
      });

      console.log(`  Score: ${accessibilityScore.toFixed(0)}%`);

      // Print failed audits
      const failedAudits = Object.values(runnerResult.lhr.audits)
        .filter(audit => audit.score !== null && audit.score < 1)
        .filter(audit => audit.details?.items?.length > 0);

      if (failedAudits.length > 0) {
        console.log('  Issues found:');
        failedAudits.slice(0, 5).forEach(audit => {
          console.log(`    - ${audit.title}: ${audit.description.split('.')[0]}`);
        });
        if (failedAudits.length > 5) {
          console.log(`    ... and ${failedAudits.length - 5} more`);
        }
      }

      console.log('');
    }

    // Generate combined report for first page (login)
    const reportPath = path.join(__dirname, 'lighthouse-report.html');
    fs.writeFileSync(reportPath, results[0].report);
    console.log(`Report saved to: ${reportPath}`);

    // Calculate average score
    const avgScore = results.reduce((sum, r) => sum + r.score, 0) / results.length;
    console.log('');
    console.log('='.repeat(50));
    console.log(`Average Accessibility Score: ${avgScore.toFixed(0)}%`);
    console.log('='.repeat(50));

    // Determine exit code
    const allPassed = results.every(r => r.score >= MIN_SCORE_THRESHOLD);

    if (allPassed) {
      console.log(`\nAll pages meet the minimum threshold of ${MIN_SCORE_THRESHOLD}%`);
    } else {
      const failedPages = results.filter(r => r.score < MIN_SCORE_THRESHOLD);
      console.log(`\nThe following pages failed the ${MIN_SCORE_THRESHOLD}% threshold:`);
      failedPages.forEach(r => {
        console.log(`  - ${r.page}: ${r.score.toFixed(0)}%`);
      });
    }

    // Close Chrome
    await chrome.kill();

    // Exit with appropriate code in CI mode
    if (IS_CI && !allPassed) {
      console.log('\nCI mode: Exiting with failure due to low accessibility scores');
      process.exit(1);
    }

    return results;

  } catch (error) {
    console.error('Audit failed:', error.message);

    if (chrome) {
      await chrome.kill();
    }

    if (IS_CI) {
      process.exit(1);
    }

    throw error;
  }
}

// Print summary for passed audits
function printPassedAudits(audits) {
  const passedAudits = Object.values(audits)
    .filter(audit => audit.score === 1)
    .map(audit => audit.title);

  if (passedAudits.length > 0) {
    console.log('\nPassed audits:');
    passedAudits.forEach(title => {
      console.log(`  ✓ ${title}`);
    });
  }
}

// Run the audit
runAudit()
  .then(results => {
    console.log('\nAccessibility audit completed successfully');
  })
  .catch(error => {
    console.error('Accessibility audit failed:', error);
    process.exit(1);
  });
