# QualityGate Commerce

> A comprehensive QA Automation portfolio demonstrating end-to-end testing capabilities across API, UI, Performance, and Accessibility domains.

[![CI Pipeline](https://github.com/YOUR_USERNAME/qualitygate-commerce/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/qualitygate-commerce/actions/workflows/ci.yml)

## 🎯 What This Project Demonstrates

This repository showcases production-grade QA automation skills essential for **QA Engineer**, **SDET**, and **Test Automation Architect** roles:

| Skill Area | Implementation |
|------------|----------------|
| **API Testing** | Playwright API tests with schema validation, data-driven tests, JWT auth handling |
| **UI Testing** | Playwright with Page Object Model, cross-browser support, visual regression ready |
| **Mobile Testing** | Appium + WebdriverIO scaffold demonstrating mobile automation patterns |
| **Performance Testing** | JMeter test plans for load testing REST endpoints |
| **Accessibility Testing** | Lighthouse CI and axe-core integration for WCAG compliance |
| **CI/CD Integration** | GitHub Actions pipeline with parallel test execution and Allure reporting |
| **Microservices** | Dockerized Node.js services with JWT auth, REST, and GraphQL APIs |
| **Test Architecture** | Clean separation of concerns, fixtures, utilities, and reusable components |

---

## 📋 Prerequisites

- **Node.js** >= 18.x
- **Docker** & **Docker Compose** >= 2.x
- **Java** >= 11 (for JMeter and Allure)
- **Git**

### Optional (for mobile testing)
- **Appium** 2.x
- **Android SDK** or **Xcode** (iOS)

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/qualitygate-commerce.git
cd qualitygate-commerce
```

### 2. Environment Setup

```bash
cp .env.example .env
```

### 3. Start All Services

```bash
docker-compose up --build -d
```

Wait for services to be healthy:

```bash
# Check health status
curl http://localhost:3001/health  # Auth service
curl http://localhost:3002/health  # Orders service
curl http://localhost:5173         # Web UI
```

### 4. Install Test Dependencies

```bash
cd tests
npm install
npx playwright install --with-deps
cd ..
```

---

## 🧪 Running Tests

### API Tests

```bash
cd tests

# Run all API tests
npm run test:api

# Run smoke tests only
npm run test:api:smoke

# Run regression tests
npm run test:api:regression
```

### UI Tests

```bash
cd tests

# Run all UI tests (headless)
npm run test:ui

# Run UI tests with browser visible
npm run test:ui:headed

# Run smoke tests only
npm run test:ui:smoke
```

### All Tests

```bash
cd tests
npm run test:all
```

### Mobile Tests (Requires Appium)

```bash
cd tests/mobile
npm install
# Start Appium server first: appium
npm run test
```

---

## 📊 Test Reports

### Generate Allure Report

```bash
cd tests

# Generate and open report
npm run report:generate
npm run report:open

# Or combine both
npm run report
```

Reports are saved to `tests/allure-report/`.

### CI Artifacts

In GitHub Actions, reports are automatically uploaded as artifacts and can be downloaded from the workflow run page.

---

## 🏗️ Architecture

### Services

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│    Web UI       │────▶│  Auth Service   │     │ Orders Service  │
│  (React/Vite)   │     │   (Express)     │     │   (Express)     │
│   Port: 5173    │     │   Port: 3001    │     │   Port: 3002    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │                        │
                               ▼                        ▼
                        ┌─────────────────┐     ┌─────────────────┐
                        │  SQLite (Auth)  │     │ SQLite (Orders) │
                        └─────────────────┘     └─────────────────┘
```

### API Endpoints

#### Auth Service (Port 3001)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/login` | User login, returns JWT | No |
| POST | `/auth/refresh` | Refresh JWT token | Yes |
| GET | `/health` | Health check | No |

#### Orders Service (Port 3002)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/orders` | Create new order | JWT |
| GET | `/orders` | List user's orders | JWT |
| PATCH | `/orders/:id/cancel` | Cancel an order | JWT |
| POST | `/graphql` | GraphQL endpoint | JWT |
| GET | `/health` | Health check | No |

### Test Structure

```
tests/
├── api/                    # API test suite
│   ├── tests/              # Test specifications
│   ├── fixtures/           # Test data
│   └── utils/              # API client, schema validators
├── ui/                     # UI test suite
│   ├── tests/              # Test specifications
│   ├── pages/              # Page Object Models
│   └── fixtures/           # Test fixtures
└── mobile/                 # Mobile test scaffold
    ├── tests/              # Test specifications
    └── pages/              # Screen objects
```

---

## 🔧 Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `AUTH_SERVICE_URL` | `http://localhost:3001` | Auth service base URL |
| `ORDERS_SERVICE_URL` | `http://localhost:3002` | Orders service base URL |
| `WEB_UI_URL` | `http://localhost:5173` | Web UI base URL |
| `JWT_SECRET` | `your-secret-key` | JWT signing secret |

### Test Tags/Groups

Tests are organized with tags for selective execution:

- `@smoke` - Critical path tests, run on every commit
- `@regression` - Full test suite, run on PR/nightly
- `@api` - API-only tests
- `@ui` - UI-only tests
- `@graphql` - GraphQL-specific tests

---

## 🔄 CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) executes:

1. **Checkout** - Clone repository
2. **Build Services** - Build Docker images
3. **Start Stack** - Launch docker-compose
4. **Health Check** - Wait for services to be ready
5. **API Tests** - Run Playwright API tests
6. **UI Tests** - Run Playwright UI tests (headless Chromium)
7. **Generate Reports** - Create Allure report
8. **Upload Artifacts** - Publish test results and reports
9. **Cleanup** - Tear down docker-compose

### Pipeline Status

The pipeline fails if any test fails, ensuring quality gates are enforced.

---

## 📈 Performance Testing

```bash
cd performance

# Run with JMeter CLI (requires JMeter installed)
jmeter -n -t orders-load-test.jmx -l results.jtl -e -o report/

# View HTML report
open report/index.html
```

See [performance/README.md](performance/README.md) for details.

---

## ♿ Accessibility Testing

```bash
cd accessibility
npm install

# Run Lighthouse accessibility audit
npm run audit

# View report
open lighthouse-report.html
```

See [accessibility/README.md](accessibility/README.md) for details.

---

## 🐛 Troubleshooting

### Services won't start

```bash
# Check Docker logs
docker-compose logs -f

# Rebuild from scratch
docker-compose down -v
docker-compose up --build
```

### Port conflicts

```bash
# Check what's using the ports
lsof -i :3001
lsof -i :3002
lsof -i :5173

# Kill processes or change ports in docker-compose.yml
```

### Tests failing with timeout

```bash
# Increase timeout in playwright.config.ts
# Or check if services are healthy
curl http://localhost:3001/health
curl http://localhost:3002/health
```

### Playwright browser issues

```bash
# Reinstall browsers
npx playwright install --with-deps chromium
```

### Windows-specific issues

```powershell
# Use PowerShell and ensure Docker Desktop is running
# For path issues, use forward slashes in configs
```

---

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev/)
- [Allure Report](https://docs.qameta.io/allure/)
- [Docker Compose](https://docs.docker.com/compose/)
- [JMeter](https://jmeter.apache.org/)
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)

---

## 📝 License

MIT License - feel free to use this for your own portfolio!

---

## 👤 Author

**Your Name**
- GitHub: [@YOUR_USERNAME](https://github.com/YOUR_USERNAME)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/YOUR_PROFILE)

---

*Built with ❤️ to demonstrate QA Automation excellence*
