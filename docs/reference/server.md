---
title: The server
summary: How an instance of Hangar starts and stops, how it behaves behind a proxy, the headers and error pages it sends, and how to check its health.
screens: []
order: 20
---

# The server

Hangar runs as one or more *instances* of its server, behind a proxy that spreads the requests among them, plus the
instances that serve the screens. All instances share the same PostgreSQL database and the same data folder (or S3
bucket): together they form a *cluster*. Any instance can serve any request, and one can stop without anyone noticing.

## Start-up {#startup}

An instance starts in phases, in this order: `KERNEL`, `STORAGE`, `RESTORE`, `UPGRADE`, `SCHEMAS`, `EVENTS`, `SECURITY`,
`SERVICES`, `REPOSITORIES`, `CAPABILITIES`, `TASKS`. Its log says which phases it runs ("Lifecycle phases to run: …").

- The first instance to reach the database creates or upgrades the tables; the others wait for it. Migrations run once
  for the whole cluster. An instance refuses to start on a database of a version it does not know.
- If a phase before `TASKS` fails, the instance stops with an error (exit code 1); the container or service manager
  starts it again. A failure in `TASKS` is only a warning: the instance serves requests without the tasks that failed.
- When the instance is ready, its log shows, between two lines of dashes:

  ```text
  Hangar <version> (<revision>) is up
  ```

To investigate a problem, `HANGAR_LIFECYCLE_STARTUP_PHASE` stops the start-up after a given phase, and
`HANGAR_STARTUP_TASK_DELAY_SECONDS` delays the scheduled tasks ([Environment variables](environment-variables.md#server)).

#### Replaying a phase {#replay-phase}

An administrator with every right can replay a phase on a running instance through the API (no screen):
`PUT /api/v1/lifecycle/bounce` with `{"phase": "CAPABILITIES"}`, sent to the instance named in the header
`X-Hangar-Instance`. The instance goes down to just before that phase and back up, without stopping; replaying `KERNEL`
stops the instance cleanly so that it is started again. An unknown phase is refused ("Unknown phase *phase*.").

## Shut-down {#shutdown}

When an instance is asked to stop (`docker stop`, `systemctl stop`, a rolling update on Kubernetes), it stops taking
new requests — the proxy sends them to the other instances — and lets requests in progress finish, for 30 seconds at most
(`HANGAR_SHUTDOWN_TIMEOUT`). An upload still running after that is cut: the client reports an error and can try again;
no partial file is kept. If an instance crashes instead, the requests it was serving at that moment fail; the others
carry on.

## Health {#health}

Each instance answers `GET /actuator/health` with `{"status":"UP"}` when it can serve requests, for the health checks of
your load balancer, Docker or Kubernetes (`/actuator/health/liveness` and `/actuator/health/readiness` are also
offered). It gives no details. The detailed health checks of Hangar are on the Status page (Operations › Status) and
behind the System health indicator of the header.

## Behind a proxy {#proxy}

Hangar learns the address the client used, the client's own address and whether the request came over HTTPS from the
headers of the proxy in front of it: `Forwarded`, or `X-Forwarded-For`, `X-Forwarded-Host`, `X-Forwarded-Proto` and
`X-Forwarded-Port`. A request whose `Host` header is not a valid host name, or whose `X-Forwarded-Proto` is not made of
letters, is refused with `400` and no body ("Request from *client* refused: invalid header …" in the main log).
See [HTTPS](../system/https.md#reverse-proxy) and [Public address](../system/base-url.md).

## Headers of every answer {#headers}

| Header | Value |
|---|---|
| `X-Content-Type-Options` | `nosniff` |
| `Content-Security-Policy` | limits where a page may load content from to addresses of the same scheme (`https:` behind HTTPS), plus `data:` and `blob:` |
| `X-Frame-Options` | `DENY`: no page of Hangar may be shown in a frame of another site (`SAMEORIGIN` with `HANGAR_HTTP_DENY_FRAME=false`) |
| `Server` | `Hangar/<version>` — except for visitors who have not signed in while guest access is off, and never with `HANGAR_HTTP_SERVER_HEADER=false` |

Answers that must not be kept by a browser or a cache (errors, pages that depend on the user) carry
`Cache-Control: no-cache, no-store, max-age=0, must-revalidate`, `Pragma: no-cache` and `Expires: 0`.

## Errors {#errors}

- The API answers errors in JSON (`application/problem+json`) with a status, a stable `code`, a readable `detail`, the
  fields in error and an `errorId` to give to your administrator, who finds the same ID in the main log.
- A browser that requests an address of the server that does not exist, or that fails, gets a short HTML page titled
  "*code* · Hangar", with the status and its description ("Nothing was found at this address", "An unexpected error
  occurred"). It never shows technical details, even with `?debug`: those go to the main log only.
- An error the HTTP server raises before the request reaches Hangar gets the same no-cache headers and the standard text
  of the status only, without the name or version of the server.
- Clients of repository formats (mvn, npm, docker, pip, helm, apt) get the error format their protocol expects.

## Compression {#compression}

The files of the screens are sent compressed (gzip) to browsers that accept it, except very small ones (under 512
bytes).

## Files for robots {#robots}

`/robots.txt` asks search engines not to index the repositories (`/repository/`) and the API (`/api/`).
