# Architecture Guide

This document describes the architectural patterns, code layout conventions, error handling mechanisms, and request validation pipelines utilized in the Task & Project Management API.

---

## 🏗️ Architectural Pattern: Repository-Service-Controller

The application follows a strictly decoupled layered architecture. This separates concerns, ensures testability, and guarantees clean codebase maintainability.

```mermaid
graph TD
    Client[HTTP Client] -->|HTTP Request| Middleware[Middleware Pipeline<br/>CORS, Cookies, Zod Validation, JWT Auth]
    Middleware -->|Validated Req| Controller[Controller Layer<br/>Reads request data, wraps response]
    Controller -->|Calls Services| Service[Service Layer<br/>Business rules, error generation]
    Service -->|Uses Repositories| Repository[Repository Layer<br/>Data queries isolation]
    Repository -->|Performs Queries| Prisma[Prisma ORM & Client]
    Prisma -->|Executes SQL| DB[(PostgreSQL Database)]
```

### 1. Controllers (`*.controller.ts`)

- **Responsibility**: Handle HTTP boundaries.
- **Rules**:
    - Read input parameter structures (`req.body`, `req.params`, `req.query`).
    - Access current user credentials from `req.user` (injected by authentication middleware).
    - Invoke operations on the corresponding service.
    - Never implement business rules or execute database queries directly.
    - Format successful results using the `sendResponse` helper.

### 2. Services (`*.service.ts`)

- **Responsibility**: Enforce business operations and logic rules.
- **Rules**:
    - Execute business workflows (e.g., hash user passwords, generate tokens, check resource access rights).
    - Throw customized operational `AppError` objects when a business rule is violated (e.g. email conflicts, unauthorized changes, resource missing).
    - Coordinate data fetching/mutations via Repositories.

### 3. Repositories (`*.repository.ts`)

- **Responsibility**: Isolate data store operations.
- **Rules**:
    - Use the shared `PrismaClient` instance to query the database.
    - Encapsulate Prisma inclusion arrays (`include`), order constraints (`orderBy`), and database filter operations.
    - Provide a clean async CRUD interface for the Service layer.

### 4. Data Transfer Objects / DTOs (`dto/*.dto.ts`)

- **Responsibility**: Define TypeScript interface types representing incoming request payloads or query structures. Used to ensure type-safe parameters across layer boundaries.

---

## 🛡️ Request Validation Pipeline

All input validation occurs at the Express routing layer before reaching any business logic controller handler.

```typescript
// Router definition
authRouter.post('/register', validate(registerSchema), authController.register);
```

### Zod Validation Mechanism

- Schemas (`src/validation/`) define input schemas for request components: `body`, `params`, and `query`.
- The `validate(schema)` middleware acts as an interceptor:
    1. Invokes `schema.safeParse` passing request structures.
    2. If parsing fails, intercepts execution and returns a `400 Bad Request` containing validation details:
        ```json
        {
            "success": false,
            "message": "Validation failed",
            "errors": [
                {
                    "code": "too_small",
                    "minimum": 6,
                    "type": "string",
                    "inclusive": true,
                    "exact": false,
                    "message": "Password must contain minimum 6 characters",
                    "path": ["body", "password"]
                }
            ]
        }
        ```
    3. If parsing succeeds, assigns parsed/sanitized variables back to the request (e.g., transforming numerical route strings into actual JavaScript `number` objects via `z.coerce.number()`).
    4. Triggers `next()` to execute the controller handler.

---

## 💥 Centralized Error Handling

The application handles errors uniformly to prevent internal leakage and maintain consistent response formats.

### 1. AppError Class (`src/common/errors/app.error.ts`)

A custom subclass extending native JS `Error` objects representing anticipated runtime issues:

- `statusCode`: HTTP Status code (e.g. `401`, `403`, `404`, `409`).
- `errorType`: Custom application enum key (`ErrorType`) used by API clients to map error cases.
- `isOperational`: Boolean set to `true` representing managed errors.

### 2. Error Middleware (`src/middleware/error.middleware.ts`)

A standard error handler catching all errors thrown in route chains:

- **Operational Errors (`AppError`)**: Logs error structure, then sends JSON error payload matching the error status code:
    ```json
    {
        "success": false,
        "type": "CONFLICT",
        "message": "Email already exists"
    }
    ```
- **Unhandled Crashes (e.g., Database connection loss)**: Intercepts and logs the full stack trace, then returns a standard `500 Internal Server Error` payload:
    ```json
    {
        "success": false,
        "type": "INTERNAL_SERVER_ERROR",
        "message": "Internal server error"
    }
    ```

---

## 📝 Logger Utility

The application sets up Winston logger instances (`src/common/logger/logger.ts`) configured with:

- **Console Log Output**: Beautifully formatted colorized logs for real-time development inspection.
- **Log Files Generation**: Writes server events to `logs/combined.log` and error logs to `logs/error.log` in production.
- **Log levels**: Categorizes logs into `info`, `warn`, and `error` thresholds.
