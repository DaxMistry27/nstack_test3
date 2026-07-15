# API Endpoints Reference

This document provides a detailed specification of all available endpoints in the Task & Project Management API, including request/response formats, validations, and auth requirements.

---

## 🔒 Authentication Guidelines

### Cookie-based Authentication

The API uses secure, `HttpOnly` cookies to store JWT session tokens.

- **`accessToken`**: Short-lived token (15 minutes) used to authenticate API requests.
- **`refreshToken`**: Long-lived token (7 days) stored in the database and cookies, used to obtain a new access token when it expires.

No `Authorization: Bearer <token>` header is required for verified requests. If cookies are enabled, the browser/Postman will handle them automatically.

---

## 🔑 Authentication Module (`/auth`)

### 1. Register User

Creates a new user account. By default, new users receive the `USER` role.

- **URL**: `/auth/register`
- **Method**: `POST`
- **Authentication**: None
- **Request Body (JSON)**:
    ```json
    {
        "name": "Jane Doe",
        "email": "jane.doe@example.com",
        "password": "securepassword123"
    }
    ```
- **Validation Rules**:
    - `name`: String, minimum 3 characters.
    - `email`: Valid email format.
    - `password`: String, minimum 6 characters.
- **Success Response (201 Created)**:
    ```json
    {
        "success": true,
        "message": "User registered successfully",
        "data": {
            "id": 1,
            "name": "Jane Doe",
            "email": "jane.doe@example.com",
            "role": "USER",
            "createdAt": "2026-07-15T12:00:00.000Z",
            "updatedAt": "2026-07-15T12:00:00.000Z"
        }
    }
    ```
- **Error Responses**:
    - **400 Bad Request**: Validation failed (e.g. invalid email format, short password).
    - **409 Conflict**: Email is already registered.

---

### 2. Login User

Authenticates credentials and issues access and refresh cookies.

- **URL**: `/auth/login`
- **Method**: `POST`
- **Authentication**: None
- **Request Body (JSON)**:
    ```json
    {
        "email": "jane.doe@example.com",
        "password": "securepassword123"
    }
    ```
- **Success Response (200 OK)**:
    - **Set-Cookie Headers**:
        - `accessToken=<token>; HttpOnly; Max-Age=900; Path=/; SameSite=Strict`
        - `refreshToken=<token>; HttpOnly; Max-Age=604800; Path=/; SameSite=Strict`
    - **Response Body**:
        ```json
        {
            "success": true,
            "message": "Login successful",
            "data": {
                "user": {
                    "id": 1,
                    "email": "jane.doe@example.com",
                    "role": "USER"
                }
            }
        }
        ```
- **Error Responses**:
    - **401 Unauthorized**: Invalid email or password.

---

### 3. Refresh Access Token

Obtains a new short-lived access token using the stored refresh token cookie.

- **URL**: `/auth/refresh`
- **Method**: `POST`
- **Authentication**: Requires valid `refreshToken` cookie.
- **Request Body**: None (Reads cookie)
- **Success Response (200 OK)**:
    - **Set-Cookie Headers**:
        - `accessToken=<new_token>; HttpOnly; Max-Age=900; Path=/; SameSite=Strict`
    - **Response Body**:
        ```json
        {
            "success": true,
            "message": "Token refreshed successfully",
            "data": null
        }
        ```
- **Error Responses**:
    - **401 Unauthorized**: Refresh token is missing, invalid, or expired in database storage.

---

### 4. Logout User

Clears auth cookies and invalidates the session tokens in the database.

- **URL**: `/auth/logout`
- **Method**: `POST`
- **Authentication**: Requires active `accessToken` and `refreshToken` cookies.
- **Success Response (200 OK)**:
    - **Set-Cookie Headers**:
        - `accessToken=; Max-Age=0; Path=/`
        - `refreshToken=; Max-Age=0; Path=/`
    - **Response Body**:
        ```json
        {
            "success": true,
            "message": "Logout successful",
            "data": null
        }
        ```
- **Error Responses**:
    - **401 Unauthorized**: Already logged out or missing session cookies.

---

## 📁 Project Module (`/projects`)

### 1. Create Project

Creates a new project record. The currently authenticated user is assigned as the project owner.

- **URL**: `/projects`
- **Method**: `POST`
- **Authentication**: Requires active authentication (`USER` or `ADMIN` roles).
- **Request Body (JSON)**:
    ```json
    {
        "title": "Marketing Campaign Q3",
        "description": "Planning and execution details for the Q3 campaign."
    }
    ```
- **Validation Rules**:
    - `title`: Non-empty string, maximum 255 characters.
    - `description`: String, maximum 1000 characters.
- **Success Response (201 Created)**:
    ```json
    {
        "success": true,
        "message": "Project created successfully",
        "data": {
            "id": 10,
            "title": "Marketing Campaign Q3",
            "description": "Planning and execution details for the Q3 campaign.",
            "ownerId": 1,
            "createdAt": "2026-07-15T13:45:00.000Z",
            "updatedAt": "2026-07-15T13:45:00.000Z"
        }
    }
    ```

---

### 2. Get All Projects

Fetches all projects registered in the database, sorted descending by creation time. Includes owner user profile snippets.

- **URL**: `/projects`
- **Method**: `GET`
- **Authentication**: Requires active authentication (`USER` or `ADMIN` roles).
- **Success Response (200 OK)**:
    ```json
    {
        "success": true,
        "message": "Projects fetched successfully",
        "data": [
            {
                "id": 10,
                "title": "Marketing Campaign Q3",
                "description": "Planning and execution details for the Q3 campaign.",
                "ownerId": 1,
                "createdAt": "2026-07-15T13:45:00.000Z",
                "updatedAt": "2026-07-15T13:45:00.000Z",
                "owner": {
                    "id": 1,
                    "name": "Jane Doe",
                    "email": "jane.doe@example.com"
                }
            }
        ]
    }
    ```

---

### 3. Get Project By ID

Fetches a single project by its primary key ID.

- **URL**: `/projects/:id`
- **Method**: `GET`
- **Authentication**: Requires active authentication (`USER` or `ADMIN` roles).
- **Success Response (200 OK)**:
    ```json
    {
        "success": true,
        "message": "Project fetched successfully",
        "data": {
            "id": 10,
            "title": "Marketing Campaign Q3",
            "description": "Planning and execution details for the Q3 campaign.",
            "ownerId": 1,
            "createdAt": "2026-07-15T13:45:00.000Z",
            "updatedAt": "2026-07-15T13:45:00.000Z"
        }
    }
    ```
- **Error Responses**:
    - **404 Not Found**: Project not found with the specified ID.

---

### 4. Update Project

Modifies an existing project. **Only the project owner can update it.**

- **URL**: `/projects/:id`
- **Method**: `PATCH`
- **Authentication**: Requires active authentication. Must be project owner.
- **Request Body (JSON)**:
    ```json
    {
        "title": "Updated Marketing Q3 Project Name",
        "description": "Updated project description details."
    }
    ```
- **Validation Rules**:
    - `title`: Optional string, 1 to 255 characters.
    - `description`: Optional string, max 1000 characters, supports `null` (to clear).
- **Success Response (200 OK)**:
    ```json
    {
        "success": true,
        "message": "Project updated successfully",
        "data": {
            "id": 10,
            "title": "Updated Marketing Q3 Project Name",
            "description": "Updated project description details.",
            "ownerId": 1,
            "createdAt": "2026-07-15T13:45:00.000Z",
            "updatedAt": "2026-07-15T13:50:00.000Z"
        }
    }
    ```
- **Error Responses**:
    - **403 Forbidden**: Logged-in user is not the owner of this project.
    - **404 Not Found**: Project not found with the specified ID.

---

### 5. Delete Project

Permanently deletes a project, cascading deletions down to all nested tasks and user tokens. **Only ADMIN users are authorized to perform deletion.**

- **URL**: `/projects/:id`
- **Method**: `DELETE`
- **Authentication**: Requires `ADMIN` role.
- **Success Response (200 OK)**:
    ```json
    {
        "success": true,
        "message": "Project deleted successfully",
        "data": null
    }
    ```
- **Error Responses**:
    - **403 Forbidden**: User role is `USER`, not authorized for this operation.
    - **404 Not Found**: Project not found.

---

## 📝 Task Module (`/projects/:projectId/tasks`)

Tasks are nested underneath a parent project ID parameter.

### 1. Create Task

Adds a new task under a specific project.

- **URL**: `/projects/:projectId/tasks`
- **Method**: `POST`
- **Authentication**: Requires active authentication (`USER` or `ADMIN` roles).
- **Request Body (JSON)**:
    ```json
    {
        "title": "Draft social media banners",
        "description": "Create Q3 social media banners using Canva"
    }
    ```
- **Validation Rules**:
    - `title`: Non-empty string, maximum 255 characters.
    - `description`: String, maximum 1000 characters.
- **Success Response (201 Created)**:
    ```json
    {
        "success": true,
        "message": "Task created successfully",
        "data": {
            "id": 45,
            "title": "Draft social media banners",
            "description": "Create Q3 social media banners using Canva",
            "status": "TODO",
            "projectId": 10,
            "createdAt": "2026-07-15T13:58:00.000Z",
            "updatedAt": "2026-07-15T13:58:00.000Z"
        }
    }
    ```
- **Error Responses**:
    - **404 Not Found**: Parent project ID not found.

---

### 2. Get All Tasks

Retrieves all tasks associated with a specific project.

- **URL**: `/projects/:projectId/tasks`
- **Method**: `GET`
- **Authentication**: Requires active authentication (`USER` or `ADMIN` roles).
- **Success Response (200 OK)**:
    ```json
    {
        "success": true,
        "message": "Tasks fetched successfully",
        "data": [
            {
                "id": 45,
                "title": "Draft social media banners",
                "description": "Create Q3 social media banners using Canva",
                "status": "TODO",
                "projectId": 10,
                "createdAt": "2026-07-15T13:58:00.000Z",
                "updatedAt": "2026-07-15T13:58:00.000Z"
            }
        ]
    }
    ```

---

### 3. Get Task By ID

Retrieves details of a single task.

- **URL**: `/projects/:projectId/tasks/:id`
- **Method**: `GET`
- **Authentication**: Requires active authentication (`USER` or `ADMIN` roles).
- **Success Response (200 OK)**:
    ```json
    {
        "success": true,
        "message": "Task fetched successfully",
        "data": {
            "id": 45,
            "title": "Draft social media banners",
            "description": "Create Q3 social media banners using Canva",
            "status": "TODO",
            "projectId": 10,
            "createdAt": "2026-07-15T13:58:00.000Z",
            "updatedAt": "2026-07-15T13:58:00.000Z"
        }
    }
    ```
- **Error Responses**:
    - **404 Not Found**: Task ID does not exist under the given project.

---

### 4. Update Task

Modifies a task's title, description, or workflow status.

- **URL**: `/projects/:projectId/tasks/:id`
- **Method**: `PATCH`
- **Authentication**: Requires active authentication (`USER` or `ADMIN` roles).
- **Request Body (JSON)**:
    ```json
    {
        "title": "Draft banners & finalize designs",
        "description": "Review and update Canva layout designs",
        "status": "IN_PROGRESS"
    }
    ```
- **Validation Rules**:
    - `title`: Optional string, 1 to 255 characters.
    - `description`: Optional string, max 1000 characters (supports `null` to clear).
    - `status`: Optional enum value: `"TODO"`, `"IN_PROGRESS"`, or `"COMPLETED"`.
- **Success Response (200 OK)**:
    ```json
    {
        "success": true,
        "message": "Task updated successfully",
        "data": {
            "id": 45,
            "title": "Draft banners & finalize designs",
            "description": "Review and update Canva layout designs",
            "status": "IN_PROGRESS",
            "projectId": 10,
            "createdAt": "2026-07-15T13:58:00.000Z",
            "updatedAt": "2026-07-15T14:02:00.000Z"
        }
    }
    ```
- **Error Responses**:
    - **404 Not Found**: Task ID does not exist under the given project.

---

### 5. Delete Task

Removes a task from the system.

- **URL**: `/projects/:projectId/tasks/:id`
- **Method**: `DELETE`
- **Authentication**: Requires active authentication (`USER` or `ADMIN` roles).
- **Success Response (200 OK)**:
    ```json
    {
        "success": true,
        "message": "Task deleted successfully",
        "data": {
            "id": 45,
            "title": "Draft banners & finalize designs",
            "status": "IN_PROGRESS",
            "projectId": 10
        }
    }
    ```
- **Error Responses**:
    - **404 Not Found**: Task ID does not exist under the given project.
