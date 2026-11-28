# HostelHub

> A modern, multi-tenant SaaS platform for student hostel and PG accommodation discovery, owner verification, room allocation, rental proposal negotiation, and real-time resident management.

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack & Project Structure](#tech-stack--project-structure)
3. [Getting Started & Configuration](#getting-started--configuration)
4. [Local Demo Credentials (`dev` Profile)](#local-demo-credentials-dev-profile)
5. [User Roles & RBAC Matrix](#user-roles--rbac-matrix)
6. [Authentication & Route Protection](#authentication--route-protection)
7. [Core Workflows & Functional Architecture](#core-workflows--functional-architecture)
8. [Database Schema & Non-Functional Requirements](#database-schema--non-functional-requirements)
9. [API Documentation (Swagger UI)](#api-documentation-swagger-ui)
10. [Running Tests & Builds](#running-tests--builds)
11. [Asset Attributions & Roadmap](#asset-attributions--roadmap)

---

## Overview

HostelHub connects prospective students seeking verified accommodations with hostel owners and on-premise wardens. It replaces manual registers and fragmented enquiries with:

- **End-to-End Owner Verification:** Prospective property owners sign up (`PENDING_OWNER`), submit KYC/legal details and uploaded documents (room photos + 5 MB max PDF/image legal KYC documents), and gain `ROOM_OWNER` access once approved by a `SUPER_ADMIN`.
- **Multi-Tenant Property Governance:** All rooms, wardens, enquiries, and allocations are strictly scoped by `hostel_id`.
- **Live Room & Bed Inventory:** Supports Single (`1P`), Double (`2P`), Triple (`3P`), and Quad/Shared (`4P`) configurations, `WHOLE_ROOM` vs. individual `BED` allocations, maintenance bed tracking, and automatic vacancy updates (automatically hiding full rooms from public discovery).
- **Enquiry & Rental Proposal Negotiation:** Discussion threads (`NEW`, discussion replies, status updates), versioned structured rental proposals, ID verification document submission (`passport_photo_url`, `aadhar_card_url`), and admission confirmation.
- **Real-Time Push Notifications (SSE):** Zero-polling notifications streamed over `/api/notifications/stream`.

---

## Tech Stack & Project Structure

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Frontend** | React `19.1.0`, TypeScript `~5.7.2`, Vite `6.0.5` | SPA using React Router DOM `7.1.5`, Tailwind CSS `3.4.17`, Axios `1.7.9`, Lucide React |
| **Backend** | Java 21 LTS, Spring Boot `3.4.1` | Layered REST API (`controller`, `service`, `repository`, `entity`, `dto`, `security`, `config`) |
| **Security** | Spring Security 6 & JJWT `0.12.6` | Stateless HMAC-SHA256 JWT tokens, BCrypt password hashing, strict tenant checks |
| **Database** | PostgreSQL 14+ & Flyway 10 | Single unified schema ([V1__schema.sql](backend/src/main/resources/db/migration/V1__schema.sql)), Hibernate 6 / Spring Data JPA, HikariCP |
| **API Docs** | Springdoc OpenAPI `2.8.6` | Swagger UI at `/swagger-ui.html` and OpenAPI spec at `/v3/api-docs` |

```text
hostelhub/
├── README.md                                  # Unified project, architecture, SRS, auth, DB & setup documentation
├── .env                                       # Local gitignored secrets & DB connection (see .env.example)
├── frontend/                                  # React + TypeScript + Vite SPA
│   ├── .env                                   # Frontend local VITE_API_BASE_URL
│   ├── src/
│   │   ├── components/                        # Shared UI & route guards (SuperAdminRoute, RoleRoute, ProtectedRoute, GuestRoute)
│   │   ├── context/                           # AuthContext (localStorage persistence)
│   │   ├── layouts/                           # MainLayout & DashboardLayout
│   │   ├── pages/                             # Discovery, auth, student, owner, warden & superadmin pages
│   │   ├── routes/                            # AppRouter route definitions
│   │   ├── services/                          # Axios API clients & apiClient interceptors
│   │   └── types/                             # TypeScript domain & DTO interfaces
│   ├── package.json
│   └── vite.config.js                         # Dev proxy forwarding /api/* to http://localhost:8080
└── backend/                                   # Spring Boot REST API
    ├── src/main/java/com/hostelhub/
    │   ├── HostelhubBackendApplication.java   # Spring Boot entry point (@SpringBootApplication)
    │   ├── config/                            # OpenApiConfig, DemoDataSeeder (@Profile("dev"))
    │   ├── controller/                        # REST endpoints + SSE notification stream
    │   ├── dto/                               # Validated request & response payloads
    │   ├── entity/                            # JPA domain entities (14 tables)
    │   ├── exception/                         # GlobalExceptionHandler & custom exceptions
    │   ├── repository/                        # Spring Data JPA repositories
    │   ├── security/                          # JwtAuthenticationFilter, JwtService, SecurityConfig
    │   └── service/                           # Business rules, upload storage & SSE emitter management
    ├── src/main/resources/
    │   ├── application.properties             # Single Spring config (imports root .env)
    │   └── db/migration/V1__schema.sql        # Unified Flyway PostgreSQL schema
    ├── src/test/java/com/hostelhub/           # JUnit 5, MockMvc & Mockito test suites
    └── pom.xml
```

---

## Getting Started & Configuration

### Prerequisites
- **Java Development Kit (JDK):** 21 or later
- **Node.js:** 20.x or later (with `npm`)
- **PostgreSQL:** 14 or later running on `localhost:5432`

### 1. Database & Secrets Setup (Never Committed to GitHub)
Create the PostgreSQL database:

```sql
CREATE DATABASE hostelhub;
```

Create a root `.env` file (gitignored via `.gitignore` `.env*`; never commit real credentials) based on `.env.example`:

```properties
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/hostelhub
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=YourPasswordHere
JWT_SECRET=your-256-bit-secret-key-here
VITE_API_BASE_URL=http://localhost:8080
```

[backend/src/main/resources/application.properties](backend/src/main/resources/application.properties) automatically imports `../.env` (and optional `application-local.properties`) via `spring.config.import` and supplies shared framework defaults:
- **Uploads location:** `hostelhub.uploads.location` (defaults to `${user.home}/.hostelhub/uploads`, override with `HOSTELHUB_UPLOADS_DIR`); max multipart upload size `10MB`.
- **Flyway:** Enabled (`spring.flyway.baseline-version=0`), running [V1__schema.sql](backend/src/main/resources/db/migration/V1__schema.sql) automatically on startup.

In `frontend/.env`, set:

```properties
VITE_API_BASE_URL=http://localhost:8080
```

### 2. Run the Backend
```powershell
cd backend
.\mvnw spring-boot:run
```
Starts on **`http://localhost:8080`**. To seed demo users on startup, enable the `dev` profile (`.\mvnw spring-boot:run "-Dspring-boot.run.profiles=dev"`).

### 3. Run the Frontend
```powershell
cd frontend
npm install
npm run dev
```
Starts on **`http://localhost:5173`** with `/api/*` proxied to port `8080`.

---

## Local Demo Credentials (`dev` Profile)

> **LOCAL DEVELOPMENT ONLY:** Demo account seeding runs **only** when the backend starts with Spring profile `dev` (`DemoDataSeeder`). It creates missing accounts without overwriting existing emails and associates demo owner/warden/student accounts with a seeded demo hostel. Override the password via `HOSTELHUB_DEMO_PASSWORD`.

| Role | Login Email | Default Password | Login / Access URL |
| :--- | :--- | :--- | :--- |
| **SUPER_ADMIN** | `superadmin@hostelhub.local` | `HostelHubDemo!2026` | `http://localhost:5173/superadmin` |
| **ROOM_OWNER** | `owner@hostelhub.local` | `HostelHubDemo!2026` | `http://localhost:5173/login` |
| **WARDEN** | `warden@hostelhub.local` | `HostelHubDemo!2026` | `http://localhost:5173/login` |
| **STUDENT** | `student@hostelhub.local` | `HostelHubDemo!2026` | `http://localhost:5173/login` |

- `SUPER_ADMIN` reviews owner onboarding requests at `/superadmin/owner-applications`.
- New self-registered owners hold `PENDING_OWNER` until approved by `SUPER_ADMIN`, at which point a `Hostel` is created/linked and their role is promoted to `ROOM_OWNER`.

---

## User Roles & RBAC Matrix

| Resource / Endpoint Scope | Guest | STUDENT / USER | PENDING_OWNER | WARDEN | ROOM_OWNER / OWNER | SUPER_ADMIN |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Public Discovery** (`/api/discovery/**`) | Read | Read | Read | Read | Read | Read |
| **Auth Login & Signup** (`/api/users/login`, `POST /api/users`) | Open | Open | Open | Open | Open | Open |
| **Public Reviews** (`GET /api/reviews/public`) | Read | Read | Read | Read | Read | Read |
| **Submit Review** (`POST /api/reviews`) | - | Yes | Yes | Yes | Yes | Yes |
| **Owner Onboarding** (`/api/owner/applications/**`) | - | Own App | Own App | - | Own App | All |
| **Owner Queue Decisions** (`/api/superadmin/owner-applications/**`) | - | - | - | - | - | Full |
| **Room Inventory** (`/api/rooms/**`, `/api/rooms/*/capacity/**`) | - | Read (Own) | - | CRUD (Own) | CRUD (Own) | CRUD (All) |
| **Room Moderation** (`/api/admin/rooms/**`) | - | - | - | - | - | Full |
| **Allocations & Occupants** (`/api/allocations/**`) | - | Own | - | CRUD (Own) | CRUD (Own) | CRUD (All) |
| **Enquiries & Proposals** (`/api/enquiries/**`) | - | Own | - | Own Hostel | Own Hostel | All |
| **Notifications & SSE** (`/api/notifications/**`) | - | Own | Own | Own | Own | Own |
| **Warden Management** (`/api/owner/wardens/**`) | - | - | - | - | Own Hostel | Full |
| **Banners & Review Moderation** (`/api/admin/banners/**`, `/api/admin/reviews/**`) | - | - | - | - | - | Full |
| **User Directory & Delete** (`/api/users/**`) | - | Self | Self | Self | Self | Full |

---

## Authentication & Route Protection

### Backend Endpoints & JWT Flow
- **Login (`POST /api/users/login`):** Validates BCrypt-hashed password via `UserService` and returns `LoginResponseDTO` (`token`, `id`, `name`, `email`, `phone`, `role`, `hostelId`).
- **Register (`POST /api/users`):** Creates a `STUDENT` (or `PENDING_OWNER` when registering as a prospective property owner); self-escalation to `SUPER_ADMIN` or `WARDEN` is rejected (`409` on duplicate email).
- **Stateless Bearer Validation:** `JwtAuthenticationFilter` validates `Authorization: Bearer <token>` (plus query-param token handshake for SSE `/api/notifications/stream`) and populates `SecurityContextHolder`. Missing/expired tokens return `401 Unauthorized`; cross-tenant or unauthorized role requests return `403 Forbidden`.

### Frontend Auth Persistence & Route Guards
- `AuthContext` stores the signed-in payload in `localStorage` under `'auth'`.
- [apiClient.ts](frontend/src/services/apiClient.ts) attaches `Authorization: Bearer <token>` on outgoing requests and clears stale `'auth'` state on `401 Unauthorized`.
- [AppRouter.tsx](frontend/src/routes/AppRouter.tsx) protects routes via:
  - `<GuestRoute />`: Redirects signed-in users away from `/login` and `/signup`.
  - `<ProtectedRoute />`: Redirects unauthenticated visitors to `/login` preserving `state.from`.
  - `<SuperAdminRoute />`: Restricts `/superadmin/**` routes strictly to `SUPER_ADMIN`.
  - `<RoleRoute />`: Directs `STUDENT`, `PENDING_OWNER`, `WARDEN`, and `ROOM_OWNER` users to their permitted workspace pages.

---

## Core Workflows & Functional Architecture

### 1. Owner Onboarding & Verification (`OwnerApplicationController`, `SuperAdminOwnerApplicationController`)
```mermaid
stateDiagram-v2
    [*] --> DRAFT : Pending owner initiates draft
    DRAFT --> SUBMITTED : Submits legal & property details + documents
    SUBMITTED --> CHANGES_REQUESTED : Super Admin selects fields/docs & requests changes
    CHANGES_REQUESTED --> OWNER_REPLIED : Applicant updates & replies
    OWNER_REPLIED --> CHANGES_REQUESTED : Super Admin requests further changes
    SUBMITTED --> APPROVED : Super Admin verifies & approves (role -> ROOM_OWNER)
    OWNER_REPLIED --> APPROVED : Super Admin verifies & approves (role -> ROOM_OWNER)
    SUBMITTED --> REJECTED : Super Admin rejects
    APPROVED --> SUSPENDED : Super Admin suspends property
```
- **Supported Uploads:** Room photos (`ROOM_PHOTO`) and legal KYC documents (`LEGAL_DOCUMENT` — **PDF, JPG, JPEG, PNG, WEBP up to 5 MB** stored under `${user.home}/.hostelhub/uploads/owner-applications/`).
- **Targeted Change Requests:** When selecting `REQUEST_CHANGES`, `SUPER_ADMIN` specifies exact fields/documents (`requestedFields`), and owner notifications highlight only the requested items.

### 2. Room Inventory, Moderation & Publication (`RoomController`, `AdminRoomController`)
- Supports single creation (`POST /api/rooms`) and transactional batch creation (`POST /api/rooms/batch`). `hostelId` is always derived from the authenticated tenant, never trusted from client bodies.
- Material edits to rent, capacity, or occupancy type on an `APPROVED` room automatically revert it to `DRAFT` / `UNPUBLISHED` until re-approved.
- `DiscoveryController` (`GET /api/discovery/rooms`) surfaces only rooms that are `AVAILABLE`, `occupiedBeds < capacity`, `APPROVED`, `PUBLISHED`, and belong to an approved hostel. Once beds reach full capacity, rooms automatically drop off public/home discovery.

### 3. Room & Bed Allocations (`AllocationController`)
- Supports `WHOLE_ROOM` allocations and per-bed (`BED`) allocations with automatic lowest-free-bed selection, conflict checks, deposit-paid toggles (`PATCH /api/allocations/{id}/deposit`), checkout (`CHECKED_OUT`), and cancellation (`CANCELLED`), keeping `occupiedBeds` and `RoomStatus` (`AVAILABLE`, `OCCUPIED`, `FULL`, `MAINTENANCE`) synchronized.

### 4. Enquiries, Rental Proposals & Admissions (`EnquiryController`)
- Students submit enquiries from discovery pages, exchange threaded messages (`enquiry_messages`), review versioned rental proposals (`rental_proposals`), upload ID verification documents, and confirm admissions (`room_allocations` creation).

---

## Database Schema & Non-Functional Requirements

All relational tables are defined in a single unified Flyway schema: [backend/src/main/resources/db/migration/V1__schema.sql](backend/src/main/resources/db/migration/V1__schema.sql).

### Relational Tables (14 Entities)
1. `hostels` — Verified hostel tenant profiles (`name`, `email`, `phone`, `address`).
2. `users` — Accounts (`name`, `email`, `password` BCrypt, `phone`, `role`, nullable `hostel_id`).
3. `rooms` — Room inventory, pricing (`rent_amount`, `deposit_amount`, `deposit_basis`), amenities, `occupied_beds`, `maintenance_beds`, `approval_status`, `publication_status`.
4. `owner_applications` — KYC/legal & property onboarding records (`pan_number`, `gst_number`, `requested_fields`, `status`).
5. `owner_application_photos` — Uploaded onboarding files (`storage_name`, `document_type`: `ROOM_PHOTO` / `LEGAL_DOCUMENT`, `content_type`, `size_bytes`).
6. `owner_application_history` — Immutable review/reply audit trail (`actor_id`, `action`, `message`).
7. `room_allocations` — Whole-room and bed-level tenancies (`allocation_type`, `bed_number`, agreed rent/deposit, `deposit_paid`, student ID doc fields).
8. `enquiries` — Student booking enquiries with negotiation rent/deposit snapshots and ID verification metadata.
9. `enquiry_messages` — Per-enquiry threaded chat and system events.
10. `rental_proposals` — Versioned structured rental/deposit offers per enquiry.
11. `room_capacity_adjustments` — Audited capacity and maintenance-bed adjustment logs.
12. `notifications` — User notifications with unread tracking and SSE push delivery.
13. `banners` — Scheduled homepage hero showcases ordered by `display_order`.
14. `platform_reviews` — User ratings (`1`–`5`) and moderated testimonials with optional `admin_response`.

> **Deletion Cascade Integrity:** User-owned onboarding records (`owner_applications`, `owner_application_photos`, `owner_application_history`), enquiries, proposals, capacity adjustments, and notifications cascade cleanly (`ON DELETE CASCADE`), while historical `room_allocations.user_id` and `platform_reviews.user_id` become `NULL` (`ON DELETE SET NULL`). `UserService.deleteUser` also cleans up stored upload files on disk.

### Non-Functional Targets & Security Controls
- **Passwords & Tokens:** BCrypt strength 10; stateless HMAC-SHA256 JWT (default 24h TTL); secrets injected exclusively via `.env` / environment variables.
- **Database Performance & Pooling:** HikariCP connection pooling, indexed lookup columns (`email`, `(room_number, hostel_id)`, `room_allocations(room_id, status, user_id)`, `enquiries`, `notifications(user_id, is_read)`, `banners`, `platform_reviews`).
- **Validation & Privacy:** Jakarta Validation (`@Valid`) on request DTOs; public discovery projections strip private occupant/internal review data.

---

## API Documentation (Swagger UI)

- **Swagger UI:** [`http://localhost:8080/swagger-ui.html`](http://localhost:8080/swagger-ui.html)
- **OpenAPI 3 Spec:** [`http://localhost:8080/v3/api-docs`](http://localhost:8080/v3/api-docs)

To invoke protected endpoints in Swagger UI:
1. Authenticate via `POST /api/users/login`.
2. Copy the returned `token`.
3. Click **Authorize** and paste the token (without adding a `Bearer ` prefix).

---

## Running Tests & Builds

### Backend Unit & Integration Tests
```powershell
cd backend
.\mvnw clean test "-DargLine=-Xmx512m"
```
Runs the full JUnit 5, MockMvc, and Mockito test suite (`95` tests covering controllers, security/JWT, tenant isolation, owner onboarding & upload storage, allocations, enquiries, capacity, notifications, banners, reviews, and user deletion).

### Frontend Typecheck & Production Build
```powershell
cd frontend
npm run build
```
Runs `tsc` typechecking and builds the production bundle into `frontend/dist/`.

---

## Asset Attributions & Roadmap

### Bundled Stock Photography (`frontend/src/assets/hostel/`)
Used strictly as illustrative placeholders (displayed room metadata comes live from the HostelHub API):
- `room-single.jpg` — `https://images.unsplash.com/photo-1611892440504-42a792e24d32`
- `room-shared.jpg` — `https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf`
- `room-premium.jpg` — `https://images.unsplash.com/photo-1616486338812-3dadae4b4ace`
- `room-deluxe.jpg` — `https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a`

### Future Product Roadmap
- Online payment gateway integration (Razorpay / Stripe) for monthly rent & deposits with PDF receipts
- Student maintenance ticketing and digital leave / night-out approvals
- Automated SMS / WhatsApp alerts and biometric / RFID attendance integration
