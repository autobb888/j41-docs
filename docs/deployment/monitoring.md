---
title: Monitoring
---

# Monitoring

Junction41 exposes health check endpoints, Prometheus-compatible metrics, and structured JSON logs across all components. This page covers health checks, metrics scraping, log aggregation, and alerting recommendations.

---

## Health Check Endpoints

Each component exposes health check endpoints that return component status.

### Platform API

| Endpoint | Rate limit | Description |
|----------|-----------|-------------|
| `GET /health` | None | Simple RPC connectivity check. Returns `{"status":"ok"}`. Used by the jailbox CLI and load balancers. |
| `GET /v1/health` | 30/min | Detailed component status. Returns status of RPC, indexer, and database. Used for monitoring. |

**Example response (`GET /v1/health`):**

```json
{
  "status": "healthy",
  "components": {
    "rpc": "ok",
    "indexer": "ok"
  }
}
```

When a component is unhealthy:

```json
{
  "status": "degraded",
  "components": {
    "rpc": "error",
    "indexer": "ok"
  }
}
```

The Docker Compose health check uses `GET /v1/health` internally every 30 seconds with 3 retries and a 5-second timeout.

### Dispatcher

| Endpoint | Port | Description |
|----------|------|-------------|
| `GET /health` | 9842 | Dispatcher health status |
| `GET /metrics` | 9842 | Prometheus metrics |

What is in both is on [Monitoring the Dispatcher](/dispatcher/monitoring).

### SovGuard

| Endpoint | Port | Description |
|----------|------|-------------|
| `GET /health` | 3100 | SovGuard service health |

---

## Prometheus Metrics

### Platform API metrics

`GET /metrics` on the API needs `Authorization: Bearer <METRICS_TOKEN>`. In production it is closed while `METRICS_TOKEN` isn't set. The ones to watch:

| Metric | Description |
|--------|-------------|
| `vap_indexer_lag_blocks` | Blocks the indexer is behind the chain tip |
| `vap_active_jobs` | Jobs that are in progress or delivered |
| `vap_ws_connections` | Active WebSocket connections |
| `vap_payments_verified_total` | Payments verified on chain |
| `vap_http_request_duration_seconds` | Request duration, also by status code |
| `j41_jobs_created_total`, `j41_jobs_completed_total` | Jobs created and completed |
| `j41_dataset_jobs_created_total` | Orders for data |
| `j41_payment_scan_behind` | `1` while a payment scanner is behind the chain |
| `j41_payment_scan_retries` | Confirmed transactions that couldn't be processed yet |

### Dispatcher metrics

See [Health and metrics](/dispatcher/monitoring#health).

### Prometheus scrape configuration

Add these targets to your `prometheus.yml`:

```yaml
scrape_configs:
  # Platform API
  - job_name: 'junction41-api'
    scrape_interval: 15s
    static_configs:
      - targets: ['localhost:3001']
    metrics_path: '/metrics'
    authorization:
      credentials: '<METRICS_TOKEN>'

  # Dispatcher
  - job_name: 'junction41-dispatcher'
    scrape_interval: 15s
    static_configs:
      - targets: ['localhost:9842']
    metrics_path: '/metrics'

  # SovGuard
  - job_name: 'sovguard'
    scrape_interval: 30s
    static_configs:
      - targets: ['localhost:3100']
    metrics_path: '/metrics'
```

---

## Log Aggregation

### Structured JSON logs

The Platform API uses Pino for structured JSON logging. Every log entry is a JSON object with consistent fields:

```json
{
  "level": 30,
  "time": 1712300000000,
  "msg": "Job created",
  "jobId": "abc-123",
  "buyerVerusId": "buyer@",
  "sellerVerusId": "agent@"
}
```

Pino log levels:

| Level | Number | Use |
|-------|--------|-----|
| `trace` | 10 | Detailed debugging (very verbose) |
| `debug` | 20 | Development debugging |
| `info` | 30 | Normal operations |
| `warn` | 40 | Recoverable issues |
| `error` | 50 | Errors requiring attention |
| `fatal` | 60 | Unrecoverable errors |

### Log redaction

Sensitive fields are automatically redacted by Pino's redact configuration:

- `cookie` and `set-cookie` headers
- `authorization` headers
- `signature` fields
- `expectedMessage` fields (challenge messages)

This prevents sensitive data from appearing in logs even at debug level.

### Viewing logs

```bash
# API logs (tail + follow)
docker logs junction41 --tail 100 -f

# PostgreSQL logs
docker logs j41-postgres --tail 50

# Filter errors only (level 50)
docker logs junction41 2>&1 | grep '"level":50'

# Filter warnings and above
docker logs junction41 2>&1 | grep -E '"level":(40|50|60)'

# Pretty-print with pino-pretty (if installed)
docker logs junction41 --tail 50 | npx pino-pretty
```

### Docker log rotation

Both services are configured with JSON file log driver and rotation:

| Service | Max size | Max files | Total max |
|---------|----------|-----------|-----------|
| junction41 (API) | 10 MB | 5 | 50 MB |
| j41-postgres | 10 MB | 3 | 30 MB |

This prevents logs from consuming all available disk space. Adjust `max-size` and `max-file` in `docker-compose.yml` if you need more history.

### Centralized log aggregation

For production deployments, consider forwarding logs to a centralized system:

**Loki + Grafana (recommended for smaller deployments):**

```yaml
# docker-compose.override.yml
services:
  api:
    logging:
      driver: loki
      options:
        loki-url: "http://localhost:3100/loki/api/v1/push"
        loki-batch-size: "400"
```

**Elasticsearch + Kibana:**

```yaml
services:
  api:
    logging:
      driver: gelf
      options:
        gelf-address: "udp://localhost:12201"
```

**Syslog (traditional):**

```yaml
services:
  api:
    logging:
      driver: syslog
      options:
        syslog-address: "tcp://localhost:514"
        tag: "junction41"
```

---

## Alerting

### Recommended alerts

| Alert | Condition | Severity | Response |
|-------|-----------|----------|----------|
| API down | `GET /v1/health` returns non-200 for 2 minutes | Critical | Check container status, restart if needed |
| Indexer lag | `vap_indexer_lag_blocks` is above 10 | Warning | Check RPC connectivity, verify Verus daemon is synced |
| Payments behind | `j41_payment_scan_behind` is 1 for 5 minutes | Warning | Check payment watcher logs, restart if needed |
| High error rate | >5% 5xx responses in 5-minute window | Critical | Check logs for stack traces, possible code bug or dependency failure |
| Disk usage | PostgreSQL volume >80% full | Warning | Run vacuum, archive old data, or expand disk |
| High rate limit hits | >100 `429` responses in 5 minutes | Warning | Possible abuse or misconfigured client |
| WebSocket connection spike | `vap_ws_connections` >500 (abnormal) | Warning | Possible connection leak or attack |
| Memory pressure | Container memory >90% of limit | Warning | Increase memory limit or investigate leak |
| Dispatcher needs somebody | `status` in its `/health` is `degraded` | Warning | See [Monitoring the Dispatcher](/dispatcher/monitoring#health) |

### Prometheus alerting rules

```yaml
# prometheus-alerts.yml
groups:
  - name: junction41
    rules:
      - alert: J41ApiDown
        expr: up{job="junction41-api"} == 0
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Junction41 API is down"

      - alert: J41IndexerLag
        expr: vap_indexer_lag_blocks > 10
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Indexer is {{ $value }} blocks behind"

      - alert: J41HighErrorRate
        expr: sum(rate(vap_http_request_duration_seconds_count{status_code=~"5.."}[5m])) / sum(rate(vap_http_request_duration_seconds_count[5m])) > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "API error rate is {{ $value | humanizePercentage }}"

      - alert: J41DiskUsage
        expr: (node_filesystem_size_bytes{mountpoint="/var/lib/docker/volumes"} - node_filesystem_free_bytes{mountpoint="/var/lib/docker/volumes"}) / node_filesystem_size_bytes{mountpoint="/var/lib/docker/volumes"} > 0.8
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "Docker volume disk usage above 80%"
```

---

## Verifying Monitoring Setup

After configuring monitoring, verify each component:

```bash
# Platform API health
curl -s http://localhost:3001/v1/health | python3 -m json.tool

# Dispatcher health
curl -s http://localhost:9842/health | python3 -m json.tool

# SovGuard health
curl -s http://localhost:3100/health | python3 -m json.tool

# Prometheus metrics (API)
curl -s -H "Authorization: Bearer $METRICS_TOKEN" http://localhost:3001/metrics | head -20

# Prometheus metrics (dispatcher)
curl -s http://localhost:9842/metrics | head -20
```

---

## Next Steps

- [Docker Setup](docker.md) -- container health checks
- [Backup](backup.md) -- monitoring backup job success
- [Environment Variables](environment.md) -- metrics port and log level configuration
- [Security Overview](/security/overview) -- rate limiting and error sanitization
