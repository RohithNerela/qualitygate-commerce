# Accessibility Testing

This directory contains accessibility testing tools for QualityGate Commerce using Lighthouse.

## Prerequisites

- **Node.js** >= 18.x
- **Google Chrome** installed
- Services running via `docker-compose up`

## Setup

```bash
cd accessibility
npm install
```

## Running Accessibility Audits

### Local Development

```bash
npm run audit
```

This will:
1. Launch Chrome in headless mode
2. Run Lighthouse accessibility audit on the web UI
3. Generate an HTML report (`lighthouse-report.html`)
4. Print accessibility score to console

### CI Mode

```bash
npm run audit:ci
```

In CI mode, the script will:
- Exit with code 1 if accessibility score is below threshold (default: 80)
- Output results in a format suitable for CI pipelines

## Configuration

Edit `lighthouse.config.js` to customize:

```javascript
module.exports = {
  extends: 'lighthouse:default',
  settings: {
    onlyCategories: ['accessibility'],
    // Add more categories: 'performance', 'best-practices', 'seo'
  }
};
```

## Accessibility Standards

The audit checks against:

- **WCAG 2.1 Level A** - Minimum accessibility requirements
- **WCAG 2.1 Level AA** - Standard accessibility requirements

### Key Checks

| Check | Description |
|-------|-------------|
| Color Contrast | Text has sufficient contrast ratio |
| Alt Text | Images have alternative text |
| Form Labels | Form inputs have associated labels |
| Keyboard Navigation | All interactive elements are keyboard accessible |
| Focus Indicators | Focus states are visible |
| Semantic HTML | Proper use of headings, landmarks, etc. |
| ARIA | Correct ARIA attribute usage |

## Expected Results

For a well-designed accessible application:

| Score | Rating |
|-------|--------|
| 90-100 | Excellent |
| 80-89 | Good |
| 70-79 | Needs Improvement |
| Below 70 | Poor |

## Fixing Common Issues

### Missing Form Labels

```html
<!-- Bad -->
<input type="email" placeholder="Email" />

<!-- Good -->
<label for="email">Email</label>
<input type="email" id="email" />
```

### Low Color Contrast

Ensure text meets these minimum ratios:
- Normal text: 4.5:1
- Large text: 3:1

### Missing Alt Text

```html
<!-- Bad -->
<img src="logo.png" />

<!-- Good -->
<img src="logo.png" alt="Company Logo" />
```

### Keyboard Inaccessibility

Ensure all clickable elements are either:
- Native buttons/links
- Have `tabindex="0"` and keyboard event handlers

## Integration with CI/CD

Add to your GitHub Actions workflow:

```yaml
- name: Run Accessibility Audit
  run: |
    cd accessibility
    npm install
    npm run audit:ci
  continue-on-error: false

- name: Upload Accessibility Report
  uses: actions/upload-artifact@v4
  if: always()
  with:
    name: accessibility-report
    path: accessibility/lighthouse-report.html
```

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/TR/WCAG21/)
- [Lighthouse Documentation](https://developer.chrome.com/docs/lighthouse/)
- [axe-core Rules](https://dequeuniversity.com/rules/axe/)
- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
