# Authentication and Authorization Architecture

This document provides a detailed breakdown of the security design, token lifecycle, session database validation, and middleware structure utilized by the Task & Project Management API.

---

## 🔒 JWT Cookie-based Design

Unlike traditional REST APIs that require clients to manage and attach header-based tokens (e.g. `Authorization: Bearer <token>`), this application uses a stateful, cookie-based authentication flow.

### Security Enhancements

1. **`HttpOnly` Flag**: Prevents Client-Side scripts (JavaScript) from accessing cookies, neutralizing Cross-Site Scripting (XSS) attacks.
2. **`Secure` Flag**: Ensures cookies are only transmitted over encrypted connections (HTTPS) in production.
3. **`SameSite=Strict`**: Instructs browsers not to send cookies along with cross-site requests, mitigating Cross-Site Request Forgery (CSRF) vulnerabilities.

---

## ⏳ Token Lifecycle & Rotation Flow

The API manages two types of JSON Web Tokens:

### 1. Access Token (`accessToken`)

- **Expires**: 15 minutes.
- **Payload**: User ID (`id`), email (`email`), and system role (`role`).
- **Signature**: Verified using `ACCESS_TOKEN_SECRET`.

### 2. Refresh Token (`refreshToken`)

- **Expires**: 7 days.
- **Payload**: User ID (`id`).
- **Signature**: Verified using `REFRESH_TOKEN_SECRET`.

---

## 🔄 Sequence Diagrams

### Login Flow

When a user logs in, the server generates both tokens, stores them in the database (`TokenStorage`), and sets them in `HttpOnly` response cookies.

```mermaid
sequenceDiagram
    actor Client
    participant Server as Express Server
    database DB as PostgreSQL DB

    Client->>Server: POST /auth/login (email, password)
    Server->>DB: Fetch user by email
    DB-->>Server: User record (with hashed password)
    Server->>Server: Verify bcrypt password hash
    Note over Server: Generate Access Token (15m)<br/>Generate Refresh Token (7d)
    Server->>DB: Create TokenStorage record (tokens & expiries)
    DB-->>Server: Saved record
    Note over Server: Set HttpOnly cookies:<br/>- accessToken<br/>- refreshToken
    Server-->>Client: 200 OK Response (JSON user payload)
```

---

### Request Verification Middleware Flow

For every authenticated route, the `authMiddleware` validates both the JWT structure and checks if the token is active in the database.

```mermaid
sequenceDiagram
    actor Client
    participant MW as authMiddleware
    participant Jwt as JWT Library
    database DB as PostgreSQL DB
    participant Controller as Controller Route

    Client->>MW: API Request (with cookies)
    Note over MW: Extract accessToken from cookies
    alt accessToken missing
        MW-->>Client: 401 Unauthorized (Access token missing)
    else accessToken present
        MW->>Jwt: Verify token with ACCESS_TOKEN_SECRET
        alt JWT Invalid or Expired
            Jwt-->>MW: JsonWebTokenError
            MW-->>Client: 401 Unauthorized (Invalid or expired token)
        else JWT Valid
            Jwt-->>MW: Decoded payload (id, role)
            MW->>DB: Query TokenStorage where accessToken = token
            alt TokenStorage not found (Token Revoked)
                DB-->>MW: Null
                MW-->>Client: 401 Unauthorized (Invalid or expired token)
            else TokenStorage exists (Token Active)
                DB-->>MW: Token record
                MW->>DB: Query User by Decoded id
                DB-->>MW: User record
                Note over MW: Attach User payload to req.user
                MW->>Controller: next()
            end
        end
    end
```

---

### Refresh Token Flow

When the 15-minute Access Token expires, clients call `/auth/refresh` to obtain a new Access Token without requiring the user to re-enter credentials.

```mermaid
sequenceDiagram
    actor Client
    participant Server as Express Server
    database DB as PostgreSQL DB

    Client->>Server: POST /auth/refresh (with refreshToken cookie)
    Note over Server: Extract refreshToken from cookies
    Server->>DB: Query TokenStorage where refreshToken = token
    alt Refresh token invalid/revoked in DB
        DB-->>Server: Null
        Server-->>Client: 401 Unauthorized (Invalid refresh token)
    else Refresh token active
        DB-->>Server: Token record
        Note over Server: Verify JWT with REFRESH_TOKEN_SECRET
        Note over Server: Generate new Access Token (15m)
        Server->>DB: Update TokenStorage accessToken with new token
        DB-->>Server: Updated record
        Note over Server: Set HttpOnly cookie:<br/>- accessToken
        Server-->>Client: 200 OK Response (JSON success)
    end
```

---

### Logout Revocation Flow

Unlike stateless JWT systems where tokens remain valid until their natural expiration, this API supports instantaneous revocation (session killing) on logout.

```mermaid
sequenceDiagram
    actor Client
    participant Server as Express Server
    database DB as PostgreSQL DB

    Client->>Server: POST /auth/logout (Authenticated request)
    Note over Server: Extract accessToken & refreshToken
    Server->>DB: Delete TokenStorage records matching tokens
    DB-->>Server: Confirmation
    Note over Server: Clear response cookies:<br/>- accessToken (maxAge=0)<br/>- refreshToken (maxAge=0)
    Server-->>Client: 200 OK Response (Logout successful)
```

---

## 👥 Role-Based Access Control (RBAC)

The application uses the `roleMiddleware` decorator to restrict endpoints to specific user authorization levels:

```typescript
// Example from project.route.ts
router.delete<ProjectParamsDto>(
    '/:id',
    roleMiddleware(['ADMIN']), // Only allows users with role = 'ADMIN'
    validate(projectIdSchema),
    projectController.deleteProject,
);
```

### Middleware logic:

1. Validates that the request has passed through `authMiddleware` first (verifying `req.user` is defined).
2. Checks if `req.user.role` matches one of the array elements allowed by the route decorator.
3. If no match is found, intercepts the request and throws a `403 Forbidden` (`AppError` with type `ErrorType.FORBIDDEN`).
4. Otherwise, triggers `next()` to hand off control to the next handler.
