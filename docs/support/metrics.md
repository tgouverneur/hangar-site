---
title: Metrics
summary: Read the metrics of an instance as JSON or in the Prometheus format, and take a thread dump.
screens: []
order: 20
---

# Metrics

Each instance measures itself: memory and threads of the Java runtime, HTTP requests served, log messages by level,
read-only mode, and the measures of the parts of Hangar. These metrics are read through the API, with the privilege
`metrics:read`. There is no screen: connect your monitoring system.

Every answer is about **the instance that answers**, named in the `X-Hangar-Instance` response header. Behind a load
balancer, successive requests may reach different instances: to follow one instance, scrape it at its own address.
Answers are never cached.

## Prometheus {#prometheus}

```sh
curl -u monitor-bot https://hangar.example.org/api/v1/metrics/prometheus
```

The answer is in the Prometheus text format. Add `name[]=<metric>` (several times if needed) to keep only some metrics.

A scrape job, with a user that has only `metrics:read` (or an API token):

```yaml
scrape_configs:
  - job_name: hangar
    scheme: https
    metrics_path: /api/v1/metrics/prometheus
    basic_auth:
      username: monitor-bot
      password_file: /etc/prometheus/hangar-password
    static_configs:
      - targets: ['hangar-1.example.org', 'hangar-2.example.org']
```

## JSON {#json}

`GET /api/v1/metrics/data` gives every metric as JSON, grouped into `gauges`, `counters`, `histograms`, `meters` and
`timers`. Add `pretty=true` to indent it, `download=true` to get it as a `metrics.json` file.

Some useful names:

| Metric | Meaning |
|---|---|
| `jvm.memory.used` | Memory used by the instance, by area. |
| `jvm.threads.states` | Number of threads by state. |
| `readonly.enabled` | 1 while the cluster is in read-only mode, 0 otherwise. |
| `readonly.pending` | Number of requests that keep the cluster read-only. |
| `readonly.freezeTime` | When read-only mode was turned on (milliseconds since 1970), 0 otherwise. |

## Ping {#ping}

`GET /api/v1/metrics/ping` answers `pong`: a simple check that the instance answers and that your credentials work.

## Thread dump {#threads}

`GET /api/v1/metrics/threads` gives the state of every thread of the instance, as text. Add `download=true` to get a
`threads.txt` file. Take two or three dumps a few seconds apart when an instance seems stuck, and send them with your
support case; a [support ZIP](support-bundle.md) can include one too.
