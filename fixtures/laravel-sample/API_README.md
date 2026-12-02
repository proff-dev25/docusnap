# Laravel Sample API

> Auto-generated **multi-stack** project reference: UI pages/components, HTTP APIs (Express / Nest / Next / Laravel / FastAPI / Django), call graph, and Prisma models. Source links open in VS Code when supported.

## Project summary

| | |
| --- | --- |
| **Project** | `/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample` |
| **Generated** | Sat, 24 Oct 2026 14:17:27 GMT |
| **Backend API endpoints** | 12 |
| **Frontend pages / UI routes** | 0 |
| **UI components** | 0 |
| **Page→API edges** | 0 |
| **Source files scanned** | 1 |
| **HTTP methods** | `DELETE`, `GET`, `PATCH`, `POST`, `PUT` |
| **Stacks detected** | `laravel` |

## Contents

- [Backend API](#backend-api--endpoints)
  - [health](#health) — 1 endpoint
  - [orders](#orders) — 6 endpoints
  - [users](#users) — 5 endpoints

## Monorepo packages

| Package | API routes | UI pages | Path |
| --- | --- | --- | --- |
| `root` | 12 | 0 | `/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample` |



## Backend API — endpoints

HTTP handlers from Express, NestJS, Next.js, Laravel, FastAPI, and Django.

### Endpoint overview

| Method | Path | Description | Source |
| --- | --- | --- | --- |
| `GET` | `/api/health` | List or read **health** data at `/api/health`. | `routes/api.php:8` |
| `GET` | `/api/orders` | Laravel resource `orders` | `routes/api.php:18` |
| `POST` | `/api/orders` | Laravel resource `orders` | `routes/api.php:18` |
| `DELETE` | `/api/orders/:id` | Laravel resource `orders` | `routes/api.php:18` |
| `GET` | `/api/orders/:id` | Laravel resource `orders` | `routes/api.php:18` |
| `PATCH` | `/api/orders/:id` | Laravel resource `orders` | `routes/api.php:18` |
| `PUT` | `/api/orders/:id` | Laravel resource `orders` | `routes/api.php:18` |
| `GET` | `/api/users` | List or read **users** data at `/api/users`. | `routes/api.php:11` |
| `POST` | `/api/users` | Create or submit a **users** action at `/api/users`. Expects a JSON body unless otherwise noted. | `routes/api.php:13` |
| `DELETE` | `/api/users/:id` | Delete **users** at `/api/users/:id`. Path params: `id`. | `routes/api.php:15` |
| `GET` | `/api/users/:id` | Fetch a single **users** resource (api / users). Path params: `id`. | `routes/api.php:12` |
| `PUT` | `/api/users/:id` | Replace **users** at `/api/users/:id`. Path params: `id`. | `routes/api.php:14` |

### Endpoints by group

## health

_1 endpoint in this group._

### `GET` `/api/health`

List or read **health** data at `/api/health`.

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/api/health` |
| Group | `health` |
| Stack | `laravel` |
| Source | [`routes/api.php:8`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample/routes/api.php:8) |
| Handler | `UserController::class, health` |

_No path parameters._

#### Example request

```bash
curl -i -X GET 'http://localhost:3000/api/health' \
  -H 'Accept: application/json'
```

```http
GET /api/health HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### Responses

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success (see handler for payload shape) |
| `400` | Validation / bad request |
| `401` / `403` | Auth required or forbidden |
| `404` | Resource not found |
| `500` | Server error |

## orders

_6 endpoints in this group._

### `GET` `/api/orders`

Laravel resource `orders`

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/api/orders` |
| Group | `orders` |
| Stack | `laravel` |
| Source | [`routes/api.php:18`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample/routes/api.php:18) |

_No path parameters._

#### Example request

```bash
curl -i -X GET 'http://localhost:3000/api/orders' \
  -H 'Accept: application/json'
```

```http
GET /api/orders HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### Responses

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success (see handler for payload shape) |
| `400` | Validation / bad request |
| `401` / `403` | Auth required or forbidden |
| `404` | Resource not found |
| `500` | Server error |

### `POST` `/api/orders`

Laravel resource `orders`

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `POST` |
| Path | `/api/orders` |
| Group | `orders` |
| Stack | `laravel` |
| Source | [`routes/api.php:18`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample/routes/api.php:18) |

_No path parameters._

#### Request body

Content-Type: `application/json` — no Zod/Joi object detected near the handler.

```json
{ "field": "value" }
```

#### Example request

```bash
curl -i -X POST 'http://localhost:3000/api/orders' \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"example":true}'
```

```http
POST /api/orders HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{ "field": "value" }
```

#### Responses

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success (see handler for payload shape) |
| `400` | Validation / bad request |
| `401` / `403` | Auth required or forbidden |
| `404` | Resource not found |
| `500` | Server error |

### `DELETE` `/api/orders/:id`

Laravel resource `orders`

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `DELETE` |
| Path | `/api/orders/:id` |
| Group | `orders` |
| Stack | `laravel` |
| Source | [`routes/api.php:18`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample/routes/api.php:18) |

#### Path parameters

| Name | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `id` | path | `string` | yes | Path segment `id` |

#### Example request

```bash
curl -i -X DELETE 'http://localhost:3000/api/orders/{id}' \
  -H 'Accept: application/json'
```

```http
DELETE /api/orders/:id HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### Responses

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success (see handler for payload shape) |
| `400` | Validation / bad request |
| `401` / `403` | Auth required or forbidden |
| `404` | Resource not found |
| `500` | Server error |

### `GET` `/api/orders/:id`

Laravel resource `orders`

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/api/orders/:id` |
| Group | `orders` |
| Stack | `laravel` |
| Source | [`routes/api.php:18`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample/routes/api.php:18) |

#### Path parameters

| Name | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `id` | path | `string` | yes | Path segment `id` |

#### Example request

```bash
curl -i -X GET 'http://localhost:3000/api/orders/{id}' \
  -H 'Accept: application/json'
```

```http
GET /api/orders/:id HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### Responses

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success (see handler for payload shape) |
| `400` | Validation / bad request |
| `401` / `403` | Auth required or forbidden |
| `404` | Resource not found |
| `500` | Server error |

### `PATCH` `/api/orders/:id`

Laravel resource `orders`

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `PATCH` |
| Path | `/api/orders/:id` |
| Group | `orders` |
| Stack | `laravel` |
| Source | [`routes/api.php:18`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample/routes/api.php:18) |

#### Path parameters

| Name | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `id` | path | `string` | yes | Path segment `id` |

#### Request body

Content-Type: `application/json` — no Zod/Joi object detected near the handler.

```json
{ "field": "value" }
```

#### Example request

```bash
curl -i -X PATCH 'http://localhost:3000/api/orders/{id}' \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"example":true}'
```

```http
PATCH /api/orders/:id HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{ "field": "value" }
```

#### Responses

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success (see handler for payload shape) |
| `400` | Validation / bad request |
| `401` / `403` | Auth required or forbidden |
| `404` | Resource not found |
| `500` | Server error |

### `PUT` `/api/orders/:id`

Laravel resource `orders`

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `PUT` |
| Path | `/api/orders/:id` |
| Group | `orders` |
| Stack | `laravel` |
| Source | [`routes/api.php:18`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample/routes/api.php:18) |

#### Path parameters

| Name | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `id` | path | `string` | yes | Path segment `id` |

#### Request body

Content-Type: `application/json` — no Zod/Joi object detected near the handler.

```json
{ "field": "value" }
```

#### Example request

```bash
curl -i -X PUT 'http://localhost:3000/api/orders/{id}' \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"example":true}'
```

```http
PUT /api/orders/:id HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{ "field": "value" }
```

#### Responses

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success (see handler for payload shape) |
| `400` | Validation / bad request |
| `401` / `403` | Auth required or forbidden |
| `404` | Resource not found |
| `500` | Server error |

## users

_5 endpoints in this group._

### `GET` `/api/users`

List or read **users** data at `/api/users`.

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/api/users` |
| Group | `users` |
| Stack | `laravel` |
| Source | [`routes/api.php:11`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample/routes/api.php:11) |
| Handler | `UserController::class, index` |

_No path parameters._

#### Example request

```bash
curl -i -X GET 'http://localhost:3000/api/users' \
  -H 'Accept: application/json'
```

```http
GET /api/users HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### Responses

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success (see handler for payload shape) |
| `400` | Validation / bad request |
| `401` / `403` | Auth required or forbidden |
| `404` | Resource not found |
| `500` | Server error |

### `POST` `/api/users`

Create or submit a **users** action at `/api/users`. Expects a JSON body unless otherwise noted.

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `POST` |
| Path | `/api/users` |
| Group | `users` |
| Stack | `laravel` |
| Source | [`routes/api.php:13`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample/routes/api.php:13) |
| Handler | `UserController::class, store` |

_No path parameters._

#### Request body

Content-Type: `application/json` — no Zod/Joi object detected near the handler.

```json
{ "field": "value" }
```

#### Example request

```bash
curl -i -X POST 'http://localhost:3000/api/users' \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"example":true}'
```

```http
POST /api/users HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{ "field": "value" }
```

#### Responses

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success (see handler for payload shape) |
| `400` | Validation / bad request |
| `401` / `403` | Auth required or forbidden |
| `404` | Resource not found |
| `500` | Server error |

### `DELETE` `/api/users/:id`

Delete **users** at `/api/users/:id`. Path params: `id`.

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `DELETE` |
| Path | `/api/users/:id` |
| Group | `users` |
| Stack | `laravel` |
| Source | [`routes/api.php:15`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample/routes/api.php:15) |
| Handler | `UserController::class, destroy` |

#### Path parameters

| Name | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `id` | path | `string` | yes | Path segment `id` |

#### Example request

```bash
curl -i -X DELETE 'http://localhost:3000/api/users/{id}' \
  -H 'Accept: application/json'
```

```http
DELETE /api/users/:id HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### Responses

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success (see handler for payload shape) |
| `400` | Validation / bad request |
| `401` / `403` | Auth required or forbidden |
| `404` | Resource not found |
| `500` | Server error |

### `GET` `/api/users/:id`

Fetch a single **users** resource (api / users). Path params: `id`.

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/api/users/:id` |
| Group | `users` |
| Stack | `laravel` |
| Source | [`routes/api.php:12`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample/routes/api.php:12) |
| Handler | `UserController::class, show` |

#### Path parameters

| Name | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `id` | path | `string` | yes | Path segment `id` |

#### Example request

```bash
curl -i -X GET 'http://localhost:3000/api/users/{id}' \
  -H 'Accept: application/json'
```

```http
GET /api/users/:id HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### Responses

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success (see handler for payload shape) |
| `400` | Validation / bad request |
| `401` / `403` | Auth required or forbidden |
| `404` | Resource not found |
| `500` | Server error |

### `PUT` `/api/users/:id`

Replace **users** at `/api/users/:id`. Path params: `id`.

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `PUT` |
| Path | `/api/users/:id` |
| Group | `users` |
| Stack | `laravel` |
| Source | [`routes/api.php:14`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/laravel-sample/routes/api.php:14) |
| Handler | `UserController::class, update` |

#### Path parameters

| Name | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `id` | path | `string` | yes | Path segment `id` |

#### Request body

Content-Type: `application/json` — no Zod/Joi object detected near the handler.

```json
{ "field": "value" }
```

#### Example request

```bash
curl -i -X PUT 'http://localhost:3000/api/users/{id}' \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"example":true}'
```

```http
PUT /api/users/:id HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{ "field": "value" }
```

#### Responses

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success (see handler for payload shape) |
| `400` | Validation / bad request |
| `401` / `403` | Auth required or forbidden |
| `404` | Resource not found |
| `500` | Server error |

---

_Generated by DocuSnap — do not edit by hand. Run `docusnap generate` to refresh._
