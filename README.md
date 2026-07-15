# Task & Project Management API

A robust, enterprise-grade RESTful API for managing users, projects, and tasks. Built using **TypeScript**, **Express (v5)**, **Prisma**, **PostgreSQL**, **Zod**, and **JSON Web Tokens (JWT)**.

This project implements a highly secure, cookie-based authentication system (`accessToken` and `refreshToken` stored in `HttpOnly` cookies) with a DB-backed token storage layer to support secure token rotation, active session invalidation (logout), and Role-Based Access Control (RBAC) supporting `USER` and `ADMIN` roles.

---

## 🚀 Key Features

- 🔐 **Secure Authentication**: Cookie-based JWT authentication (`HttpOnly`, `Secure`, `SameSite=Strict`).
- 🔄 **Refresh Token Rotation**: Automatic token refresh using DB-backed `TokenStorage` (prevents reuse attacks and allows remote logouts).
- 👥 **Role-Based Authorization**: Route restrictions based on user roles (`USER` vs. `ADMIN`).
- 📁 **Project Management**: Create, view, update, and delete projects (with owner restrictions).
- 📝 **Task Management**: Hierarchical task tracking under projects (`TODO`, `IN_PROGRESS`, `COMPLETED` statuses).
- 🛡️ **Request Validation**: Automatic request schema validation via Zod middleware.
- 💥 **Centralized Error Handling**: Strict operational error system using `AppError` and specialized response statuses.
- 📦 **Prisma ORM**: Modern database mapping, migrations, and relationship handling (Cascading deletions).

---

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express (v5.x.x)
- **Language**: TypeScript
- **Database ORM**: Prisma (v6.x.x) & PostgreSQL
- **Validation**: Zod
- **Authentication**: JWT & `cookie-parser`
- **Logging**: Winston

---

## 📦 Project Structure

```text
Test3/
├── .env                  # Local environment file (git ignored)
├── .env.example          # Template for environment variables
├── .gitignore            # Git ignore configuration
├── .prettierrc           # Prettier rules formatting
├── tsconfig.json         # TypeScript compiler configurations
├── package.json          # Node dependencies and scripts
│
├── prisma/               # Prisma schema and database migrations
│   ├── migrations/       # SQL migrations history
│   └── schema.prisma     # Database models, schemas, and enums
│
├── documents/            # Detailed Project Documentation
│   ├── Test3.json        # Postman Collection JSON file
│   ├── api_endpoints.md  # Detailed API endpoints reference
│   ├── database_schema.md# DB models and relations schema
│   ├── authentication.md # Detailed auth & JWT architecture
│   └── architecture_guide.md # Codebase patterns & architecture
│
└── src/                  # Main Application Source Code
    ├── server.ts         # Application entry point
    ├── app.ts            # Express app configuration & middleware pipeline
    ├── prisma.config.ts  # Prisma CLI configuration
    │
    ├── config/           # App Configuration
    │   ├── db.ts         # PrismaClient instantiation
    │   └── env.ts        # Zod environment variable parsing & validation
    │
    ├── common/           # Shared Code utilities
    │   ├── constants/    # HttpStatus definitions
    │   ├── errors/       # AppError and ErrorTypes
    │   ├── logger/       # Winston logger utility
    │   ├── types/        # TypeScript global type extends (Express Request)
    │   └── utils/        # Generic helper functions (Response wrapper)
    │
    ├── middleware/       # Express Middlewares
    │   ├── auth.middleware.ts     # JWT Cookie verification middleware
    │   ├── role.middleware.ts     # RBAC role verification middleware
    │   ├── validate.middleware.ts # Zod schema validation middleware
    │   └── error.middleware.ts    # Global centralized error handler
    │
    ├── validation/       # Zod schemas for request validation
    │   ├── auth.schema.ts
    │   ├── project.schema.ts
    │   └── task.schema.ts
    │
    └── modules/          # Core Business Domain Modules
        ├── auth/         # Authentication Domain
        │   ├── auth.controller.ts # Handlers for auth requests
        │   ├── auth.service.ts    # Auth business logic
        │   ├── auth.repository.ts # Database queries for User & TokenStorage
        │   ├── auth.route.ts      # Auth endpoints definition
        │   └── dto/               # Auth Data Transfer Objects (Register/Login)
        │
        ├── project/      # Projects Domain
        │   ├── project.controller.ts
        │   ├── project.service.ts
        │   ├── project.repository.ts
        │   ├── project.route.ts
        │   └── dto/
        │
        └── task/         # Tasks Domain (nested under projects)
            ├── task.controller.ts
            ├── task.service.ts
            ├── task.repository.ts
            ├── task.route.ts
            └── dto/
```

---

## ⚙️ Environment Configuration

The application uses Zod to validate process environments at startup. Copy the example configuration to begin:

```bash
cp .env.example .env
```

### Required Variables

| Name                   | Type                                      | Default         | Description                                             |
| :--------------------- | :---------------------------------------- | :-------------- | :------------------------------------------------------ |
| `PORT`                 | `Number`                                  | `3000`          | Server listening port                                   |
| `NODE_ENV`             | `'development' \| 'production' \| 'test'` | `'development'` | Environment state                                       |
| `DATABASE_URL`         | `String`                                  | _(Required)_    | PostgreSQL connection URL string                        |
| `CROSS_ORIGIN_URL`     | `String`                                  | _(Required)_    | Allowed CORS origin (e.g. `http://localhost:3000`)      |
| `ACCESS_TOKEN_SECRET`  | `String`                                  | _(Required)_    | Secret key to sign JWT Access Tokens (min 15m lifetime) |
| `REFRESH_TOKEN_SECRET` | `String`                                  | _(Required)_    | Secret key to sign JWT Refresh Tokens (min 7d lifetime) |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/en) (v20.x or higher recommended)
- [PostgreSQL](https://www.postgresql.org/) (Running instance)

### 1. Install Dependencies

Install project packages:

```bash
npm install
```

### 2. Setup the Database

Generate Prisma Client and apply the database migrations to your PostgreSQL server:

```bash
# Apply migrations to database
npx prisma migrate dev --name init

# Or if you already have existing migrations:
npx prisma migrate deploy
```

### 3. Run the Application

Execute scripts from `package.json`:

```bash
# Run server in development mode (with hot reloading via tsx watch)
npm run dev

# Compile TypeScript to JavaScript in the dist folder
npm run build

# Start the compiled production app
npm start

# Spin up compiled files directly via Node.js
npm run serve
```

### 4. Code Quality & Formatting

```bash
# Run ESLint validation
npm run lint

# Automatically fix ESLint rules
npm run lint:fix

# Format files using Prettier
npm run format

# Verify formatting without writing changes
npm run format:check
```

---

## 🔌 API Overview

### 🔐 Authentication Module (`/auth`)

| Method   | Endpoint         | Description                                                  | Auth Required          |
| :------- | :--------------- | :----------------------------------------------------------- | :--------------------- |
| **POST** | `/auth/register` | Register a new user                                          | None                   |
| **POST** | `/auth/login`    | Login user, sets `accessToken` and `refreshToken` in cookies | None                   |
| **POST** | `/auth/refresh`  | Obtain a new access token using refresh token cookie         | None                   |
| **POST** | `/auth/logout`   | Revoke tokens in DB and clear response cookies               | Yes (Access + Refresh) |

### 📁 Project Module (`/projects`)

| Method     | Endpoint        | Description                                | Auth Required | Allowed Roles   |
| :--------- | :-------------- | :----------------------------------------- | :------------ | :-------------- |
| **POST**   | `/projects`     | Create a new project                       | Yes           | `USER`, `ADMIN` |
| **GET**    | `/projects`     | Get all projects in the system             | Yes           | `USER`, `ADMIN` |
| **GET**    | `/projects/:id` | Get details of a single project            | Yes           | `USER`, `ADMIN` |
| **PATCH**  | `/projects/:id` | Update project details (Owner restriction) | Yes           | `USER`, `ADMIN` |
| **DELETE** | `/projects/:id` | Delete project (Cascades tasks & tokens)   | Yes           | `ADMIN` only    |

### 📝 Task Module (`/projects/:projectId/tasks`)

Nested endpoints under the parent project:

| Method     | Endpoint                         | Description                                   | Auth Required | Allowed Roles   |
| :--------- | :------------------------------- | :-------------------------------------------- | :------------ | :-------------- |
| **POST**   | `/projects/:projectId/tasks`     | Create a task under a project                 | Yes           | `USER`, `ADMIN` |
| **GET**    | `/projects/:projectId/tasks`     | Get all tasks belonging to a project          | Yes           | `USER`, `ADMIN` |
| **GET**    | `/projects/:projectId/tasks/:id` | Get details of a single task                  | Yes           | `USER`, `ADMIN` |
| **PATCH**  | `/projects/:projectId/tasks/:id` | Update a task's title, description, or status | Yes           | `USER`, `ADMIN` |
| **DELETE** | `/projects/:projectId/tasks/:id` | Delete a task under a project                 | Yes           | `USER`, `ADMIN` |

---

## 📄 Detailed Documentation Index

For deeper understanding of internal systems, look inside the `documents/` folder:

1. 🔌 **[API Endpoints](file:///c:/Users/RAJESH MISTRRY/Desktop/Nstack-Training/Typescript with express/Test3/documents/api_endpoints.md)**: Request body parameters, path parameters, validations, response JSON schemas, success headers, and error patterns.
2. 🗄️ **[Database Schema](file:///c:/Users/RAJESH MISTRRY/Desktop/Nstack-Training/Typescript with express/Test3/documents/database_schema.md)**: Postgres schema models, Prisma configurations, enums, keys, indexing, and tables relationships.
3. 🔑 **[Authentication Architecture](file:///c:/Users/RAJESH MISTRRY/Desktop/Nstack-Training/Typescript with express/Test3/documents/authentication.md)**: Token rotation, cookie details, JWT claims, token revocation database design, and verification middlewares logic.
4. 🏗️ **[Architecture Guide](file:///c:/Users/RAJESH MISTRRY/Desktop/Nstack-Training/Typescript with express/Test3/documents/architecture_guide.md)**: Overview of Repository-Service-Controller layer structure, unified request validations, global error management, and server logging setup.

---

## 🧪 Testing with Postman

An pre-configured Postman Collection is provided in the codebase:

- **Location**: [documents/Test3.json](file:///c:/Users/RAJESH MISTRRY/Desktop/Nstack-Training/Typescript with express/Test3/documents/Test3.json)
- **CORS & Cookies**: Since the API sets token values inside `HttpOnly` cookies, Postman will automatically save and assign these cookies back to standard requests during test runs. No manual configuration of `Bearer Token` headers is necessary!
- **Variables**: Configure a Postman Environment with `baseUrl` referencing your local host URL (e.g. `http://localhost:3000`).
