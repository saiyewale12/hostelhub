# HostelHub

> A modern, multi-tenant SaaS platform for student hostel and PG accommodation discovery, room allocation, transparent rental proposals, and real-time resident management.

---

## Overview

HostelHub connects students seeking verified accommodations with hostel owners and on-premise wardens. The platform replaces unorganized rental workflows with real-time vacancy tracking, transparent security deposit terms, proposal negotiations, document verification, and real-time push notifications.

---

## Key Features

### 🏢 Multi-Tenant Role-Based Architecture
* **Super Admin**: Company-level governance, reviews property onboarding applications, manages platform marketing banners, and oversees reviews.
* **Property Owner**: Manages hostel property profile, photos, room inventories, assigns wardens, and tracks occupants.
* **Warden**: Daily on-premise operations, manages bed allocations, responds to student enquiries, creates customized rental proposals, and verifies admissions.
* **Student**: Explores verified student hostels with real-time vacancy counts, submits room enquiries, negotiates proposals, uploads ID verification documents, and confirms admissions.

### ⚡ Real-Time Push Notifications (Server-Sent Events)
* Instant, zero-polling notifications via HTTP Server-Sent Events (`/api/notifications/stream`).
* Notifies students and owners immediately when enquiries receive replies, proposals are offered or accepted, and admission statuses update.

### 🛏️ Live Room & Bed Inventory Management
* Real-time tracking of capacity, occupied beds, and live vacant beds.
* Supports **Single**, **Double**, **Triple**, and **Dormitory/Shared** room configurations.
* Clear tracking of monthly rent, security deposit amounts, and refund terms.

### 💬 Enquiry & Discussion Threads
* In-app communication channel between students and property staff with unread indicators and status transitions (`PENDING`, `REPLIED`, `CLOSED`).

### 📑 Rental Proposal Negotiation & Admission
* Structured proposal workflow: Warden offers a customized proposal $\rightarrow$ Student reviews rent/deposit $\rightarrow$ Student accepts or requests revision $\rightarrow$ Instant admission confirmation.

---

## Tech Stack

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript 5.7, Vite 6 | Fast single-page application with Tailwind CSS and Lucide icons |
| **Backend** | Java 21, Spring Boot 3.4.1 | Production-ready RESTful API with layered architecture |
| **Security** | Spring Security & JWT | Stateless token authentication with SSE query-param handshake |
| **Database** | PostgreSQL, Flyway | Versioned database schema migrations (V1 through V5) |
| **Persistence** | Spring Data JPA, Hibernate, HikariCP | Connection pooling with optimized transaction boundaries |
| **API Docs** | Springdoc OpenAPI, Swagger UI | Interactive API documentation at `/swagger-ui.html` |

---

## Project Structure

```text
hostelhub/
├── frontend/                     # React 19 + TypeScript + Vite Single Page Application
│   ├── src/
│   │   ├── components/           # Reusable UI components (NotificationBell, CustomSelect, etc.)
│   │   ├── context/              # AuthContext & global state
│   │   ├── pages/                # Discovery, dashboards, and role-specific views
│   │   ├── services/             # Axios API service clients
│   │   └── types/                # TypeScript interfaces and DTOs
│   ├── package.json              # Frontend scripts & dependencies
│   ├── vite.config.js            # Single Vite configuration with /api backend proxy
│   └── tsconfig.json             # TypeScript compiler configuration
│
├── backend/                      # Spring Boot 3.4.1 REST API (Java 21)
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/hostelhub/
│   │   │   │   ├── config/       # OpenAPI, CORS, and Demo Seeder
│   │   │   │   ├── controller/   # REST endpoints (Discovery, Rooms, Enquiries, SSE)
│   │   │   │   ├── dto/          # Data Transfer Objects
│   │   │   │   ├── entity/       # JPA entities
│   │   │   │   ├── repository/   # Spring Data JPA repositories
│   │   │   │   ├── security/     # JWT authentication filter & security rules
│   │   │   │   └── service/      # Business logic, SSE streaming, document storage
│   │   │   └── resources/
│   │   │       ├── application.properties
│   │   │       └── db/migration/ # Flyway SQL migrations
│   │   └── test/                 # 80+ unit and integration tests
│   ├── pom.xml                   # Maven dependencies and build plugins
│   ├── mvnw & mvnw.cmd           # Maven wrapper binaries
│   └── DEMO_USER_CREDENTIALS.txt # Local test credentials
│
└── docs/                         # Architecture and SRS documentation
```

---

## Getting Started

### Prerequisites
* **Java Development Kit (JDK)**: Version 21 or later
* **Node.js**: Version 20.x or later (includes `npm`)
* **PostgreSQL**: Version 14 or later running on `localhost:5432`

---

### 1. Database Setup

Create a PostgreSQL database named `hostelhub`:

```sql
CREATE DATABASE hostelhub;
```

Optionally, configure your database credentials in `backend/src/main/resources/application-local.properties` (ignored by Git):

```properties
spring.datasource.username=postgres
spring.datasource.password=YourPasswordHere
jwt.secret=your-256-bit-secret-key-here
```

---

### 2. Run the Backend

Navigate to the `backend/` directory and start the Spring Boot application:

```bash
# Windows (PowerShell or CMD)
cd backend
.\mvnw spring-boot:run

# Linux / macOS
cd backend
./mvnw spring-boot:run
```

* The backend will start on **`http://localhost:8080`**.
* Flyway will automatically run database migrations on first startup.

---

### 3. Run the Frontend

In a separate terminal, navigate to the `frontend/` directory, install dependencies, and start the development server:

```bash
cd frontend
npm install
npm run dev
```

* The frontend application will be live at **`http://localhost:5173`**.
* API requests (`/api/*`) are automatically proxied to the backend at port 8080.

---

## Local Demo Credentials

When running with the default local profile, demo users are automatically seeded for testing:

| Role | Email | Password | Access Page |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@hostelhub.local` | `HostelHubDemo!2026` | `http://localhost:5173/superadmin` |
| **Property Owner** | `owner@hostelhub.local` | `HostelHubDemo!2026` | `http://localhost:5173/login` |
| **Resident Warden** | `warden@hostelhub.local` | `HostelHubDemo!2026` | `http://localhost:5173/login` |
| **Student** | `student@hostelhub.local` | `HostelHubDemo!2026` | `http://localhost:5173/login` |

---

## API Documentation (Swagger UI)

Interactive OpenAPI / Swagger documentation is built into the backend:

* **Swagger UI Explorer**: [`http://localhost:8080/swagger-ui.html`](http://localhost:8080/swagger-ui.html)
* **OpenAPI 3 JSON Spec**: [`http://localhost:8080/v3/api-docs`](http://localhost:8080/v3/api-docs)

To test protected endpoints in Swagger UI:
1. Log in via `POST /api/users/login` using one of the demo accounts above.
2. Copy the `token` string from the response.
3. Click the **Authorize** button in Swagger UI and paste the token (without `Bearer ` prefix).

---

## Running Tests

### Backend Unit & Integration Tests
```bash
cd backend
.\mvnw test
```
* Runs 83+ comprehensive tests including security tests, tenant isolation, allocation calculations, and SSE streaming verification.

### Frontend Production Build & Typecheck
```bash
cd frontend
npm run build
```
* Compiles TypeScript with zero emit errors and creates a production-ready bundle in `frontend/dist/`.
