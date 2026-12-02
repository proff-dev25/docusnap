# FastAPI Sample

> Auto-generated **multi-stack** project reference: UI pages/components, HTTP APIs (Express / Nest / Next / Laravel / FastAPI / Django), call graph, and Prisma models. Source links open in VS Code when supported.

## Project summary

| | |
| --- | --- |
| **Project** | `/Users/fullstackdev-aa/open-source/docusnap/fixtures/fastapi-sample` |
| **Generated** | Sat, 24 Oct 2026 14:17:27 GMT |
| **Backend API endpoints** | 5 |
| **Frontend pages / UI routes** | 0 |
| **UI components** | 0 |
| **Page→API edges** | 0 |
| **Source files scanned** | 1 |
| **HTTP methods** | `DELETE`, `GET`, `POST` |
| **Stacks detected** | `fastapi` |

## Contents

- [Backend API](#backend-api--endpoints)
  - [health](#health) — 1 endpoint
  - [items](#items) — 1 endpoint
  - [users](#users) — 3 endpoints

## Monorepo packages

| Package | API routes | UI pages | Path |
| --- | --- | --- | --- |
| `root` | 5 | 0 | `/Users/fullstackdev-aa/open-source/docusnap/fixtures/fastapi-sample` |



## Backend API — endpoints

HTTP handlers from Express, NestJS, Next.js, Laravel, FastAPI, and Django.

### Endpoint overview

| Method | Path | Description | Source |
| --- | --- | --- | --- |
| `DELETE` | `/api/items/:item_id` | Delete **items** at `/api/items/:item_id`. Path params: `item_id`. | `main.py:27` |
| `GET` | `/api/users` | List or read **users** data at `/api/users`. | `main.py:12` |
| `POST` | `/api/users` | Create or submit a **users** action at `/api/users`. Expects a JSON body unless otherwise noted. | `main.py:22` |
| `GET` | `/api/users/:user_id` | Fetch a single **users** resource (api / users). Path params: `user_id`. | `main.py:17` |
| `GET` | `/health` | List or read **health** data at `/health`. | `main.py:7` |

### Endpoints by group

## health

_1 endpoint in this group._

### `GET` `/health`

List or read **health** data at `/health`.

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/health` |
| Group | `health` |
| Stack | `fastapi` |
| Source | [`main.py:7`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/fastapi-sample/main.py:7) |
| Handler | `health` |

_No path parameters._

#### Example request

```bash
curl -i -X GET 'http://localhost:3000/health' \
  -H 'Accept: application/json'
```

```http
GET /health HTTP/1.1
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

## items

_1 endpoint in this group._

### `DELETE` `/api/items/:item_id`

Delete **items** at `/api/items/:item_id`. Path params: `item_id`.

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `DELETE` |
| Path | `/api/items/:item_id` |
| Group | `items` |
| Stack | `fastapi` |
| Source | [`main.py:27`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/fastapi-sample/main.py:27) |
| Handler | `delete_item` |

#### Path parameters

| Name | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `item_id` | path | `string` | yes | Path segment `item_id` |

#### Example request

```bash
curl -i -X DELETE 'http://localhost:3000/api/items/{item_id}' \
  -H 'Accept: application/json'
```

```http
DELETE /api/items/:item_id HTTP/1.1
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

_3 endpoints in this group._

### `GET` `/api/users`

List or read **users** data at `/api/users`.

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/api/users` |
| Group | `users` |
| Stack | `fastapi` |
| Source | [`main.py:12`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/fastapi-sample/main.py:12) |
| Handler | `list_users` |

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
| Stack | `fastapi` |
| Source | [`main.py:22`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/fastapi-sample/main.py:22) |
| Handler | `create_user` |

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

### `GET` `/api/users/:user_id`

Fetch a single **users** resource (api / users). Path params: `user_id`.

**Access:** Public or check source for auth / middleware.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/api/users/:user_id` |
| Group | `users` |
| Stack | `fastapi` |
| Source | [`main.py:17`](vscode://file/Users/fullstackdev-aa/open-source/docusnap/fixtures/fastapi-sample/main.py:17) |
| Handler | `get_user` |

#### Path parameters

| Name | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `user_id` | path | `string` | yes | Path segment `user_id` |

#### Example request

```bash
curl -i -X GET 'http://localhost:3000/api/users/{user_id}' \
  -H 'Accept: application/json'
```

```http
GET /api/users/:user_id HTTP/1.1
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

---

_Generated by DocuSnap — do not edit by hand. Run `docusnap generate` to refresh._
