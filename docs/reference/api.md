---
title: Using the API
summary: How to call the API of Hangar from scripts and tools, and where to find the reference of every operation.
screens: [api]
order: 10
---

# Using the API

Everything the screens of Hangar do, they do through its API: so can your scripts. This page explains how to call it;
the reference of each operation is in Hangar itself, on the API screen.

The API is served under `/api/v1` at the address of Hangar, for example `https://hangar.example.org/api/v1`. The
repositories themselves are served under `/repository/<name>/` with the protocol of each format (Maven, npm, Docker…),
not through this API.

## API screen {#api}

Operations > Server settings > **API**: "Learn how to use Hangar from scripts and tools." It shows the interactive
reference of the API of your version, grouped by subject.

![The API screen: the operations of the API grouped by subject, with Find an operation.](../images/reference/api/api.png)

### Find an operation {#api-find}

Type part of a name, a path or a description ("By name, path or description"); only the matching operations stay
("Showing operations that contain "{text}""). **Reset** shows them all again.

### Read and try an operation {#api-try}

- Open an operation to see its **Parameters** (the required ones say so), its **Request body**, its **Answers** with
  their status and examples, and the privilege it needs.
- **Try it**, then **Send**, calls the operation with your own session: what you do there really happens, with your
  rights. "Status {status}" and the answer appear below.
- **Models** describes every object the API reads and returns.

### The API description {#api-description}

The same description can be downloaded, for code generators and API tools, from `GET /api/v1/openapi.json` or
`GET /api/v1/openapi.yaml` (OpenAPI 3.1).

### Who can use it {#api-privileges}

`settings:read`.

## Authentication {#authentication}

Use one of:

| Method | How | For |
|---|---|---|
| API token | `Authorization: Bearer <token>` | Scripts and services. Make the token for a user account that has only the privileges the script needs. |
| User name and password | `Authorization: Basic …` (`curl -u user`) | Tools that know nothing else. |
| Session | Cookie `HANGAR_SESSION` from `POST /api/v1/session`, plus the header `X-XSRF-TOKEN` equal to the cookie `XSRF-TOKEN` on every `POST`, `PUT`, `PATCH` and `DELETE` | The screens. Rarely useful in a script. |

```sh
curl -H "Authorization: Bearer $HANGAR_TOKEN" https://hangar.example.org/api/v1/tasks
curl -u jdoe https://hangar.example.org/api/v1/storages
```

A token made by a format client (`npm login`, for example) is for that client only: the API refuses it. Credentials that
are sent but refused give `401`, even on an operation open to anonymous users.

## Privileges {#privileges}

Each operation needs a privilege, shown in the reference, for example `tasks:read`. Without it, the answer is `403`
"Your account is not allowed to do this." The privileges are those of the roles of the account (Access > Roles).

## Errors {#errors}

Every error is a JSON document (`application/problem+json`):

```json
{
  "type": "urn:hangar:problem:traitements.task.duplicate-name",
  "title": "Conflict",
  "status": 409,
  "code": "traitements.task.duplicate-name",
  "detail": "A task named 'Nightly cleanup' already exists.",
  "errorId": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
}
```

- `detail` is the message the screens show; `code` is stable and can be tested by your scripts.
- `errors` lists the fields in error, one entry per field and per problem, for a `400`.
- `errorId` is new for each error and is repeated in the `X-Hangar-Error-Id` header. The server writes it to its log:
  give it to your administrator, who finds the cause by searching the log (Operations > Logs > Log files) for it. For a
  `500`, the cause is only in the log, never in the answer.

| Status | Means |
|---|---|
| 400 | The request could not be read, or a value is not valid. |
| 401 | Sign in first, or the credentials were refused. |
| 403 | Your account is not allowed to do this; or, with a session, the `X-XSRF-TOKEN` header is missing ("This page is out of date. Reload it and try again."). |
| 404 | Not found, or not visible to you. |
| 409 | The request conflicts with the current state (a name already taken, a task already running…). |
| 503 | Hangar is in read-only mode ("The server is in read-only mode; changes are refused for now."), or its setup is not finished. |

## Lists {#lists}

A list takes `page` (from 0), `size` (1 to 100, 20 by default), `sort` (`<field>,asc` or `<field>,desc`, among the
values each operation accepts) and `q` (a search text, whose scope each operation gives), and answers
`{ "items": [...], "page": {...} }`. A page after the last one is empty, not an error.

```sh
curl -u jdoe "https://hangar.example.org/api/v1/tasks?page=0&size=50&sort=name,asc"
```

## Caching {#caching}

No answer of the API is cached: every one carries `Cache-Control: no-store, no-cache, must-revalidate`. Do not put a
caching proxy in front of `/api/v1`.

## Dates {#dates}

Dates and times are in UTC, written like `2026-12-19T10:15:30Z`; dates alone like `2026-12-19`.

## Versions {#versions}

All operations are under `/api/v1`. The reference on the API screen is always the one of the version of Hangar you run.

## In a cluster {#cluster}

Any instance answers any request: a change made through one instance is seen by all within 5 seconds. A few operations
are about the instance that answers (metrics, thread dump, node identity); they name it in the `X-Hangar-Instance`
header. Operations about one instance among others take its identifier in the path (`/instances/{instanceId}/…`).
