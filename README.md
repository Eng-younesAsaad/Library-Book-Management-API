# 📚 Library Book Management API (JWT Auth + RBAC + Prisma ORM + PostgreSQL)

A production-structured RESTful API for managing library books, built with **Node.js**, **Express 5**, **TypeScript (ESM + Strict Mode)**, **Prisma ORM**, **PostgreSQL**, **Zod** schema validation, **JWT Access & Refresh Token Rotation**, **bcrypt** password hashing, and **Role-Based Access Control (`USER` & `ADMIN`)**.

---

## 🚀 Tech Stack

- **Runtime:** Node.js (Native ES Modules / `"type": "module"`)
- **Framework:** Express 5 (`express@^5.x`)
- **Language:** TypeScript (`strict: true`, `module: "NodeNext"`, `noUncheckedIndexedAccess: true`)
- **Database:** PostgreSQL 16+ (with `docker-compose.yml` included)
- **ORM:** Prisma ORM (`@prisma/client`, `prisma migrate`, `prisma/seed.ts`)
- **Authentication & Security:**
  - `bcryptjs` (10 salt rounds password hashing; `passwordHash` is never exposed in API responses)
  - `jsonwebtoken` (Short-lived Access Tokens + database-persisted, SHA-256 hashed, rotatable & revocable Refresh Tokens)
  - Role-Based Access Control (`Role.USER` and `Role.ADMIN`)
- **Validation:** Zod (Startup environment validation + request body & parameter validation)
- **Configuration:** `dotenv`

---

## 🏗️ Architecture & Folder Structure

The project follows a clean, layered **Routes → Middlewares (Auth/RBAC/Zod) → Controllers → Services → Prisma ORM (PostgreSQL)** architecture:

```text
Library-Book-Management-API/
├── prisma/
│   ├── migrations/
│   │   ├── 20261129143954_init/                  # Initial books table migration
│   │   └── 20261129144517_add_auth_and_roles/    # Role enum, users, and refresh_tokens migration
│   ├── schema.prisma                             # Prisma schema (Book, User, RefreshToken, Role)
│   └── seed.ts                                   # Idempotent seed for ADMIN, USER, and initial books
├── src/
│   ├── config/
│   │   └── env.ts                                # Validates PORT, DATABASE_URL, and JWT_* secrets via Zod
│   ├── lib/
│   │   └── prisma.ts                             # Singleton PrismaClient with graceful shutdown
│   ├── types/
│   │   └── express.d.ts                          # Strict Express.Request augmentation for req.user
│   ├── models/
│   │   └── book.model.ts                         # TypeScript interfaces for Book DTOs
│   ├── validators/
│   │   ├── auth.validator.ts                     # Zod schemas for register, login, refresh/logout
│   │   └── book.validator.ts                     # Zod schemas for POST body, PATCH body, and :id params
│   ├── services/
│   │   ├── auth.service.ts                       # bcrypt hashing, JWT signing, SHA-256 refresh rotation
│   │   └── book.service.ts                       # Async book CRUD backed by PostgreSQL via Prisma
│   ├── controllers/
│   │   ├── auth.controller.ts                    # HTTP handlers for /api/auth/*
│   │   └── book.controller.ts                    # HTTP handlers for /api/books/*
│   ├── routes/
│   │   ├── auth.routes.ts                        # Express Router for /api/auth
│   │   └── book.routes.ts                        # Protected Express Router for /api/books (RBAC matrix)
│   ├── middlewares/
│   │   ├── auth.middleware.ts                    # authenticate (JWT Bearer) & authorize (...allowedRoles)
│   │   ├── logger.middleware.ts                  # Request logging ([ISO-timestamp] METHOD URL)
│   │   ├── validate.middleware.ts                # Reusable Zod validation middleware
│   │   └── error.middleware.ts                   # Centralized error handler (400, 401, 403, 404, 409, 500)
│   ├── app.ts                                    # Express 5 application factory
│   └── index.ts                                  # Server entry point
├── docker-compose.yml                            # PostgreSQL 16 container configuration (library_db)
├── .env.example                                  # Template environment variables
├── postman_collection.json                       # Organized Auth & Books (Protected) Postman collection
├── package.json                                  # Dependencies and npm scripts
└── tsconfig.json                                 # Strict TypeScript ESM configuration
```

---

## 🔐 Security Architecture (JWT + Refresh Token Rotation + RBAC)

1. **Password Security (`bcryptjs`):**
   - Passwords must be at least 8 characters and are hashed with `bcrypt.hash(password, 10)` before saving to PostgreSQL (`users.passwordHash`).
   - Public registration (`POST /api/auth/register`) **always** assigns `role: Role.USER` to prevent privilege escalation.
   - `passwordHash` is stripped from all service outputs and never returned in any API response.
2. **Dual-Token JWT Strategy (`jsonwebtoken` + SHA-256 DB Persistence):**
   - **Access Token (`JWT_ACCESS_SECRET`, default `15m`):** Contains `{ sub: userId, email, role }`. Sent in `Authorization: Bearer <accessToken>`.
   - **Refresh Token (`JWT_REFRESH_SECRET`, default `7d`):** Contains `{ sub: userId, jti: UUID }`. Only its **SHA-256 hash** (`tokenHash`) is stored in the `refresh_tokens` table with `expiresAt` and `revoked` flags.
   - **Refresh Token Rotation (`POST /api/auth/refresh`):** Verifies the refresh token signature and checks the DB record (`!revoked && expiresAt > now`). Immediately revokes the used refresh token (`revoked: true`) and issues a fresh `accessToken` + newly stored `refreshToken`.
   - **Token Revocation (`POST /api/auth/logout`):** Marks the refresh token record as `revoked: true` in PostgreSQL so it can never be reused.
3. **Role-Based Access Control (`src/middlewares/auth.middleware.ts`):**
   - `authenticate`: Validates the `Authorization: Bearer <token>` header and attaches `req.user = { userId, email, role }` (`401 Unauthorized` if missing, invalid, or expired).
   - `authorize(...allowedRoles)`: Verifies `allowedRoles.includes(req.user.role)` (`403 Forbidden` if insufficient permissions).

---

## ⚙️ Setup, Database Migration & Seed Instructions

### 1. Install dependencies
```bash
npm install
```

### 2. Start PostgreSQL & configure `.env`
```bash
docker compose up -d
cp .env.example .env
```
Required `.env` variables (validated on startup by `src/config/env.ts`):
```env
PORT=3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/library_db?schema=public"
JWT_ACCESS_SECRET="replace_with_at_least_32_characters_long_access_secret_key"
JWT_REFRESH_SECRET="replace_with_at_least_32_characters_long_refresh_secret_key"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
```

### 3. Run Prisma Migrations, Generate Client & Seed Accounts
```bash
npx prisma migrate dev
npx prisma generate
npm run db:seed
```

### 🔑 Seeded Default Accounts (`npm run db:seed`)

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **`ADMIN`** | `admin@library.com` | `Admin123!` | Full CRUD access on `/api/books` (`GET`, `POST`, `PATCH`, `DELETE`) |
| **`USER`** | `user@library.com` | `User123!` | Read-only access on `/api/books` (`GET /api/books`, `GET /api/books/:id`) |

---

## 🔌 API Endpoint Reference & Permission Matrix

### Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Auth Required | Description | Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new `USER` account and return user + tokens | `201`, `400`, `409` |
| `POST` | `/api/auth/login` | Public | Authenticate email/password and issue access & refresh tokens | `200`, `400`, `401` |
| `POST` | `/api/auth/refresh` | Public (Refresh Token) | Verify & rotate refresh token; return new access & refresh tokens | `200`, `400`, `401` |
| `POST` | `/api/auth/logout` | Public (Refresh Token) | Revoke the provided refresh token in PostgreSQL | `200`, `400`, `401` |
| `GET` | `/api/auth/me` | Bearer Access Token | Return currently authenticated user's profile | `200`, `401`, `404` |

### Books Endpoints (`/api/books`) — Strict RBAC Matrix

| Endpoint | `ADMIN` | `USER` | Guest (No Token) |
| :--- | :--- | :--- | :--- |
| `GET /api/books` | ✅ Allowed (`200 OK`) | ✅ Allowed (`200 OK`) | ❌ `401 Unauthorized` |
| `GET /api/books/:id` | ✅ Allowed (`200 OK` / `404`) | ✅ Allowed (`200 OK` / `404`) | ❌ `401 Unauthorized` |
| `POST /api/books` | ✅ Allowed (`201 Created`) | 🚫 `403 Forbidden` | ❌ `401 Unauthorized` |
| `PATCH /api/books/:id` | ✅ Allowed (`200 OK`) | 🚫 `403 Forbidden` | ❌ `401 Unauthorized` |
| `DELETE /api/books/:id` | ✅ Allowed (`200 OK`) | 🚫 `403 Forbidden` | ❌ `401 Unauthorized` |

---

## ✅ Verification & End-to-End Security Test Summary

All authentication, token rotation, RBAC authorization, and persistence checks were verified against PostgreSQL:

| Test Suite | Verified Scenario | Result |
| :--- | :--- | :--- |
| **TypeCheck & Build** | `npm run typecheck` & `npm run build` under TypeScript strict mode | ✅ `0` errors |
| **Auth Lifecycle** | `POST /api/auth/register` (`201`, assigns `USER`), duplicate register (`409`), `POST /api/auth/login` (`200`), invalid password (`401`), `GET /api/auth/me` (`200`), `POST /api/auth/refresh` (`200` + old token revoked), `POST /api/auth/logout` (`200`), reuse revoked refresh token (`401`) | ✅ All passed |
| **Guest Protection (`401`)** | `GET /api/books`, `GET /api/books/1`, `POST /api/books`, `PATCH /api/books/1`, `DELETE /api/books/1` without Bearer token | ✅ All 5 returned `401 Unauthorized` |
| **`USER` Role Matrix** | Logged in as `user@library.com`: `GET /api/books` (`200`) and `GET /api/books/1` (`200`); `POST /api/books` (`403`), `PATCH /api/books/1` (`403`), `DELETE /api/books/1` (`403`) | ✅ Read allowed (`200`), writes blocked (`403 Forbidden`) |
| **`ADMIN` Role Matrix** | Logged in as `admin@library.com`: `GET /api/books` (`200`), `GET /api/books/1` (`200`), `POST /api/books` (`201`), `PATCH /api/books/:id` (`200`), `DELETE /api/books/:id` (`200`) | ✅ Full CRUD succeeded & persisted in PostgreSQL |

---

## 🧪 Testing with Postman (`postman_collection.json`)

1. Import **`postman_collection.json`** into Postman.
2. Open the **`Auth`** folder:
   - Run **`2. POST Login as Seeded USER`** or **`3. POST Login as Seeded ADMIN`**.
   - The built-in Postman test script automatically saves `accessToken` and `refreshToken` into the `{{accessToken}}` and `{{refreshToken}}` collection variables.
3. Open the **`Books (Protected)`** folder:
   - All requests automatically attach `Authorization: Bearer {{accessToken}}`.
   - Test positive CRUD operations as `ADMIN`, read-only access and `403 Forbidden` write blocks as `USER`, and `401 Unauthorized` without a token.

---

## 🤖 AI Usage & Verification Documentation

1. **Prisma Auth Schema (`User`, `RefreshToken`, `Role`) & Seed Script:**
   - **AI Assistance:** Used the Antigravity IDE agent to extend `prisma/schema.prisma` with the `Role` enum (`USER`, `ADMIN`), `User` model, and `RefreshToken` model (`onDelete: Cascade`), and updated `prisma/seed.ts` to idempotently upsert `admin@library.com` (`ADMIN`) and `user@library.com` (`USER`) with bcrypt-hashed passwords.
   - **Developer Verification:** Reviewed the generated SQL migration (`add_auth_and_roles`) to confirm `UNIQUE` constraints on `users.email` and `refresh_tokens.tokenHash` and foreign key cascade rules.

2. **JWT Access/Refresh Token Rotation & RBAC Middlewares:**
   - **AI Assistance:** Assisted in implementing `AuthService` (`src/services/auth.service.ts`) with `bcryptjs` password hashing, JWT signing, SHA-256 hashed refresh token persistence/rotation/revocation, strict Express `req.user` typing (`src/types/express.d.ts`), and the `authenticate` / `authorize` middlewares (`src/middlewares/auth.middleware.ts`).
   - **Developer Verification:** Verified that public registration hardcodes `Role.USER`, `passwordHash` is never returned in any endpoint, and reused/logged-out refresh tokens are rejected with `401 Unauthorized`.

3. **RBAC Route Protection & End-to-End Verification:**
   - **AI Assistance:** Applied `authenticate` and `authorize` to `src/routes/book.routes.ts` and updated `postman_collection.json` with automatic token-capture scripts.
   - **Developer Verification:** Ran `npm run typecheck`, `npm run build`, and an automated test suite verifying every cell of the `ADMIN` / `USER` / `Guest` permission matrix across all 5 `/api/books` endpoints and all 5 `/api/auth` endpoints.
