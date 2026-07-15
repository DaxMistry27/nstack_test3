# Database Schema Documentation

This document describes the database design, Prisma models, relationships, and PostgreSQL schemas configuration utilized by the Task & Project Management API.

---

## 📊 Database Architecture

The API uses **PostgreSQL** as the relational database engine, managed through the **Prisma ORM** toolkit. The database design is normalized and enforces referential integrity through foreign key constraints with cascading deletions.

```mermaid
erDiagram
    USER ||--o{ PROJECT : "owns"
    USER ||--o{ TOKEN_STORAGE : "has active session"
    PROJECT ||--o{ TASK : "contains"

    USER {
        Int id PK
        String name
        String email UK
        String password
        Role role "USER | ADMIN"
        DateTime createdAt
        DateTime updatedAt
    }

    PROJECT {
        Int id PK
        String title
        String description
        Int ownerId FK
        DateTime createdAt
        DateTime updatedAt
    }

    TASK {
        Int id PK
        String title
        String description
        TaskStatus status "TODO | IN_PROGRESS | COMPLETED"
        Int projectId FK
        DateTime createdAt
        DateTime updatedAt
    }

    TOKEN_STORAGE {
        Int id PK
        String accessToken UK
        String refreshToken UK
        DateTime accessTokenExpiresAt
        DateTime refreshTokenExpiresAt
        Int userId FK
        DateTime createdAt
        DateTime updatedAt
    }
```

---

## 🗂️ Model Details

### 1. User Model

Represents registered users in the application. Users can own multiple projects and have multiple active sessions (access/refresh token pairs).

| Field Name  | Data Type  | Attributes / Constraints           | Description                         |
| :---------- | :--------- | :--------------------------------- | :---------------------------------- |
| `id`        | `Int`      | `@id`, `@default(autoincrement())` | Primary Key                         |
| `name`      | `String`   | None                               | User's full name                    |
| `email`     | `String`   | `@unique`                          | Unique email (used for login)       |
| `password`  | `String`   | None                               | Salted and hashed password (Bcrypt) |
| `role`      | `Role`     | `@default(USER)`                   | Role enum: `USER` or `ADMIN`        |
| `createdAt` | `DateTime` | `@default(now())`                  | Creation timestamp                  |
| `updatedAt` | `DateTime` | `@updatedAt`                       | Auto-updated timestamp              |

- **Relations**:
    - `projects`: One-to-Many relation with the `Project` model (represented as `Project[]`).
    - `tokenStorages`: One-to-Many relation with the `TokenStorage` model (represented as `TokenStorage[]`).

---

### 2. Project Model

Represents projects created by users. Contains descriptive metadata and manages a list of tasks.

| Field Name    | Data Type  | Attributes / Constraints           | Description            |
| :------------ | :--------- | :--------------------------------- | :--------------------- |
| `id`          | `Int`      | `@id`, `@default(autoincrement())` | Primary Key            |
| `title`       | `String`   | None                               | Project title          |
| `description` | `String`   | None                               | Project details        |
| `ownerId`     | `Int`      | Foreign Key                        | References `User.id`   |
| `createdAt`   | `DateTime` | `@default(now())`                  | Creation timestamp     |
| `updatedAt`   | `DateTime` | `@updatedAt`                       | Auto-updated timestamp |

- **Relations**:
    - `owner`: Many-to-One relation referencing `User`. Foreign key mapping: `ownerId` references `User.id`. Enforces `onDelete: Cascade` (deleting a user deletes all their owned projects).
    - `tasks`: One-to-Many relation referencing `Task[]`.

---

### 3. Task Model

Represents action items belonging to a project. Tasks progress through a status state machine.

| Field Name    | Data Type    | Attributes / Constraints           | Description                                             |
| :------------ | :----------- | :--------------------------------- | :------------------------------------------------------ |
| `id`          | `Int`        | `@id`, `@default(autoincrement())` | Primary Key                                             |
| `title`       | `String`     | None                               | Task title                                              |
| `description` | `String`     | None                               | Task description                                        |
| `status`      | `TaskStatus` | `@default(TODO)`                   | Workflow state enum: `TODO`, `IN_PROGRESS`, `COMPLETED` |
| `projectId`   | `Int`        | Foreign Key                        | References `Project.id`                                 |
| `createdAt`   | `DateTime`   | `@default(now())`                  | Creation timestamp                                      |
| `updatedAt`   | `DateTime`   | `@updatedAt`                       | Auto-updated timestamp                                  |

- **Relations**:
    - `project`: Many-to-One relation referencing `Project`. Foreign key mapping: `projectId` references `Project.id`. Enforces `onDelete: Cascade` (deleting a project automatically deletes all its tasks).

---

### 4. TokenStorage Model

Handles JWT active session tracking. Used to support refresh token rotation and token invalidation on logouts.

| Field Name              | Data Type  | Attributes / Constraints           | Description                            |
| :---------------------- | :--------- | :--------------------------------- | :------------------------------------- |
| `id`                    | `Int`      | `@id`, `@default(autoincrement())` | Primary Key                            |
| `accessToken`           | `String`   | `@unique`                          | Encrypted JWT access token string      |
| `refreshToken`          | `String`   | `@unique`                          | Encrypted JWT refresh token string     |
| `accessTokenExpiresAt`  | `DateTime` | None                               | Expiry timestamp for the access token  |
| `refreshTokenExpiresAt` | `DateTime` | None                               | Expiry timestamp for the refresh token |
| `userId`                | `Int`      | Foreign Key                        | References `User.id`                   |
| `createdAt`             | `DateTime` | `@default(now())`                  | Session creation timestamp             |
| `updatedAt`             | `DateTime` | `@updatedAt`                       | Session update timestamp               |

- **Relations**:
    - `user`: Many-to-One relation referencing `User`. Foreign key mapping: `userId` references `User.id`. Enforces `onDelete: Cascade` (deleting a user invalidates and deletes all their session tokens in the database).

---

## ⚙️ Enums

### Role

Restricts API authorization rights.

- `USER`: Default role. Can view and modify owned projects and tasks.
- `ADMIN`: Administrator role. Can read and write to all objects and has permission to execute project deletions.

### TaskStatus

Represents the project board task pipeline.

- `TODO`: Task created, not started.
- `IN_PROGRESS`: Task is actively being worked on.
- `COMPLETED`: Task successfully resolved.

---

## 🛠️ Database Setup and Migrations

All schemas and indices are applied via SQL scripts generated by Prisma.

### Useful Commands

1. **Deploy Migrations in Development**:
   Generates a new SQL migration schema based on updates made inside `prisma/schema.prisma` and applies it:

    ```bash
    npx prisma migrate dev --name <migration_name>
    ```

2. **Deploy Migrations in Production**:
   Applies all pending migrations to the target database without regenerating client code or prompting:

    ```bash
    npx prisma migrate deploy
    ```

3. **Open Prisma Studio**:
   Starts a local GUI server (usually on `http://localhost:5555`) to view and modify database table data:

    ```bash
    npx prisma studio
    ```

4. **Regenerate Prisma Client**:
   Updates the typescript compiler typings mapping to reflect schema adjustments:
    ```bash
    npx prisma generate
    ```
