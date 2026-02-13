# Performance Testing

This directory contains JMeter test plans for load testing the QualityGate Commerce APIs.

## Prerequisites

- **Apache JMeter** >= 5.x
- Services running via `docker-compose up`

### Installing JMeter

**macOS (Homebrew):**
```bash
brew install jmeter
```

**Windows (Chocolatey):**
```powershell
choco install jmeter
```

**Manual Installation:**
Download from https://jmeter.apache.org/download_jmeter.cgi

## Test Plans

### orders-load-test.jmx

A comprehensive load test for the Orders Service API that:

1. **Authenticates** - Logs in once and reuses the JWT token
2. **Creates Orders** - Simulates order creation under load
3. **Lists Orders** - Tests GET /orders endpoint
4. **Cancels Orders** - Tests order cancellation flow

## Running Tests

### GUI Mode (for development)

```bash
jmeter -t orders-load-test.jmx
```

### CLI Mode (for CI/CD)

```bash
# Run test and generate results
jmeter -n -t orders-load-test.jmx -l results.jtl -e -o report/

# View HTML report
open report/index.html  # macOS
start report/index.html # Windows
```

### Parameters

You can override test parameters via command line:

```bash
jmeter -n -t orders-load-test.jmx \
  -Jusers=50 \
  -Jrampup=30 \
  -Jduration=120 \
  -l results.jtl
```

| Parameter | Default | Description |
|-----------|---------|-------------|
| `users` | 10 | Number of concurrent users |
| `rampup` | 10 | Ramp-up period in seconds |
| `duration` | 60 | Test duration in seconds |

## Test Scenarios

### Scenario 1: Baseline Load

Tests with 10 concurrent users to establish baseline metrics.

```bash
jmeter -n -t orders-load-test.jmx -Jusers=10 -Jduration=60 -l baseline.jtl
```

### Scenario 2: Stress Test

Tests with increasing load to find breaking point.

```bash
jmeter -n -t orders-load-test.jmx -Jusers=100 -Jrampup=60 -Jduration=300 -l stress.jtl
```

### Scenario 3: Spike Test

Tests sudden traffic spikes.

```bash
jmeter -n -t orders-load-test.jmx -Jusers=50 -Jrampup=5 -Jduration=120 -l spike.jtl
```

## Metrics to Monitor

- **Response Time**: Average, 90th percentile, 99th percentile
- **Throughput**: Requests per second
- **Error Rate**: Percentage of failed requests
- **Concurrent Users**: Active threads over time

## Expected Results

For a healthy system under normal load (10 users):

| Metric | Target |
|--------|--------|
| Avg Response Time | < 200ms |
| 90th Percentile | < 500ms |
| Error Rate | < 1% |
| Throughput | > 50 req/s |

## Integrating with CI/CD

Add to your CI pipeline:

```yaml
- name: Run Performance Tests
  run: |
    jmeter -n -t performance/orders-load-test.jmx \
      -Jusers=10 -Jduration=60 \
      -l performance/results.jtl \
      -e -o performance/report

- name: Upload Performance Report
  uses: actions/upload-artifact@v4
  with:
    name: performance-report
    path: performance/report
```

## Troubleshooting

### Out of Memory

Increase JMeter heap size:

```bash
export HEAP="-Xms1g -Xmx2g"
jmeter -n -t orders-load-test.jmx
```

### Connection Refused

Ensure services are running:

```bash
curl http://localhost:3001/health
curl http://localhost:3002/health
```

### High Error Rate

Check service logs:

```bash
docker-compose logs -f
```
