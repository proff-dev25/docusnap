# Express Sample API

> Auto-generated **multi-stack** project reference: UI pages/components, HTTP APIs (Express / Nest / Next / Laravel / FastAPI / Django), call graph, and Prisma models. Source links open in VS Code when supported.

## Project summary

| | |
| --- | --- |
| **Project** | `/Users/fullstackdev-ia/Anik Paul/temp/untitled folder/docusnap/fixtures/express-sample` |
| **Generated** | Wed, 02 Dec 2026 13:03:33 GMT |
| **Backend API endpoints** | 9 |
| **Frontend pages / UI routes** | 0 |
| **UI components** | 0 |
| **Page→API edges** | 0 |
| **Source files scanned** | 3 |
| **HTTP methods** | `DELETE`, `GET`, `PATCH`, `POST` |
| **Stacks detected** | `express` |
| **Base URL** | `http://localhost:3000` |
| **Prisma models** | 2 |

## Contents

- [Backend API](#backend-api--endpoints)
  - [health](#health) — 1 endpoint
  - [orders](#orders) — 3 endpoints
  - [users](#users) — 5 endpoints
- [Data models (Prisma)](#data-models-prisma)

## Monorepo packages

| Package | API routes | UI pages | Path |
| --- | --- | --- | --- |
| `express-sample` | 9 | 0 | `/Users/fullstackdev-ia/Anik Paul/temp/untitled folder/docusnap/fixtures/express-sample` |



## Backend API — endpoints

HTTP handlers from Express, NestJS, Next.js, Laravel, FastAPI, and Django.

### Endpoint overview

| Method | Path | Description | Source |
| --- | --- | --- | --- |
| `GET` | `http://localhost:3000/api/orders` | List orders for the authenticated account | `src/routes/orders.ts:6` |
| `POST` | `http://localhost:3000/api/orders` | Create order | `src/routes/orders.ts:16` |
| `GET` | `http://localhost:3000/api/orders/:orderId` | Get order by id | `src/routes/orders.ts:11` |
| `GET` | `http://localhost:3000/api/users` | List users | `src/routes/users.ts:9` |
| `POST` | `http://localhost:3000/api/users` | Create a user | `src/routes/users.ts:15` |
| `DELETE` | `http://localhost:3000/api/users/:id` | Delete a user | `src/routes/users.ts:21` |
| `GET` | `http://localhost:3000/api/users/:id` | Fetch a single user by id | `src/routes/users.ts:12` |
| `PATCH` | `http://localhost:3000/api/users/:id` | Update a user | `src/routes/users.ts:18` |
| `GET` | `http://localhost:3000/health` | Health check for uptime monitors | `src/app.ts:10` |

### Endpoints by group

## health

_1 endpoint in this group._

### `GET` `http://localhost:3000/health`

Health check for uptime monitors

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `http://localhost:3000/health` |
| Group | `health` |
| Stack | `express` |
| Source | [`src/app.ts:10`](vscode://file/Users/fullstackdev-ia/Anik Paul/temp/untitled folder/docusnap/fixtures/express-sample/src/app.ts:10) |
| Handler | `(anonymous)` |

_No path parameters._

#### Example request

```bash
curl -i -X GET 'http://localhost:3000/health' \
  -H 'Accept: application/json'
```

```http
GET http://localhost:3000/health HTTP/1.1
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

_3 endpoints in this group._

### `GET` `http://localhost:3000/api/orders`

List orders for the authenticated account

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `http://localhost:3000/api/orders` |
| Group | `orders` |
| Stack | `express` |
| Source | [`src/routes/orders.ts:6`](vscode://file/Users/fullstackdev-ia/Anik Paul/temp/untitled folder/docusnap/fixtures/express-sample/src/routes/orders.ts:6) |
| Handler | `(anonymous)` |

_No path parameters._

#### Example request

```bash
curl -i -X GET 'http://localhost:3000/api/orders' \
  -H 'Accept: application/json'
```

```http
GET http://localhost:3000/api/orders HTTP/1.1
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

### `POST` `http://localhost:3000/api/orders`

Create order

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `POST` |
| Path | `http://localhost:3000/api/orders` |
| Group | `orders` |
| Stack | `express` |
| Source | [`src/routes/orders.ts:16`](vscode://file/Users/fullstackdev-ia/Anik Paul/temp/untitled folder/docusnap/fixtures/express-sample/src/routes/orders.ts:16) |
| Handler | `(anonymous)` |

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
POST http://localhost:3000/api/orders HTTP/1.1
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

### `GET` `http://localhost:3000/api/orders/:orderId`

Get order by id

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `http://localhost:3000/api/orders/:orderId` |
| Group | `orders` |
| Stack | `express` |
| Source | [`src/routes/orders.ts:11`](vscode://file/Users/fullstackdev-ia/Anik Paul/temp/untitled folder/docusnap/fixtures/express-sample/src/routes/orders.ts:11) |
| Handler | `(anonymous)` |

#### Path parameters

| Name | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `orderId` | path | `string` | yes | Path segment `orderId` |

#### Example request

```bash
curl -i -X GET 'http://localhost:3000/api/orders/{orderId}' \
  -H 'Accept: application/json'
```

```http
GET http://localhost:3000/api/orders/:orderId HTTP/1.1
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

## users

_5 endpoints in this group._

### `GET` `http://localhost:3000/api/users`

List users

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `http://localhost:3000/api/users` |
| Group | `users` |
| Stack | `express` |
| Source | [`src/routes/users.ts:9`](vscode://file/Users/fullstackdev-ia/Anik Paul/temp/untitled folder/docusnap/fixtures/express-sample/src/routes/users.ts:9) |
| Handler | `listUsers` |

_No path parameters._

#### Example request

```bash
curl -i -X GET 'http://localhost:3000/api/users' \
  -H 'Accept: application/json'
```

```http
GET http://localhost:3000/api/users HTTP/1.1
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

### `POST` `http://localhost:3000/api/users`

Create a user

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `POST` |
| Path | `http://localhost:3000/api/users` |
| Group | `users` |
| Stack | `express` |
| Source | [`src/routes/users.ts:15`](vscode://file/Users/fullstackdev-ia/Anik Paul/temp/untitled folder/docusnap/fixtures/express-sample/src/routes/users.ts:15) |
| Handler | `createUser` |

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
POST http://localhost:3000/api/users HTTP/1.1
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

### `DELETE` `http://localhost:3000/api/users/:id`

Delete a user

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `DELETE` |
| Path | `http://localhost:3000/api/users/:id` |
| Group | `users` |
| Stack | `express` |
| Source | [`src/routes/users.ts:21`](vscode://file/Users/fullstackdev-ia/Anik Paul/temp/untitled folder/docusnap/fixtures/express-sample/src/routes/users.ts:21) |
| Handler | `deleteUser` |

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
DELETE http://localhost:3000/api/users/:id HTTP/1.1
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

### `GET` `http://localhost:3000/api/users/:id`

Fetch a single user by id

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `http://localhost:3000/api/users/:id` |
| Group | `users` |
| Stack | `express` |
| Source | [`src/routes/users.ts:12`](vscode://file/Users/fullstackdev-ia/Anik Paul/temp/untitled folder/docusnap/fixtures/express-sample/src/routes/users.ts:12) |
| Handler | `getUser` |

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
GET http://localhost:3000/api/users/:id HTTP/1.1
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

### `PATCH` `http://localhost:3000/api/users/:id`

Update a user

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `PATCH` |
| Path | `http://localhost:3000/api/users/:id` |
| Group | `users` |
| Stack | `express` |
| Source | [`src/routes/users.ts:18`](vscode://file/Users/fullstackdev-ia/Anik Paul/temp/untitled folder/docusnap/fixtures/express-sample/src/routes/users.ts:18) |
| Handler | `updateUser` |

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
curl -i -X PATCH 'http://localhost:3000/api/users/{id}' \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"example":true}'
```

```http
PATCH http://localhost:3000/api/users/:id HTTP/1.1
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

## Data models (Prisma)

Prisma models discovered in the project schema (**2**).

### `User`

Source: `prisma/schema.prisma`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | — |
| `email` | `String` | — |
| `name` | `String` | optional |
| `orders` | `Order[]` | — |
| `createdAt` | `DateTime` | — |

### `Order`

Source: `prisma/schema.prisma`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | — |
| `total` | `Decimal` | — |
| `userId` | `String` | — |
| `user` | `User` | — |
| `createdAt` | `DateTime` | — |

---

_Generated by DocuSnap — do not edit by hand. Run `docusnap generate` to refresh._
