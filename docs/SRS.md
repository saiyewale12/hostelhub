# Software Requirements Specification (SRS)
## HostelHub SaaS Platform

**Document Version:** 1.0.0  
**Status:** Active / Production Baseline  
**Date:** October 2026  
**Document Owner:** Product Management & System Architecture  
**Target Audience:** Product Owners, System Architects, Backend/Frontend Engineers, QA Teams, Security Auditors, and DevOps Leads

---

## Document Revision History

| Version | Date | Author / Contributor | Description of Changes |
| :--- | :--- | :--- | :--- |
| **0.1.0** | September 2026 | Product Owner | Initial project placeholder and high-level scope outline. |
| **0.5.0** | October 2026 | Architecture Team | Drafted tenant data models, initial REST controllers, and authentication flows. |
| **1.0.0** | October 2026 | Full Stack Engineering & Product Teams | **Comprehensive Baseline SRS** capturing all implemented and verified platform capabilities: multi-role RBAC, owner onboarding & verification pipeline, room lifecycle & moderation, whole-room and bed allocations, warden management, public discovery, hero banners, and platform reviews. |

---

## Table of Contents

1. [Introduction](#1-introduction)
   - 1.1 [Purpose](#11-purpose)
   - 1.2 [Document Conventions](#12-document-conventions)
   - 1.3 [Intended Audience & Reading Suggestions](#13-intended-audience--reading-suggestions)
   - 1.4 [Product Scope & Value Proposition](#14-product-scope--value-proposition)
   - 1.5 [Definitions, Acronyms, and Abbreviations](#15-definitions-acronyms-and-abbreviations)
   - 1.6 [References](#16-references)
2. [Overall Description](#2-overall-description)
   - 2.1 [Product Perspective & Topology](#21-product-perspective--topology)
   - 2.2 [System Architecture Diagram](#22-system-architecture-diagram)
   - 2.3 [User Classes and Personas](#23-user-classes-and-personas)
   - 2.4 [Role-Based Access Control (RBAC) Matrix](#24-role-based-access-control-rbac-matrix)
   - 2.5 [Operating Environment & Technology Stack](#25-operating-environment--technology-stack)
   - 2.6 [Design and Implementation Constraints](#26-design-and-implementation-constraints)
   - 2.7 [Assumptions and Dependencies](#27-assumptions-and-dependencies)
3. [System Features & Functional Requirements](#3-system-features--functional-requirements)
   - 3.1 [Authentication, Identity & Session Security (AUTH)](#31-authentication-identity--session-security-auth)
   - 3.2 [Multi-Tenant Hostel & Property Governance (HOSTEL)](#32-multi-tenant-hostel--property-governance-hostel)
   - 3.3 [Owner Onboarding & Property Verification Lifecycle (ONBOARD)](#33-owner-onboarding--property-verification-lifecycle-onboard)
   - 3.4 [Room Inventory & Batch Configuration (ROOM)](#34-room-inventory--batch-configuration-room)
   - 3.5 [Room Moderation, Approval & Publishing Workflow (MOD)](#35-room-moderation-approval--publishing-workflow-mod)
   - 3.6 [Room Tenancy & Bed Allocation Engine (ALLOC)](#36-room-tenancy--bed-allocation-engine-alloc)
   - 3.7 [Warden Delegation & Staff Management (WARDEN)](#37-warden-delegation--staff-management-warden)
   - 3.8 [Public Discovery & Student Exploration Engine (DISCOVERY)](#38-public-discovery--student-exploration-engine-discovery)
   - 3.9 [Homepage Hero Showcase & Banner Management (BANNER)](#39-homepage-hero-showcase--banner-management-banner)
   - 3.10 [Platform Reviews, Ratings & Moderation (REVIEW)](#310-platform-reviews-ratings--moderation-review)
   - 3.11 [Company Super-Admin Portal & System Operations (GOV)](#311-company-super-admin-portal--system-operations-gov)
4. [External Interface Requirements](#4-external-interface-requirements)
   - 4.1 [User Interfaces (UI/UX)](#41-user-interfaces-uiux)
   - 4.2 [Hardware Interfaces](#42-hardware-interfaces)
   - 4.3 [Software Interfaces](#43-software-interfaces)
   - 4.4 [Communications & Network Interfaces](#44-communications--network-interfaces)
5. [Non-Functional Requirements (NFRs)](#5-non-functional-requirements-nfrs)
   - 5.1 [Performance & Latency](#51-performance--latency)
   - 5.2 [Reliability, Availability & Recovery](#52-reliability-availability--recovery)
   - 5.3 [Scalability & Multi-Tenant Isolation](#53-scalability--multi-tenant-isolation)
   - 5.4 [Security, Data Protection & Secrets Handling](#54-security-data-protection--secrets-handling)
   - 5.5 [Maintainability, Testability & Code Quality](#55-maintainability-testability--code-quality)
   - 5.6 [Compliance & Auditability](#56-compliance--auditability)
6. [Data Architecture & State Transition Models](#6-data-architecture--state-transition-models)
   - 6.1 [Relational Database Schema & Entities](#61-relational-database-schema--entities)
   - 6.2 [Entity Statecharts & Lifecycles](#62-entity-statecharts--lifecycles)
7. [Verification, Testing & Acceptance Criteria](#7-verification-testing--acceptance-criteria)
   - 7.1 [Automated Backend Test Suites](#71-automated-backend-test-suites)
   - 7.2 [Frontend Route Guards & Client-Side Verification](#72-frontend-route-guards--client-side-verification)
8. [Traceability Matrix & Future Roadmap](#8-traceability-matrix--future-roadmap)
   - 8.1 [Requirements to Code Artifact Traceability Matrix](#81-requirements-to-code-artifact-traceability-matrix)
   - 8.2 [Product Evolution Roadmap](#82-product-evolution-roadmap)

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional, behavioral, architectural, and non-functional requirements for the **HostelHub** Software-as-a-Service (SaaS) platform. It provides a definitive single source of truth for all current platform implementations, security specifications, data models, and operational expectations.

### 1.2 Document Conventions
- This specification follows the **IEEE 830 / ISO/IEC/IEEE 29148** requirements standard.
- Requirement priorities and mandates follow **RFC 2119**:
  - **MUST** / **SHALL**: Absolute requirement for system compliance and release readiness.
  - **SHOULD** / **RECOMMENDED**: Strong design preference; valid exceptions may exist under defined constraints.
  - **MAY** / **OPTIONAL**: Permitted optional behavior or extensible feature.
- Identifiers follow module-based prefixes:
  - `FR-AUTH-xxx` (Authentication & Security)
  - `FR-HOSTEL-xxx` (Hostel Management)
  - `FR-ONBOARD-xxx` (Owner Onboarding & KYC)
  - `FR-ROOM-xxx` (Room Inventory)
  - `FR-MOD-xxx` (Room Moderation & Publication)
  - `FR-ALLOC-xxx` (Allocations & Tenancy)
  - `FR-WRD-xxx` (Warden Management)
  - `FR-DISC-xxx` (Public Discovery)
  - `FR-BNR-xxx` (Marketing Banners)
  - `FR-REV-xxx` (Platform Reviews)
  - `NFR-xxx` (Non-Functional Requirements)

### 1.3 Intended Audience & Reading Suggestions
- **Developers & Engineers:** Focus on Section 2 (Architecture & RBAC), Section 3 (System Features & Endpoints), Section 5 (NFRs), and Section 6 (Data Models).
- **QA Engineers & Testers:** Focus on Section 3 (Requirements), Section 6.2 (State Transitions), and Section 7 (Acceptance & Test Suites).
- **System Architects & Security Auditors:** Review Section 2.4 (RBAC Matrix), Section 3.1 (JWT Security), Section 5.4 (Data Protection), and Section 6.1 (Schema Design).
- **Product Owners & Business Stakeholders:** Review Section 1.4 (Scope), Section 2.3 (Personas), and Section 8.2 (Roadmap).

### 1.4 Product Scope & Value Proposition
**HostelHub** is a modern, cloud-native, multi-tenant SaaS platform built to revolutionize student accommodation and hostel operations. Historically, hostel owners relied on manual ledgers, unverified listings, disjointed room bookings, and fragmented communication.

**HostelHub solves this by providing:**
1. **Trust & Quality Verification:** An end-to-end KYC onboarding pipeline for property owners with legal document validation and photo evidence before listings go live.
2. **Multi-Tenant Operational Automation:** Complete isolation between independent hostels while running on a cost-effective, unified infrastructure.
3. **Flexible Room & Bed Tenancy Engine:** Support for single, double, triple, and quad rooms, as well as whole-room vs. individual bed allocations with granular deposit and rent tracking.
4. **Delegated Administration:** Secure role separation allowing owners to hire and assign wardens to manage check-ins, occupant records, and room statuses without granting access to billing or financial ownership.
5. **Frictionless Discovery:** A high-performance public portal for students to find verified, real-time available accommodations with zero upfront login friction.

### 1.5 Definitions, Acronyms, and Abbreviations
- **ADR:** Average Daily Rate.
- **BCrypt:** Adaptive key derivation function used for cryptographic password hashing.
- **DTO:** Data Transfer Object (used for decoupled API request/response contracts).
- **Flyway:** Open-source database migration engine for version-controlled schema evolution.
- **HikariCP:** High-performance JDBC connection pool.
- **JPA:** Java Persistence API / Jakarta Persistence.
- **JWT:** JSON Web Token (RFC 7519) signed via HMAC-SHA256.
- **KYC:** Know Your Customer / Property Legal Verification.
- **OpenAPI / Swagger:** Industry-standard machine-readable interface definition for RESTful APIs.
- **RBAC:** Role-Based Access Control.
- **SaaS:** Software as a Service.
- **SPA:** Single Page Application (React + Vite).
- **Tenant:** An individual hostel property subscribed to the platform with partitioned data.

### 1.6 References
1. [AUTHENTICATION.md](file:///d:/Development/hostelhub/docs/AUTHENTICATION.md) – Authentication architecture, endpoints, and client interception flow.
2. [database-requirements.md](file:///d:/Development/hostelhub/docs/database/database-requirements.md) – Non-functional database benchmarks, reliability, and scaling targets.
3. [entities.md](file:///d:/Development/hostelhub/docs/database/entities.md) – High-level domain entity overview.
4. [DEMO_USER_CREDENTIALS.txt](file:///d:/Development/hostelhub/backend/DEMO_USER_CREDENTIALS.txt) – Local development seeded test credentials.
5. [HELP.md](file:///d:/Development/hostelhub/backend/HELP.md) – Backend developer guide and OpenAPI tooling.
6. IEEE Std 830-1998 / ISO/IEC/IEEE 29148:2018 – Standard for Software Requirements Specifications.

---

## 2. Overall Description

### 2.1 Product Perspective & Topology
HostelHub operates as a decoupled, multi-tier web application structured into:
- **Client Layer (SPA):** React 18 with TypeScript, Vite build toolchain, Tailwind CSS, and centralized Axios interceptors for authenticated API communications.
- **Application & API Layer:** Java 21 LTS with Spring Boot 3.4.1, Spring MVC REST controllers, Spring Security 6 stateless filter chain, and Spring Data JPA.
- **Database & Storage Layer:** PostgreSQL relational database with Flyway schema migration tracking and local file-system image storage for onboarding KYC photos.

```
       +-----------------------------------------------------------+
       |                  Web Clients & Browsers                   |
       |  (Public Visitors, Students, Owners, Wardens, Super-Admin)|
       +-----------------------------+-----------------------------+
                                     |
                         HTTPS / TLS 1.3 / REST
                           Authorization: Bearer <JWT>
                                     v
       +-----------------------------------------------------------+
       |                 Spring Boot 3.4.1 Backend                 |
       |  +-----------------------------------------------------+  |
       |  |  Security Filter Chain (CORS, CSRF-off, JWT Filter)  |  |
       |  +---------------------------+-------------------------+  |
       |                              |                            |
       |  +---------------------------v-------------------------+  |
       |  | REST Controllers (Discovery, Auth, Room, Alloc, etc)|  |
       |  +---------------------------+-------------------------+  |
       |                              |                            |
       |  +---------------------------v-------------------------+  |
       |  | Service Layer (Validation, Tenant Scoping, Logic)   |  |
       |  +---------------------------+-------------------------+  |
       |                              |                            |
       |  +---------------------------v-------------------------+  |
       |  | Spring Data JPA Repositories / Hibernate ORM        |  |
       |  +---------------------------+-------------------------+  |
       +------------------------------|----------------------------+
                                      |
                      +---------------+---------------+
                      |                               |
                      v                               v
       +------------------------------+  +-------------------------+
       |   PostgreSQL 14+ Database    |  | Local / Cloud Storage   |
       | (Multi-tenant shared schema, |  | (KYC photos, room       |
       |  Flyway migrations V1..V3)   |  |  images, banners)       |
       +------------------------------+  +-------------------------+
```

### 2.2 System Architecture Diagram
```mermaid
graph TD
    Client["Client Browser (React SPA)"] -->|Public REST /api/discovery| PublicAPI["Public Discovery APIs"]
    Client -->|Auth POST /api/users/login| AuthAPI["Auth Controller"]
    Client -->|Bearer JWT Header| SecFilter["JwtAuthenticationFilter"]

    SecFilter -->|Validate & Populate SecurityContext| Dispatcher["Spring MVC Dispatcher"]

    Dispatcher --> OwnerApp["OwnerApplicationController"]
    Dispatcher --> SuperAdmin["SuperAdminOwnerApplicationController"]
    Dispatcher --> RoomCtrl["RoomController / AdminRoomController"]
    Dispatcher --> AllocCtrl["AllocationController"]
    Dispatcher --> WardenCtrl["OwnerWardenController"]
    Dispatcher --> BannerCtrl["BannerController"]
    Dispatcher --> ReviewCtrl["PlatformReviewController"]

    OwnerApp --> Storage["OwnerApplicationPhotoStorage (Disk/Cloud)"]
    OwnerApp --> DB[(PostgreSQL Database)]
    RoomCtrl --> DB
    AllocCtrl --> DB
    WardenCtrl --> DB
    BannerCtrl --> DB
    ReviewCtrl --> DB
```

### 2.3 User Classes and Personas

1. **Unauthenticated Public Visitor / Prospective Student (`GUEST`):**
   - Discovers hostels and rooms without an account.
   - Filters rooms by rent, capacity, occupancy, and amenities.
   - Views approved platform reviews and marketing banners.
   - Can register for an account as a Student or sign up as an Owner.

2. **Student / Resident (`STUDENT` / `USER`):**
   - Authenticated student resident.
   - Searches accommodations and tracks allocations.
   - Submits verified platform reviews and ratings (1–5 stars).
   - Can initiate a property onboarding application to convert their account to a Property Owner.

3. **Property Owner (`OWNER` / `ROOM_OWNER`):**
   - Subscribes to the SaaS platform to operate one or more hostel properties.
   - Completes business verification (PAN, GST, Business Registration, photo proofs).
   - Creates, configures, and manages room inventory, occupancy types, and pricing.
   - Submits rooms for company approval and manages room publication states.
   - Allocates whole rooms or specific beds to occupants, tracks deposits, and conducts check-outs.
   - Hires, creates, and dismisses wardens for their specific hostel.

4. **Warden (`WARDEN`):**
   - On-the-ground operational staff appointed by a Hostel Owner.
   - Bound strictly to a single hostel tenant.
   - Manages day-to-day room status (Available, Occupied, Maintenance).
   - Manages occupant allocations, bed check-ins, check-outs, and deposit status.
   - *Restricted:* Cannot alter property ownership, cannot view cross-tenant data, cannot approve company listings.

5. **Company Super-Administrator (`SUPER_ADMIN` / `ADMIN`):**
   - Company-level administrative authority operating from the `/superadmin` portal.
   - Oversees all hostels, users, and room inventories.
   - Evaluates owner onboarding applications (Approve, Request Changes, Reject, Suspend).
   - Moderates submitted room listings before they appear in public search.
   - Curates and schedules homepage promotional banners.
   - Moderates student feedback and platform reviews, publishing approved testimonials with official replies.

### 2.4 Role-Based Access Control (RBAC) Matrix

| Resource / Endpoint Scope | Public / Guest | STUDENT / USER | WARDEN | OWNER / ROOM_OWNER | SUPER_ADMIN / ADMIN |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Public Discovery** (`/api/discovery/**`) | Read-Only | Read-Only | Read-Only | Read-Only | Read-Only |
| **Auth Login & Signup** (`/api/users/login`, `POST /api/users`) | Full Access | Full Access | Full Access | Full Access | Full Access |
| **Public Reviews View** (`/api/reviews/public`) | Read-Only | Read-Only | Read-Only | Read-Only | Read-Only |
| **Review Submission** (`POST /api/reviews`) | ❌ | Full Access | Full Access | Full Access | Full Access |
| **Review Moderation** (`/api/admin/reviews/**`) | ❌ | ❌ | ❌ | ❌ | Full Access |
| **Owner Onboarding Submission** (`/api/owner/applications/**`) | ❌ | Create / Edit Own | ❌ | Create / Edit Own | Full Access |
| **Owner Applications Decision Queue** (`/api/superadmin/owner-applications/**`) | ❌ | ❌ | ❌ | ❌ | Full Access |
| **Room Inventory Management** (`/api/rooms/**`) | ❌ | Read (Own Hostel) | CRUD (Own Hostel) | CRUD (Own Hostel) | CRUD (All Hostels) |
| **Room Moderation Decisions** (`/api/admin/rooms/**`) | ❌ | ❌ | ❌ | ❌ | Full Access |
| **Room Allocations & Occupants** (`/api/allocations/**`) | ❌ | ❌ | CRUD (Own Hostel) | CRUD (Own Hostel) | CRUD (All Hostels) |
| **Warden Account Management** (`/api/owner/wardens/**`) | ❌ | ❌ | ❌ | Manage (Own Hostel)| Full Access |
| **Promotional Banners** (`/api/admin/banners/**`) | ❌ | ❌ | ❌ | ❌ | Full Access |
| **Hostel Profile Creation** (`POST /api/hostels`) | ❌ | ❌ | ❌ | ❌ | Full Access |
| **Hostel Profile Read** (`GET /api/hostels/**`) | ❌ | Read | Read (Own) | Read (Own) | Read (All) |
| **User Directory & Deletions** (`/api/users/**`) | ❌ | ❌ | ❌ | ❌ | Full Access |

### 2.5 Operating Environment & Technology Stack

#### 2.5.1 Backend Environment
- **Runtime:** Java 21 LTS (OpenJDK 21).
- **Core Framework:** Spring Boot 3.4.1.
- **Security:** Spring Security 6 with stateless `SecurityFilterChain`.
- **JWT Cryptography:** `io.jsonwebtoken:jjwt-api:0.12.6` (HMAC-SHA256).
- **Database Access:** Spring Data JPA with Hibernate 6 ORM.
- **Database Engine:** PostgreSQL 14+ (tested on PostgreSQL 15 & 16).
- **Connection Pool:** HikariCP with optimized pooling.
- **Schema Migrations:** Flyway 10 (`flyway-core`, `flyway-database-postgresql`).
- **Validation:** Jakarta Validation / Hibernate Validator (`spring-boot-starter-validation`).
- **API Documentation:** Springdoc OpenAPI 2.8.6 (`springdoc-openapi-starter-webmvc-ui`).
- **Dev Mode / Seeder:** Spring Profile `dev` with automatic seeding of demo accounts.

#### 2.5.2 Frontend Environment
- **Runtime & Bundler:** Node.js 18+ / Vite 5 / TypeScript 5.
- **UI Framework:** React 18 (SPA).
- **Styling:** Tailwind CSS 3.4 + Custom Brand Theme (`brand-theme.css`, `index.css`).
- **Routing:** React Router DOM v6 (`createBrowserRouter`) with granular role route guards (`SuperAdminRoute`, `RoleRoute`, `ProtectedRoute`, `GuestRoute`).
- **HTTP Client:** Axios with centralized request/response interceptors.
- **Icons:** Lucide React.

#### 2.5.3 Infrastructure & File Storage
- **File Upload Storage:** Local file system with configurable storage location via `hostelhub.uploads.location` / `HOSTELHUB_UPLOADS_DIR` (defaults to `${user.home}/.hostelhub/uploads`).
- **Deployment Capability:** Standalone JAR execution or containerized Docker execution via `deployment/docker/`.

### 2.6 Design and Implementation Constraints
1. **Multi-Tenant Data Scoping:** Every user record, room, allocation, and warden is bound to a `hostel_id`. The application layer MUST enforce that queries are tenant-scoped based on the authenticated JWT subject.
2. **Stateless Authentication:** The backend maintains no HTTP session state (`SessionCreationPolicy.STATELESS`). All authentication relies exclusively on signed JWTs transmitted via the `Authorization: Bearer <token>` HTTP header.
3. **No Direct Role Escalation:** Public registration (`POST /api/users`) MUST NEVER permit users to self-assign privileged roles (`OWNER`, `WARDEN`, `SUPER_ADMIN`). Public registrations default to `STUDENT` or `USER`.
4. **CORS Enforcement:** The backend CORS configuration permits requests strictly from configured origin domains (`http://localhost:5173` in local development).
5. **Data Protection & Passwords:** All user passwords MUST be hashed with BCrypt before storage; plain-text passwords must never be logged or persisted.

### 2.7 Assumptions and Dependencies
- PostgreSQL database is accessible on network port 5432 with configured credentials.
- Client browser supports modern ECMAScript standards and localStorage APIs.
- Clock synchronization across servers (NTP) to prevent false JWT expiration.

---

## 3. System Features & Functional Requirements

### 3.1 Authentication, Identity & Session Security (AUTH)

#### Description
Provides secure user registration, credential verification, JWT issuance, token filtering, and client-side session management.

#### Functional Requirements
- **FR-AUTH-001 (Public Registration):** The system MUST provide an endpoint (`POST /api/users`) allowing users to register with name, email, phone, and password. The system MUST assign role `STUDENT` (or `USER`) and reject any attempt to pass privileged roles.
- **FR-AUTH-002 (Duplicate Email Prevention):** The system MUST enforce email uniqueness across all users; duplicate registration attempts MUST return HTTP 409 Conflict.
- **FR-AUTH-003 (Password Hashing):** All passwords MUST be hashed using BCrypt key derivation before persistence.
- **FR-AUTH-004 (JWT Authentication):** The system MUST expose `POST /api/users/login` accepting email and password. Upon validation, the system MUST return a signed JWT token containing the user ID, email, role, and expiration timestamp.
- **FR-AUTH-005 (Stateless Bearer Filter):** Every request to protected API routes MUST be evaluated by `JwtAuthenticationFilter`. Invalid, expired, or missing tokens MUST result in HTTP 401 Unauthorized.
- **FR-AUTH-006 (Client Token Interception):** The frontend Axios client (`apiClient.ts`) MUST automatically inject `Authorization: Bearer <token>` from browser `localStorage` on all outgoing requests and automatically purge credentials on HTTP 401 responses.
- **FR-AUTH-007 (Route Protection & Redirection):** The frontend router MUST enforce:
  - `<GuestRoute>`: Redirects logged-in users to `/dashboard`.
  - `<ProtectedRoute>`: Redirects unauthenticated users to `/login` preserving intended destination in navigation state.
  - `<SuperAdminRoute>`: Redirects non-admin users to role-appropriate workspaces.
  - `<RoleRoute>`: Enforces access restrictions for `OWNER`, `WARDEN`, and `STUDENT` roles.

---

### 3.2 Multi-Tenant Hostel & Property Governance (HOSTEL)

#### Description
Manages top-level tenant boundaries, enabling multiple hostel properties to run on the platform in complete isolation.

#### Functional Requirements
- **FR-HOSTEL-001 (Hostel Entity):** The system MUST maintain hostel records containing `id`, `name`, `email`, `phone`, and `address`.
- **FR-HOSTEL-002 (Tenant Scoping):** All operational records (rooms, allocations, wardens) MUST reference a foreign key `hostel_id`.
- **FR-HOSTEL-003 (Cross-Tenant Rejection):** If a user attempts to view, update, or delete records belonging to another hostel, the system MUST reject the operation with HTTP 403 Forbidden.
- **FR-HOSTEL-004 (Hostel Creation by Admin):** The system MUST restrict hostel creation (`POST /api/hostels`) to company administrators (`SUPER_ADMIN`, `ADMIN`).

---

### 3.3 Owner Onboarding & Property Verification Lifecycle (ONBOARD)

#### Description
Provides a comprehensive KYC and property verification pipeline allowing individuals or students to submit property onboarding applications, upload proof photographs, exchange review feedback with company administrators, and gain property owner rights upon verification.

#### Functional Requirements
- **FR-ONBOARD-001 (Draft Creation):** Authenticated users (including Students) MUST be able to initiate a property onboarding application draft (`POST /api/owner/applications`), pre-populating contact details from their profile.
- **FR-ONBOARD-002 (KYC & Business Data Capture):** The application draft MUST capture:
  - Personal Details: Name, Email, Phone.
  - Business/Legal Details: Legal Entity Name, PAN Number (capitalized), Business Registration Number, GST Number (capitalized).
  - Property Details: Property Name, Address Line, Locality, City, State, Pin Code.
- **FR-ONBOARD-003 (Photo Proof Uploads):** Applicants MUST be able to upload multiple photo proofs (`POST /api/owner/applications/{id}/photos`) with multipart verification, MIME validation, and persistent file storage.
- **FR-ONBOARD-004 (Draft Submission):** Applicants MUST explicitly submit the application (`POST /api/owner/applications/{id}/submit`). Submission MUST validate that all legal and property fields are non-empty and transition status to `SUBMITTED`.
- **FR-ONBOARD-005 (Super Admin Decision Pipeline):** Super Admins MUST be able to review pending applications (`GET /api/superadmin/owner-applications`) and issue decisions (`POST /api/superadmin/owner-applications/{id}/decision`):
  - `APPROVE`: Verifies property, creates a new `Hostel` tenant record if not already existing, assigns the hostel to the applicant, elevates the applicant's role to `ROOM_OWNER`, and marks the application `APPROVED`.
  - `REQUEST_CHANGES`: Transitions application to `CHANGES_REQUESTED` and records mandatory feedback.
  - `REJECT`: Transitions application to `REJECTED` with an audit reason.
  - `SUSPEND`: Temporarily suspends property operational rights.
- **FR-ONBOARD-006 (Owner Review Replies):** When changes are requested, the applicant MUST be able to update application fields and send an explanatory reply (`POST /api/owner/applications/{id}/reply`), which transitions the status to `OWNER_REPLIED` and notifies the admin review queue.
- **FR-ONBOARD-007 (Audit History Trail):** The system MUST maintain an immutable audit trail (`OwnerApplicationReview`) of every state transition, review note, and applicant response with timestamps and actor identities.

---

### 3.4 Room Inventory & Batch Configuration (ROOM)

#### Description
Enables hostel owners and wardens to maintain comprehensive room inventories, configure pricing, track bed capacities, and generate rooms individually or in batches.

#### Functional Requirements
- **FR-ROOM-001 (Room Entity Attributes):** Each room MUST record:
  - `roomNumber` (unique per hostel)
  - `floor` (integer)
  - `capacity` (total beds, integer ≥ 1)
  - `occupiedBeds` (currently allocated beds, integer ≥ 0)
  - `status` (`AVAILABLE`, `OCCUPIED`, `FULL`, `MAINTENANCE`, `RESERVED`)
  - `occupancyType` (`1P`, `2P`, `3P`, `4P`)
  - `roomTypeName` (e.g. Deluxe AC, Standard Non-AC)
  - `rentAmount` (numeric decimal)
  - `depositAmount` (numeric decimal)
  - `currency` (defaults to `INR`)
  - `depositBasis` (`PER_BED`, `PER_ROOM`, `PER_OCCUPANT`)
  - `amenities` (comma-delimited or text descriptors)
  - `description` (long text)
  - `imageUrl` (photo reference URL)
- **FR-ROOM-002 (Unique Room Numbering):** The system MUST reject duplicate room numbers within the same hostel with HTTP 409 Conflict (`existsByRoomNumberAndHostelId`).
- **FR-ROOM-003 (Batch Creation Engine):** Owners MUST be able to create multiple rooms in a single transaction (`POST /api/rooms/batch` or `physicalQuantity > 1` in `POST /api/rooms`):
  - With explicit room number list: Validates array length matches requested quantity.
  - With automatic sequence: Generates incremental room identifiers (e.g., `101-1`, `101-2`, `101-3`).
- **FR-ROOM-004 (Tenant Ownership Injection):** Room creation MUST NEVER accept `hostelId` from the client request body; the hostel association MUST be derived strictly from the authenticated user's token.
- **FR-ROOM-005 (Maintenance Protection):** Rooms marked as `MAINTENANCE` MUST be blocked from new bed or room allocations.

---

### 3.5 Room Moderation, Approval & Publishing Workflow (MOD)

#### Description
Enforces quality control over room listings before they appear in public search results.

#### Functional Requirements
- **FR-MOD-001 (Approval Lifecycle):** Rooms MUST progress through approval states: `DRAFT` -> `SUBMITTED` -> `APPROVED` (or `REJECTED`).
- **FR-MOD-002 (Publication Lifecycle):** Rooms MUST progress through publication states: `UNPUBLISHED` <-> `PUBLISHED`.
- **FR-MOD-003 (Submission for Review):** Owners MUST be able to submit draft rooms for company moderation via `POST /api/rooms/{id}/submit`.
- **FR-MOD-004 (Admin Moderation):** Super Admins MUST be able to:
  - View all submitted rooms pending review (`GET /api/admin/rooms/pending`).
  - Approve a room (`POST /api/admin/rooms/{id}/approve`), transitioning status to `APPROVED`.
  - Reject a room (`POST /api/admin/rooms/{id}/reject`) with a mandatory rejection explanation.
- **FR-MOD-005 (Publishing Control):** Owners MAY only publish rooms that have reached `approvalStatus == APPROVED`. Attempting to publish an unapproved room MUST return HTTP 409 Conflict.
- **FR-MOD-006 (Material Change Safety Invariant):** If an owner alters rent amount, capacity, or occupancy type on an approved room, the system MUST automatically revert the room to `approvalStatus = DRAFT` and `publicationStatus = UNPUBLISHED`, requiring administrative re-approval before it can be published again.

---

### 3.6 Room Tenancy & Bed Allocation Engine (ALLOC)

#### Description
Drives physical bed allocations, occupant check-ins, check-outs, deposit tracking, and live vacancy calculations.

#### Functional Requirements
- **FR-ALLOC-001 (Dual Allocation Types):** The system MUST support two allocation modes:
  1. `WHOLE_ROOM`: Allocates all beds in the room to an occupant/group in one booking.
  2. `BED`: Allocates an individual bed slot (1 to capacity) within a shared room.
- **FR-ALLOC-002 (Whole-Room Conflicts):** The system MUST reject a `WHOLE_ROOM` allocation if any active bed allocation exists in the room. It MUST also reject individual bed allocations if a `WHOLE_ROOM` allocation is currently active.
- **FR-ALLOC-003 (Bed Assignment Logic):**
  - If a specific `bedNumber` is provided, the system MUST verify that the bed number is within range `[1..capacity]` and not actively occupied.
  - If no `bedNumber` is provided, the system MUST automatically find and assign the lowest unoccupied bed index.
- **FR-ALLOC-004 (Capacity & Status Invariants):**
  - Upon active bed allocation, `occupiedBeds` MUST increment by 1.
  - If `occupiedBeds == capacity`, room status MUST transition to `FULL`.
  - If `0 < occupiedBeds < capacity`, room status MUST transition to `OCCUPIED`.
  - If `occupiedBeds == 0`, room status MUST transition to `AVAILABLE`.
- **FR-ALLOC-005 (Occupant Metadata):** Each allocation MUST capture occupant name, optional email, phone, check-in date, scheduled check-out date, agreed rent amount, agreed deposit amount, and currency.
- **FR-ALLOC-006 (Deposit Tracking):** Owners and wardens MUST be able to toggle whether the occupant's security deposit has been paid via `PATCH /api/allocations/{id}/deposit`.
- **FR-ALLOC-007 (Checkout & Cancellation):**
  - Checkout (`POST /api/allocations/{id}/checkout`): Transitions status to `CHECKED_OUT`, decrements `occupiedBeds`, and updates room status.
  - Cancellation (`POST /api/allocations/{id}/cancel`): Transitions status to `CANCELLED`, releases the bed slot, and recalculates room capacity.

---

### 3.7 Warden Delegation & Staff Management (WARDEN)

#### Description
Allows hostel owners to create and manage operational staff accounts without granting company-level or owner-level financial access.

#### Functional Requirements
- **FR-WRD-001 (Warden Creation):** Owners MUST be able to create warden accounts (`POST /api/owner/wardens`) specifying name, email, phone, and temporary password.
- **FR-WRD-002 (Hostel Binding):** The created warden MUST be automatically and immutably assigned to the authenticated owner's `hostelId` with role `WARDEN`.
- **FR-WRD-003 (Warden Listing):** Owners MUST be able to view all wardens currently assigned to their hostel (`GET /api/owner/wardens`).
- **FR-WRD-004 (Warden Dismissal):** Owners MUST be able to delete a warden account (`DELETE /api/owner/wardens/{id}`). The system MUST verify that the target user is indeed a warden and belongs to the owner's hostel.
- **FR-WRD-005 (Warden Capabilities):** Wardens MUST have operational permissions to manage rooms and allocations within their assigned hostel, but MUST NOT have access to owner property applications or warden creation endpoints.

---

### 3.8 Public Discovery & Student Exploration Engine (DISCOVERY)

#### Description
Provides high-performance, privacy-safe read models for prospective students to discover hostels and browse available rooms without logging in.

#### Functional Requirements
- **FR-DISC-001 (Public Hostel Directory):** `GET /api/discovery/hostels` MUST return all active hostels whose owner application is `APPROVED`.
- **FR-DISC-002 (Public Available Rooms):** `GET /api/discovery/rooms` MUST return rooms satisfying ALL of the following criteria:
  1. `status == RoomStatus.AVAILABLE`
  2. `occupiedBeds < capacity`
  3. `approvalStatus == RoomApprovalStatus.APPROVED`
  4. `publicationStatus == RoomPublicationStatus.PUBLISHED`
  5. Associated hostel's owner application is `APPROVED`.
- **FR-DISC-003 (Privacy-Preserving Projections):** Discovery endpoints MUST return public DTO records (`HostelListing`, `RoomListing`) omitting internal notes, administrative rejection reasons, and occupant details.
- **FR-DISC-004 (Search & Filter Interface):** The frontend discovery page (`/rooms`, `/hostels`) MUST allow filtering by:
  - Location / Hostel Name
  - Maximum monthly rent
  - Occupancy type (1P, 2P, 3P, 4P)
  - Amenities (WiFi, AC, Attached Bath, Study Table, Mess, Laundry)
  - Floor number.

---

### 3.9 Homepage Hero Showcase & Banner Management (BANNER)

#### Description
Provides marketing showcases on the landing page controlled by company administrators.

#### Functional Requirements
- **FR-BNR-001 (Banner Attributes):** Banners MUST record `title`, `description`, `imageUrl`, `destinationUrl`, `displayOrder`, `active` (boolean), `startDate`, and `endDate`.
- **FR-BNR-002 (Public Banner Feed):** `GET /api/discovery/banners` MUST return active banners sorted by `displayOrder` ascending.
- **FR-BNR-003 (Admin Banner Management):** Super Admins MUST be able to create (`POST /api/admin/banners`), update (`PUT /api/admin/banners/{id}`), toggle active state (`POST /api/admin/banners/{id}/toggle`), and delete banners (`DELETE /api/admin/banners/{id}`).
- **FR-BNR-004 (Frontend Showcase):** The frontend homepage MUST present active banners in an interactive, responsive hero carousel.

---

### 3.10 Platform Reviews, Ratings & Moderation (REVIEW)

#### Description
Enables authenticated users to share feedback and testimonials, which are moderated by company administrators before public display.

#### Functional Requirements
- **FR-REV-001 (Review Submission):** Authenticated users (Students, Residents, Owners) MUST be able to submit a platform review (`POST /api/reviews`) specifying author name, star rating (integer 1 to 5), and feedback text. The initial status MUST be `PENDING`.
- **FR-REV-002 (Public Approved Testimonials):** `GET /api/reviews/public` MUST return only reviews where `status == APPROVED`.
- **FR-REV-003 (Admin Moderation Queue):** Super Admins MUST be able to inspect all reviews (`GET /api/admin/reviews`) and execute moderation decisions (`POST /api/admin/reviews/{id}/moderate`):
  - Approve or Reject the review.
  - Optionally append an official company reply (`adminResponse`).

---

### 3.11 Company Super-Admin Portal & System Operations (GOV)

#### Description
Provides centralized management tools for company leadership to monitor platform health, manage users, and enforce governance.

#### Functional Requirements
- **FR-GOV-001 (Dedicated Admin Console):** The frontend router MUST provide a protected `/superadmin` workspace for users with role `SUPER_ADMIN` or `ADMIN`.
- **FR-GOV-002 (User Directory Oversight):** Super Admins MUST be able to list (`GET /api/users`), inspect (`GET /api/users/{id}`), and delete (`DELETE /api/users/{id}`) user records across the entire platform.
- **FR-GOV-003 (System Health Check):** The backend MUST expose an unauthenticated health check endpoint (`GET /api/health`) returning operational status and timestamp.
- **FR-GOV-004 (Interactive API Documentation):** The backend MUST expose Springdoc Swagger UI at `/swagger-ui.html` and OpenAPI JSON at `/v3/api-docs` with JWT Bearer authorization support for interactive testing.

---

## 4. External Interface Requirements

### 4.1 User Interfaces (UI/UX)
- **Design Language:** Modern, premium aesthetic with curated color palettes (slate, indigo, violet, emerald), subtle gradients, glassmorphic cards, and micro-interactions.
- **Responsive Layouts:** Full support for mobile (≥ 375px), tablet (≥ 768px), and desktop (≥ 1280px) viewports using Tailwind CSS breakpoints.
- **Accessibility:** Semantic HTML5 elements (`<header>`, `<main>`, `<nav>`, `<section>`), appropriate ARIA attributes for modal dialogues, and color contrast compliance (WCAG 2.1 AA target).
- **Navigation Architecture:**
  - Public Navbar: Logo, Navigation links (Home, Hostels, Rooms, Features, About), Search bar, and Login/Register CTA.
  - Main Dashboard Layout (`DashboardLayout.tsx`): Persistent sidebar, top header with user profile badge, role-customized navigation links, and logout trigger.
  - Admin Portal Layout: Dedicated company styling for Super Admin management tasks.

### 4.2 Hardware Interfaces
- **Client Devices:** Any modern device with an HTML5-compliant browser.
- **Server Deployment:** Standard Linux/Windows x86_64 or ARM64 servers with minimum 2 vCPUs and 2 GB RAM (tested for lightweight, low-resource deployment).

### 4.3 Software Interfaces
- **Database:** PostgreSQL 14 or higher via standard JDBC driver (`org.postgresql:postgresql:42.7.4`).
- **File System:** Local POSIX/Windows filesystem access for KYC photo uploads.
- **API Spec:** OpenAPI 3.0 via `springdoc-openapi-starter-webmvc-ui:2.8.6`.

### 4.4 Communications & Network Interfaces
- **Protocol:** HTTP/1.1 and HTTP/2 over TLS 1.3 / HTTPS.
- **Payload Format:** `application/json` for standard REST payloads; `multipart/form-data` for photo uploads.
- **Authentication Headers:** Standard RFC 6750 Bearer Token format:
  ```http
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  ```
- **Cross-Origin Resource Sharing (CORS):** Centralized CORS filter permitting configured origins with allowed methods: `GET, POST, PUT, DELETE, PATCH, OPTIONS`.

---

## 5. Non-Functional Requirements (NFRs)

### 5.1 Performance & Latency
- **NFR-PERF-001 (Read Latency):** Typical read operations on rooms, hostels, banners, and user profiles MUST complete with a server-side latency of **≤ 30 ms** under standard load.
- **NFR-PERF-002 (Write Throughput):** The database and connection pool MUST support at least **500 concurrent writes/second** during peak academic admission and booking periods.
- **NFR-PERF-003 (Database Indexing):** Database indexes MUST exist on high-frequency lookup columns:
  - `users(email)`
  - `rooms(room_number, hostel_id)`
  - `room_allocations(room_id, status)`
  - `banners(active, display_order)`
  - `platform_reviews(status)`.

### 5.2 Reliability, Availability & Recovery
- **NFR-REL-001 (Uptime Target):** System availability target of **99.9% uptime** during operational hours.
- **NFR-REL-002 (Connection Pooling):** Database connections MUST be managed by HikariCP with connection timeouts and maximum pool size tuned to host resources (default max 30).
- **NFR-REL-003 (Schema Integrity):** All database structural modifications MUST be executed via versioned, immutable Flyway migration scripts (`src/main/resources/db/migration/`).

### 5.3 Scalability & Multi-Tenant Isolation
- **NFR-SCAL-001 (Shared Schema Multi-Tenancy):** The database architecture uses a shared-schema, tenant-discriminator pattern (`hostel_id`). The system MUST enforce tenant boundaries at the repository and service layers.
- **NFR-SCAL-002 (Horizontal Read Scaling):** Public discovery queries (`DiscoveryController`) MUST remain read-only and cacheable, enabling seamless redirection to PostgreSQL read-replicas as traffic scales.

### 5.4 Security, Data Protection & Secrets Handling
- **NFR-SEC-001 (Password Encryption):** Plaintext passwords MUST NEVER be stored. Passwords MUST be encrypted using BCrypt with default strength 10.
- **NFR-SEC-002 (JWT Signing & Expiration):** JWT tokens MUST be signed with HMAC-SHA256 using a securely configured secret key (`jwt.secret`). Tokens MUST expire after a configurable TTL (default 24 hours / 86,400,000 ms).
- **NFR-SEC-003 (Input Validation & Injection Prevention):** All controller endpoints MUST validate incoming DTOs using Jakarta Validation annotations (`@Valid`, `@NotBlank`, `@Email`, `@Min`, `@Max`). Database queries MUST use parameterized JPA/Hibernate queries to prevent SQL injection.
- **NFR-SEC-004 (Environment Variable Secrets):** Secrets (database passwords, JWT secret keys) MUST be injectables via environment variables or `.env` files and MUST NOT be committed in plaintext to version control.

### 5.5 Maintainability, Testability & Code Quality
- **NFR-MAINT-001 (Automated Test Coverage):** Core business services, tenant isolation rules, and security endpoints MUST have automated test suites (JUnit 5 + MockMvc + Mockito).
- **NFR-MAINT-002 (Decoupled Layering):** The codebase MUST strictly enforce separation of concerns across Entities, Repositories, Services, DTOs, and Controllers.

### 5.6 Compliance & Auditability
- **NFR-COMP-001 (Immutable Audit Logs):** Owner application reviews, status decisions, and changes requested MUST be immutably recorded in `owner_application_reviews`.
- **NFR-COMP-002 (Privacy & GDPR Readiness):** Discovery listings MUST NOT expose resident personal details (names, phone numbers, emails). Deletion workflows for user data MUST support tenant privacy requests.

---

## 6. Data Architecture & State Transition Models

### 6.1 Relational Database Schema & Entities

```
+----------------------------------------------------------------------------------------------------+
|                                      HOSTELHUB ENTITY MODEL                                        |
+----------------------------------------------------------------------------------------------------+

   +------------------------+                     +------------------------+
   |        hostels         | 1                 * |         users          |
   +------------------------+--------------------<+------------------------+
   | id (PK)                |                     | id (PK)                |
   | name                   |                     | name                   |
   | email                  |                     | email (UNIQUE)         |
   | phone                  |                     | password (BCrypt)      |
   | address                |                     | phone                  |
   +-----------+------------+                     | role                   |
               |                                  | hostel_id (FK, NULL)   |
               | 1                                +-----------+------------+
               |                                              | 1
               |                                              |
               | *                                            | *
   +-----------v------------+                     +-----------v------------+
   |         rooms          |                     |   owner_applications   |
   +------------------------+                     +------------------------+
   | id (PK)                |                     | id (PK)                |
   | hostel_id (FK)         |                     | owner_id (FK)          |
   | room_number            |                     | legal_name, pan, gst   |
   | floor, capacity        |                     | property_name, address |
   | occupied_beds          |                     | status                 |
   | status                 |                     +-----------+------------+
   | occupancy_type         |                                 | 1
   | rent_amount, deposit   |                                 |
   | approval_status        |               +-----------------+-----------------+
   | publication_status     |             * |                                 * |
   +-----------+------------+   +-----------v------------+      +-----------v------------+
               | 1              | owner_app_photos       |      | owner_app_reviews      |
               |                +------------------------+      +------------------------+
               | *              | id (PK)                |      | id (PK)                |
   +-----------v------------+   | application_id (FK)    |      | application_id (FK)    |
   |    room_allocations    |   | original_name          |      | reviewer_user_id (FK)  |
   +------------------------+   | storage_name           |      | action, notes          |
   | id (PK)                |   | content_type, size     |      | created_at             |
   | room_id (FK)           |   +------------------------+      +------------------------+
   | allocation_type        |
   | bed_number             |   +------------------------+      +------------------------+
   | occupant_name, email   |   |        banners         |      |    platform_reviews    |
   | check_in, check_out    |   +------------------------+      +------------------------+
   | status                 |   | id (PK)                |      | id (PK)                |
   | agreed_rent, deposit   |   | title, description     |      | user_id (FK, NULL)     |
   | deposit_paid           |   | image_url, dest_url    |      | author_name, rating    |
   +------------------------+   | display_order, active  |      | feedback, status       |
                                +------------------------+      | admin_response         |
                                                                +------------------------+
```

### 6.2 Entity Statecharts & Lifecycles

#### 6.2.1 Owner Onboarding Application Lifecycle
```mermaid
stateDiagram-v2
    [*] --> DRAFT : User starts application
    DRAFT --> SUBMITTED : User submits completed form & photos
    SUBMITTED --> CHANGES_REQUESTED : Admin requests revisions
    CHANGES_REQUESTED --> OWNER_REPLIED : Owner updates & submits reply
    OWNER_REPLIED --> CHANGES_REQUESTED : Admin requests more revisions
    SUBMITTED --> APPROVED : Admin verifies & approves
    OWNER_REPLIED --> APPROVED : Admin verifies & approves
    SUBMITTED --> REJECTED : Admin rejects
    APPROVED --> SUSPENDED : Admin suspends
    APPROVED --> [*]
    REJECTED --> [*]
```

#### 6.2.2 Room Moderation & Publication Lifecycle
```mermaid
stateDiagram-v2
    [*] --> DRAFT : Owner creates room (draft mode)
    [*] --> APPROVED : Owner creates room (immediate default)
    DRAFT --> SUBMITTED : Owner submits room
    SUBMITTED --> APPROVED : Super Admin approves
    SUBMITTED --> REJECTED : Super Admin rejects with reason
    REJECTED --> SUBMITTED : Owner fixes & re-submits
    APPROVED --> PUBLISHED : Owner publishes room
    PUBLISHED --> UNPUBLISHED : Owner unpublishes
    UNPUBLISHED --> PUBLISHED : Owner re-publishes
    APPROVED --> DRAFT : Material change (rent/capacity altered)
    PUBLISHED --> DRAFT : Material change (auto-unpublishes & reverts)
```

#### 6.2.3 Room Allocation & Tenancy Lifecycle
```mermaid
stateDiagram-v2
    [*] --> ACTIVE : Bed/Room allocated to resident
    ACTIVE --> CHECKED_OUT : Resident departs (normal checkout)
    ACTIVE --> CANCELLED : Booking cancelled
    CHECKED_OUT --> [*]
    CANCELLED --> [*]
```

#### 6.2.4 Platform Review Moderation Lifecycle
```mermaid
stateDiagram-v2
    [*] --> PENDING : Student submits rating & review
    PENDING --> APPROVED : Super Admin approves (appears on public site)
    PENDING --> REJECTED : Super Admin rejects
    APPROVED --> [*]
    REJECTED --> [*]
```

---

## 7. Verification, Testing & Acceptance Criteria

### 7.1 Automated Backend Test Suites
The platform repository includes dedicated, passing test suites verifying critical architectural invariants:

1. **Tenant Isolation Verification (`TenantIsolationTest.java`):**
   - Asserts that authenticated users from Hostel A can view/update their own data (HTTP 200).
   - Asserts that requests targeting Hostel B from an authenticated user of Hostel A are blocked with **HTTP 403 Forbidden**.
   - Asserts cross-tenant updates and deletions are strictly prevented.

2. **Security & Route Protection Tests (`SecurityConfigTest.java`):**
   - Validates that unauthenticated requests to protected endpoints return **HTTP 401 Unauthorized**.
   - Validates role-based restrictions (e.g., student attempting to access owner/admin endpoints receives **HTTP 403 Forbidden**).
   - Validates that public discovery routes (`/api/discovery/**`, `/api/health`, `/api/users/login`) are accessible without tokens.

3. **Owner Onboarding Security Tests (`OwnerOnboardingSecurityTest.java`):**
   - Verifies draft creation, photo upload boundaries, and applicant review replies.
   - Verifies that only `SUPER_ADMIN` can execute decisions (`/api/superadmin/owner-applications/{id}/decision`).

4. **Allocation Engine Tests (`AllocationServiceTest.java`):**
   - Verifies whole-room allocation blocking concurrent bed allocations.
   - Verifies bed slot auto-assignment and prevents double-booking of bed numbers.
   - Verifies room capacity recalculations on check-in, check-out, and cancellation.

5. **Room Management Tests (`RoomControllerTest.java`):**
   - Verifies single and batch room creation.
   - Verifies unique room number enforcement within a hostel.
   - Verifies material change reversion to draft.

6. **Banner & Review Service Tests (`BannerServiceTest.java`, `PlatformReviewServiceTest.java`):**
   - Verifies banner sorting, active filtering, and display toggling.
   - Verifies review submission, moderation transitions, and public filtering.

### 7.2 Frontend Route Guards & Client-Side Verification
- `GuestRoute.tsx`: Verifies that authenticated tokens trigger automatic redirection to the dashboard workspace.
- `ProtectedRoute.tsx`: Verifies that missing tokens redirect the user to `/login` with target path preserved.
- `SuperAdminRoute.tsx`: Ensures standard users are locked out of `/superadmin` and redirected to their home portal.
- `RoleRoute.tsx`: Dynamically redirects authenticated users to their specific workspace (`/owner`, `/warden`, `/student`).

---

## 8. Traceability Matrix & Future Roadmap

### 8.1 Requirements to Code Artifact Traceability Matrix

| Requirement ID | Backend Controller / Service | Frontend Page / Component | Test Suite Artifact |
| :--- | :--- | :--- | :--- |
| **FR-AUTH-xxx** | `UserController`, `JwtService`, `SecurityConfig` | `LoginPage`, `SignUpPage`, `AuthContext` | `SecurityConfigTest`, `UserServiceTest` |
| **FR-HOSTEL-xxx** | `HostelController`, `HostelService` | `HostelsPage`, `HostelDetailsPage` | `HostelControllerTest`, `TenantIsolationTest` |
| **FR-ONBOARD-xxx** | `OwnerApplicationController`, `SuperAdminOwnerApplicationController` | `OwnerOnboardingPage`, `SuperAdminOwnerApplicationsPage` | `OwnerOnboardingSecurityTest` |
| **FR-ROOM-xxx** | `RoomController`, `RoomService` | `RoomsPage` | `RoomControllerTest` |
| **FR-MOD-xxx** | `AdminRoomController`, `RoomService` | `AdminRoomsPage` | `RoomControllerTest` |
| **FR-ALLOC-xxx** | `AllocationController`, `AllocationService` | `OwnerOccupantsPage` | `AllocationServiceTest` |
| **FR-WRD-xxx** | `OwnerWardenController` | `OwnerWardensPage` | `OwnerWardenControllerTest` |
| **FR-DISC-xxx** | `DiscoveryController` | `HomePage`, `HostelsPage`, `RoomsPage` | Integration verified via MockMvc |
| **FR-BNR-xxx** | `BannerController`, `BannerService` | `HomePage`, `AdminBannersPage` | `BannerServiceTest` |
| **FR-REV-xxx** | `PlatformReviewController`, `PlatformReviewService` | `HomePage`, `AdminReviewsPage` | `PlatformReviewServiceTest` |
| **FR-GOV-xxx** | `SuperAdminOwnerApplicationController`, `HealthController` | `AdminDashboardPage`, `UsersPage` | `SecurityConfigTest` |

### 8.2 Product Evolution Roadmap

```
+-----------------------------------------------------------------------------------+
|                        HOSTELHUB STRATEGIC PRODUCT ROADMAP                         |
+-----------------------------------------------------------------------------------+

   PHASE 1: Core Foundation [CURRENT BASELINE - COMPLETED]
   --------------------------------------------------------
   [x] Multi-tenant database architecture & Flyway migrations
   [x] Stateless JWT authentication & role-based access control
   [x] Owner onboarding, KYC document verification & company approval queue
   [x] Room configuration, batch generator, moderation & publishing
   [x] Whole-room and bed-wise allocation engine with deposit tracking
   [x] Warden management delegation
   [x] Public discovery engine, marketing banners & platform reviews

   PHASE 2: Financial Automation & Payments [PLANNED]
   --------------------------------------------------
   [ ] Integrated payment gateway (Razorpay / Stripe) for rent & deposit collection
   [ ] Automated monthly rent invoice generation & PDF receipts
   [ ] Late fee calculation engine & automatic reminder notifications

   PHASE 3: Student Experience & Resident Operations [PLANNED]
   -----------------------------------------------------------
   [ ] Student maintenance complaints and grievance ticketing workflow
   [ ] Digital student leave requests & night-out pass approvals
   [ ] Mess & meal preference tracking

   PHASE 4: Communications & Hardware Integrations [EXPLORATORY]
   -------------------------------------------------------------
   [ ] Automated SMS and WhatsApp notifications (Twilio / Gupshup)
   [ ] Biometric / RFID turnstile hardware integration for automated attendance
   [ ] Native mobile application (React Native / Flutter) for iOS and Android
```

---

*End of Software Requirements Specification (SRS).*  
*Approved by System Architecture and Product Management.*
