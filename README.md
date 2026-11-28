# 📚 Library Book Management API

A clean, production-structured RESTful API for managing library books, built with **Node.js**, **Express 5**, **TypeScript (ESM + Strict Mode)**, and **Zod** schema validation.

---

## 🚀 Tech Stack

- **Runtime:** Node.js (Native ES Modules / `"type": "module"`)
- **Framework:** Express 5 (`express@^5.x`)
- **Language:** TypeScript (`strict: true`, `module: "NodeNext"`)
- **Validation:** Zod (Startup environment validation + request body & parameter validation)
- **Configuration:** `dotenv`
- **Dev Runner:** `tsx` (Fast TypeScript execution with watch mode)

---

## 🏗️ Architecture & Folder Structure

The project follows a clean, layered **Routes → Controllers → Services** architecture to enforce strict separation of concerns:

```text
Library-Book-Management-API/
├── src/
│   ├── config/
│   │   └── env.ts                  # Loads dotenv and validates PORT (1-65535) via Zod on startup
│   ├── models/
│   │   └── book.model.ts           # TypeScript interfaces for Book, CreateBookInput, UpdateBookInput
│   ├── validators/
│   │   └── book.validator.ts       # Zod schemas for POST body, PATCH partial body, and :id params
│   ├── services/
│   │   └── book.service.ts         # In-memory book store and pure business/CRUD logic
│   ├── controllers/
│   │   └── book.controller.ts      # HTTP request/response handling; delegates logic to BookService
│   ├── routes/
│   │   └── book.routes.ts          # Express Router mounting the 5 CRUD endpoints under /api/books
│   ├── middlewares/
│   │   ├── logger.middleware.ts    # Request logging middleware ([ISO-timestamp] METHOD URL)
│   │   ├── validate.middleware.ts  # Reusable Zod validation middleware for req.body & req.params
│   │   └── error.middleware.ts     # Custom AppError, 404 handler, and centralized error handler
│   ├── app.ts                      # Express 5 application factory and middleware pipeline
│   └── index.ts                    # Application entry point
├── .env.example                    # Example environment variable configuration
├── .gitignore                      # Ignores node_modules/, dist/, .env, logs
├── package.json                    # Dependencies and npm scripts
├── postman_collection.json         # Ready-to-import Postman collection (CRUD + 400/404 test cases)
├── tsconfig.json                   # Strict TypeScript ESM configuration
└── README.md                       # Project documentation
```

### Why Routes / Controllers / Services?
1. **Routes (`src/routes/book.routes.ts`)**: Define URL paths, HTTP verbs, and attach validation middlewares before forwarding requests to the controller.
2. **Controllers (`src/controllers/book.controller.ts`)**: Parse validated HTTP inputs, invoke the service layer, format HTTP status codes (`200`, `201`), and throw `AppError(404)` when a resource is missing.
3. **Services (`src/services/book.service.ts`)**: Encapsulate data persistence (in-memory store seeded with 4 books) and pure CRUD operations completely decoupled from Express `req`/`res` objects.

---

## ⚙️ Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/Eng-younesAsaad/Library-Book-Management-API.git
cd Library-Book-Management-API
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Default `.env` content:
```env
PORT=3000
```
> **Note:** On startup, `src/config/env.ts` validates `PORT` using Zod to ensure it is a valid integer between `1` and `65535`. If invalid, the server logs a clear error message and exits immediately with code `1`.

### 4. Run the application

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the development server with hot-reload using `tsx watch` |
| `npm run typecheck` | Runs strict TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Compiles TypeScript from `src/` to JavaScript in `dist/` |
| `npm start` | Runs the compiled production build (`node dist/index.js`) |

---

## 📖 Data Model (`Book`)

Every book item adheres to the following TypeScript interface (`src/models/book.model.ts`):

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

## 🔌 REST API Endpoints

Base URL: `http://localhost:3000`

| # | Method | Endpoint | Description | Success Status | Error Statuses |
| :- | :--- | :--- | :--- | :--- | :--- |
| 0 | `GET` | `/health` | Server health check | `200 OK` | — |
| 1 | `GET` | `/api/books` | Retrieve all books | `200 OK` | `500` |
| 2 | `GET` | `/api/books/:id` | Retrieve a single book by ID | `200 OK` | `400`, `404` |
| 3 | `POST` | `/api/books` | Add a new book | `201 Created` | `400` |
| 4 | `PATCH` | `/api/books/:id` | Partially update a book by ID | `200 OK` | `400`, `404` |
| 5 | `DELETE` | `/api/books/:id` | Delete a book by ID | `200 OK` | `400`, `404` |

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
    "id": 1,
    "title": "Clean Code",
    "author": "Robert C. Martin",
    "genre": "Software Engineering",
    "available": false
  }
}
```

### 5. `DELETE /api/books/:id` — Delete a Book
**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Book with ID 4 deleted successfully",
  "data": {
    "id": 4,
    "title": "Refactoring",
    "author": "Martin Fowler",
    "genre": "Software Architecture",
    "available": true
  }
}
```

---

## ⚠️ Error Handling & Status Codes

All validation, routing, and runtime errors flow into the centralized error handler (`src/middlewares/error.middleware.ts`):

### `400 Bad Request` (Zod Validation Error)
```json
{
  "success": false,
  "error": "Validation Error",
  "details": [
    {
      "field": "title",
      "message": "title cannot be empty"
    },
    {
      "field": "genre",
      "message": "genre is required"
    }
  ]
}
```

### `404 Not Found` (Missing Book ID or Route)
```json
{
  "success": false,
  "error": "Book with ID 999 not found"
}
```

### `500 Internal Server Error`
```json
{
  "success": false,
  "error": "Internal Server Error"
}
```

---

## 🧪 Testing with Postman

A complete Postman collection is included in the repository root: **`postman_collection.json`**.

1. Open **Postman**.
2. Click **Import** → Select `postman_collection.json`.
3. Ensure the server is running (`npm run dev` on `http://localhost:3000`).
4. Run the requests in the **"Library Book Management API"** collection:
   - `0. Health Check`
   - `1. GET All Books (200 OK)`
   - `2. GET Book by ID (200 OK)`
   - `3. POST Create a New Book (201 Created)`
   - `4. PATCH Partially Update a Book (200 OK)`
   - `5. DELETE Book by ID (200 OK)`
   - `6. [Error 400] POST Book with Invalid Payload`
   - `7. [Error 400] PATCH Book with Empty Body`
   - `8. [Error 404] GET Non-Existent Book ID`

---

## 🤖 AI Usage Documentation

In compliance with the assignment guidelines on using AI coding assistants effectively while understanding every line of code:

1. **Project Scaffolding & Express 5 + TypeScript ESM Setup:**
   - **AI Assistance:** Used the Antigravity IDE agent to configure `package.json` (`"type": "module"`) and `tsconfig.json` (`"module": "NodeNext"`, `"strict": true`, `"noUncheckedIndexedAccess": true`) for seamless compatibility with Express 5 and native ES Modules.
   - **Developer Verification:** Reviewed all compiler flags and verified that all relative imports explicitly include `.js` extensions as required by Node.js ESM resolution.

2. **Layered Architecture (Routes, Controllers, Services):**
   - **AI Assistance:** Assisted in structuring the project into distinct layers (`src/routes`, `src/controllers`, `src/services`, `src/models`, `src/validators`, and `src/middlewares`) so HTTP handling is cleanly decoupled from in-memory data operations.
   - **Developer Verification:** Inspected `BookService` CRUD logic (immutability of returned list, ID auto-incrementing, and partial merge on `PATCH`) and ensured `BookController` delegates all storage operations to `BookService`.

3. **Zod Validation & Centralized Error Handling:**
   - **AI Assistance:** Helped draft the Zod schemas (`createBookSchema`, `updateBookSchema` with `.refine()` to reject empty `PATCH` payloads, `bookIdParamSchema` for positive integer IDs, and startup `PORT` validation in `src/config/env.ts`) and the centralized Express 5 error middleware (`AppError`, `ZodError`, and malformed JSON `SyntaxError` handling).
   - **Developer Verification:** Tested valid and malformed payloads across all 5 CRUD endpoints using automated checks and the Postman collection (`postman_collection.json`) to confirm accurate `200`, `201`, `400`, `404`, and `500` responses.
