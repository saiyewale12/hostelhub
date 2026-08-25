# HostelHub Authentication Architecture & Guide

This document outlines the authentication architecture, endpoints, JWT token flow, frontend state management, and route protection mechanisms in HostelHub.

---

## 1. Authentication Endpoints

### Login Endpoint
- **URL**: `POST /api/users/login`
- **Access**: Public (`permitAll()`)
- **Purpose**: Authenticates existing user credentials and generates a signed JWT token.

### Signup Endpoint
- **URL**: `POST /api/users`
- **Access**: Public (`permitAll()`)
- **Purpose**: Registers a new user account in the system (e.g. Student, Warden, Owner, Admin).

---

## 2. Request & Response Structures

### Login Request & Response
- **Request Body (`LoginRequestDTO`)**:
  ```json
  {
    "email": "user@example.com",
    "password": "userPassword123"
  }
  ```
- **Response Body (`LoginResponseDTO`)**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com",
    "phone": "+1234567890",
    "role": "STUDENT"
  }
  ```

### Signup Request & Response
- **Request Body (`UserRequestDTO`)**:
  ```json
  {
    "name": "John Doe",
    "email": "user@example.com",
    "password": "userPassword123",
    "phone": "+1234567890",
    "role": "STUDENT",
    "hostelId": 1
  }
  ```
- **Response Body (`UserResponseDTO`)**:
  ```json
  {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com",
    "phone": "+1234567890",
    "role": "STUDENT",
    "hostelId": 1
  }
  ```

---

## 3. JWT Authentication Flow

1. **User Credentials Verification**: When `/api/users/login` is invoked, `UserService` verifies the user email and compares the raw password against the hashed BCrypt password stored in the database.
2. **JWT Generation**: Upon validation, `JwtService.generateToken(user)` builds a HMAC-SHA256 signed JWT payload containing the user's email as subject and assigned role.
3. **Client Receipt**: The JWT token is returned inside `LoginResponseDTO` to the requesting client.
4. **Backend Security Filter**: Incoming requests to secured backend endpoints pass through `JwtAuthenticationFilter`, which parses the `Authorization: Bearer <token>` header, validates the signature, extracts claims, and populates the `SecurityContextHolder`.

---

## 4. Frontend Token Storage & Axios Interception

1. **State Persistence**:
   - On successful login, `AuthContext` saves the authenticated user payload (including the JWT token) in browser `localStorage` under the key `'auth'`.
   - On logout, `localStorage.removeItem('auth')` is invoked to clear local credentials.
2. **Request Interception (`apiClient.ts`)**:
   - Every outgoing HTTP request passes through a centralized Axios request interceptor.
   - If a valid token is stored in `localStorage`, the interceptor automatically injects the HTTP header:
     `Authorization: Bearer <token>`
3. **Response Interception**:
   - A centralized response interceptor listens for `401 Unauthorized` responses. If a 401 occurs, stale authentication data is purged from `localStorage`.

---

## 5. Route Protection & Navigation

The React Router (`AppRouter.tsx`) enforces strict client-side routing based on authentication status:

### Public Routes (`/`, `/about`)
- Accessible to all users regardless of authentication status.

### Guest Routes (`/login`, `/signup`)
- Guarded by `<GuestRoute />`.
- Intended only for unauthenticated users. If an authenticated user attempts to visit `/login` or `/signup`, they are automatically redirected to `/dashboard`.

### Protected Routes (`/dashboard`, `/users`, `/hostels`, `/rooms`)
- Guarded by `<ProtectedRoute />` and wrapped in `<DashboardLayout />`.
- Intended only for logged-in users. If an unauthenticated user attempts access, they are redirected to `/login` with their intended target route preserved in location state (`state.from`).
