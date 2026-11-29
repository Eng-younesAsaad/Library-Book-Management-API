# 📚 Library Book Management API (Prisma ORM + PostgreSQL)

A production-structured RESTful API for managing library books, built with **Node.js**, **Express 5**, **TypeScript (ESM + Strict Mode)**, **Prisma ORM**, **PostgreSQL**, and **Zod** schema validation.

---

## 🚀 Tech Stack

- **Runtime:** Node.js (Native ES Modules / `"type": "module"`)
- **Framework:** Express 5 (`express@^5.x`)
- **Language:** TypeScript (`strict: true`, `module: "NodeNext"`, `noUncheckedIndexedAccess: true`)
- **Database:** PostgreSQL 16+ (with `docker-compose.yml` included)
- **ORM:** Prisma ORM (`@prisma/client`, `prisma migrate`, `prisma/seed.ts`)
- **Validation:** Zod (Startup `PORT` & `DATABASE_URL` validation + request body & parameter validation)
- **Configuration:** `dotenv`
- **Dev Runner:** `tsx` (Fast TypeScript execution with watch mode)

---

## 🏗️ Architecture & Folder Structure

The project follows a clean, layered **Routes → Controllers → Services → Prisma ORM (PostgreSQL)** architecture to enforce strict separation of concerns while preserving a consistent REST API contract:

```text
Library-Book-Management-API/
├── prisma/
│   ├── migrations/
│   │   └── 20261129143954_init/
│   │       └── migration.sql       # Initial PostgreSQL table creation migration (books table)
│   ├── schema.prisma               # Prisma schema defining PostgreSQL datasource & Book model
│   └── seed.ts                     # Idempotent database seeding script (4 initial books)
├── src/
│   ├── config/
│   │   └── env.ts                  # Loads dotenv and validates PORT & DATABASE_URL via Zod on startup
│   ├── lib/
│   │   └── prisma.ts               # Singleton PrismaClient instance with graceful SIGINT/SIGTERM shutdown
│   ├── models/
│   │   └── book.model.ts           # TypeScript interfaces for Book, CreateBookInput, UpdateBookInput
│   ├── validators/
│   │   └── book.validator.ts       # Zod schemas for POST body, PATCH partial body, and :id params
│   ├── services/
│   │   └── book.service.ts         # Async CRUD operations backed by PostgreSQL via Prisma ORM
│   ├── controllers/
│   │   └── book.controller.ts      # Async HTTP request/response handlers delegating to BookService
│   ├── routes/
│   │   └── book.routes.ts          # Express Router mounting the 5 CRUD endpoints under /api/books
│   ├── middlewares/
│   │   ├── logger.middleware.ts    # Request logging middleware ([ISO-timestamp] METHOD URL)
│   │   ├── validate.middleware.ts  # Reusable Zod validation middleware for req.body & req.params
│   │   └── error.middleware.ts     # Custom AppError, Prisma error mapping (P2025/P2002), 404 & 500 handler
│   ├── app.ts                      # Express 5 application factory and middleware pipeline
│   └── index.ts                    # Application entry point
├── docker-compose.yml              # PostgreSQL 16 container configuration (library_db)
├── .env.example                    # Example environment variables (PORT & DATABASE_URL)
├── .gitignore                      # Ignores node_modules/, dist/, .env, logs
├── package.json                    # Dependencies and npm scripts (including Prisma & seed scripts)
├── postman_collection.json         # Ready-to-import Postman collection (CRUD + 400/404 test cases)
├── tsconfig.json                   # Strict TypeScript ESM configuration
└── README.md                       # Project documentation
```

### Layered Responsibility Breakdown
1. **Routes (`src/routes/book.routes.ts`)**: Define URL paths, HTTP verbs, and attach Zod validation middlewares before forwarding requests to the controller.
2. **Controllers (`src/controllers/book.controller.ts`)**: `await` async service calls, format HTTP status codes (`200`, `201`), and throw `AppError(404)` when a requested book ID does not exist.
3. **Services (`src/services/book.service.ts`)**: Encapsulate all database queries (`prisma.book.findMany`, `findUnique`, `create`, `update`, `delete`) completely decoupled from Express `req`/`res` objects.
4. **Prisma Singleton (`src/lib/prisma.ts`)**: Manages a single shared `PrismaClient` connection pool and disconnects cleanly on `SIGINT` / `SIGTERM`.

---

## ⚙️ Setup, Database Migration & Run Instructions

### 1. Clone the repository & install dependencies
```bash
git clone https://github.com/Eng-younesAsaad/Library-Book-Management-API.git
cd Library-Book-Management-API
npm install
```

### 2. Start PostgreSQL
You can use either **Docker Compose** (included in `docker-compose.yml`) or a local **PostgreSQL** instance:
```bash
# Option A: Start PostgreSQL 16 via Docker Compose
docker compose up -d
```

### 3. Configure environment variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Example `.env` content:
```env
PORT=3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/library_db?schema=public"
```
> **Startup Validation:** `src/config/env.ts` validates both `PORT` (`1`–`65535`) and `DATABASE_URL` (`postgresql://...` or `postgres://...`) using Zod before the server starts. If either variable is missing or invalid, the process logs a clear error message and exits immediately with code `1`.

### 4. Run Prisma Migrations, Generate Client & Seed Data
```bash
# Apply migrations and create the PostgreSQL "books" table
npx prisma migrate dev --name init

# Generate the TypeScript Prisma Client
npx prisma generate

# Seed the database with initial sample books (idempotent)
npm run db:seed
```

### 5. Available `npm` Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the development server with hot-reload using `tsx watch` |
| `npm run typecheck` | Runs strict TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Compiles TypeScript from `src/` to JavaScript in `dist/` |
| `npm start` | Runs the compiled production build (`node dist/index.js`) |
| `npm run prisma:generate` | Generates the Prisma Client (`prisma generate`) |
| `npm run prisma:migrate` | Creates and applies database migrations (`prisma migrate dev`) |
| `npm run prisma:studio` | Opens Prisma Studio GUI to inspect PostgreSQL data |
| `npm run db:seed` | Seeds initial books into PostgreSQL (`tsx prisma/seed.ts`) |

---

## 🗄️ Prisma Schema & Data Model (`Book`)

### Prisma Model (`prisma/schema.prisma`)
```prisma
model Book {
  id        Int     @id @default(autoincrement())
  title     String
  author    String
  genre     String
  available Boolean @default(true)

  @@map("books")
}
```

### TypeScript Interface (`src/models/book.model.ts`)
```typescript
export interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  available: boolean;
}
```

---

## 🔌 REST API Endpoints (Preserved Contract)

Base URL: `http://localhost:3000`

| # | Method | Endpoint | Description | Success Status | Error Statuses |
| :- | :--- | :--- | :--- | :--- | :--- |
| 0 | `GET` | `/health` | Server health check | `200 OK` | — |
| 1 | `GET` | `/api/books` | Retrieve all books from PostgreSQL (`ORDER BY id ASC`) | `200 OK` | `500` |
| 2 | `GET` | `/api/books/:id` | Retrieve a single book by ID from PostgreSQL | `200 OK` | `400`, `404` |
| 3 | `POST` | `/api/books` | Create and persist a new book in PostgreSQL | `201 Created` | `400` |
| 4 | `PATCH` | `/api/books/:id` | Partially update an existing book in PostgreSQL | `200 OK` | `400`, `404` |
| 5 | `DELETE` | `/api/books/:id` | Delete a book by ID from PostgreSQL | `200 OK` | `400`, `404` |

---

### 1. `GET /api/books` — List All Books
**Response (`200 OK`):**
```json
{
  "success": true,
  "count": 4,
  "data": [
    {
      "id": 1,
      "title": "Clean Code",
      "author": "Robert C. Martin",
      "genre": "Software Engineering",
      "available": true
    },
    {
      "id": 2,
      "title": "The Pragmatic Programmer",
      "author": "Andrew Hunt & David Thomas",
      "genre": "Software Engineering",
      "available": true
    }
  ]
}
```

### 2. `GET /api/books/:id` — Get a Single Book
**Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Clean Code",
    "author": "Robert C. Martin",
    "genre": "Software Engineering",
    "available": true
  }
}
```

### 3. `POST /api/books` — Add a New Book
**Request Body:**
```json
{
  "title": "Domain-Driven Design",
  "author": "Eric Evans",
  "genre": "Software Architecture",
  "available": true
}
```
*(Note: `available` is optional and defaults to `true` if omitted).*

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Book created successfully",
  "data": {
    "id": 5,
    "title": "Domain-Driven Design",
    "author": "Eric Evans",
    "genre": "Software Architecture",
    "available": true
  }
}
```

### 4. `PATCH /api/books/:id` — Update a Book's Details or Availability
**Request Body (Partial Update):**
```json
{
  "available": false
}
```
**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Book updated successfully",
  "data": {
    "id": 5,
    "title": "Domain-Driven Design",
    "author": "Eric Evans",
    "genre": "Software Architecture",
    "available": false
  }
}
```

### 5. `DELETE /api/books/:id` — Delete a Book
**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Book with ID 5 deleted successfully",
  "data": {
    "id": 5,
    "title": "Domain-Driven Design",
    "author": "Eric Evans",
    "genre": "Software Architecture",
    "available": false
  }
}
```

---

## ⚠️ Error Handling & Status Codes

All validation, routing, Prisma database, and runtime errors flow into the centralized error handler (`src/middlewares/error.middleware.ts`):

- **`400 Bad Request` (`ZodError` / `SyntaxError`)**: Returns structured field-level validation issues or invalid JSON errors.
- **`404 Not Found` (`AppError(404)` / Prisma `P2025`)**: Returned when a book ID or route does not exist.
- **`409 Conflict` (Prisma `P2002`)**: Returned on unique constraint violations.
- **`500 Internal Server Error`**: Fallback for unexpected runtime exceptions.

---

## ✅ Verification & Data Persistence Test Summary

All requirements were verified end-to-end against a running PostgreSQL instance:

| Check | Command / Action | Result |
| :--- | :--- | :--- |
| **Strict TypeCheck** | `npm run typecheck` (`tsc --noEmit`) | ✅ Passed (`0` errors) |
| **Production Build** | `npm run build` (`tsc`) | ✅ Passed (`dist/` generated cleanly) |
| **Database Migration** | `npx prisma migrate dev --name init` | ✅ Applied migration `20261129143954_init` |
| **Database Seed** | `npm run db:seed` | ✅ Seeded 4 initial books idempotently |
| **CRUD & Error Verification** | `GET /api/books`, `GET /api/books/:id`, `POST /api/books`, `PATCH /api/books/:id`, `DELETE /api/books/:id`, invalid `POST`/`PATCH` (`400`), missing ID (`404`) | ✅ All returned exact status codes (`200`, `201`, `400`, `404`) and JSON payloads |
| **Cross-Restart Data Persistence** | 1. Created `"Database Internals"` via `POST /api/books` (`201 Created`, `id: 6`) on Server Instance #1.<br>2. Terminated Server Instance #1 completely.<br>3. Started new Server Instance #2.<br>4. Queried `GET /api/books/6` and `GET /api/books`. | ✅ Book `id: 6` (`"Database Internals"` by Alex Petrov) was returned with `200 OK` after full server stop and restart |

---

## 🧪 Testing with Postman

A complete Postman collection is included in the repository root: **`postman_collection.json`**.

1. Open **Postman** and click **Import** → select `postman_collection.json`.
2. Ensure PostgreSQL is running and start the API server (`npm run dev`).
3. Run all requests in the **"Library Book Management API"** collection (`0. Health Check` through `8. [Error 404] GET Non-Existent Book ID`).

---

## 🤖 AI Usage & Verification Documentation

In compliance with the assignment requirements for using AI tools effectively while understanding and verifying every layer:

1. **Prisma Schema Definition & Migration Generation:**
   - **AI Assistance:** Used the Antigravity IDE agent to design `prisma/schema.prisma` with the `Book` model (`id`, `title`, `author`, `genre`, `available`) mapped to the PostgreSQL `books` table (`@@map("books")`), create `docker-compose.yml`, and write the idempotent `prisma/seed.ts` script.
   - **Developer Verification:** Inspected the generated SQL in `prisma/migrations/20261129143954_init/migration.sql` to confirm column types (`SERIAL PRIMARY KEY`, `TEXT NOT NULL`, `BOOLEAN NOT NULL DEFAULT true`) and verified that `npx prisma generate` and `npm run db:seed` executed cleanly.

2. **Refactoring Service & Controller Layers from In-Memory to Prisma ORM:**
   - **AI Assistance:** Assisted in creating the singleton Prisma client (`src/lib/prisma.ts`) with `SIGINT`/`SIGTERM` cleanup hooks and refactoring `BookService` (`src/services/book.service.ts`) from an in-memory array to asynchronous Prisma queries (`findMany`, `findUnique`, `create`, `update`, `delete`) and updating `BookController` (`src/controllers/book.controller.ts`) to `await` service calls.
   - **Developer Verification:** Reviewed every method in `BookService` and `BookController` to ensure the API contract (URL paths, request validation schemas, response JSON envelopes, and status codes `200`/`201`/`400`/`404`) remained 100% identical to the v1 specification.

3. **Environment Validation, Error Handling & Persistence Verification:**
   - **AI Assistance:** Helped extend `src/config/env.ts` to validate `DATABASE_URL` with Zod on startup and updated `src/middlewares/error.middleware.ts` to handle `Prisma.PrismaClientKnownRequestError` (`P2025` → `404`, `P2002` → `409`).
   - **Developer Verification:** Executed `npm run typecheck`, `npm run build`, automated CRUD + error assertions, and a multi-process server restart test verifying that books created via `POST /api/books` persist in PostgreSQL after stopping and restarting the Node.js server.
