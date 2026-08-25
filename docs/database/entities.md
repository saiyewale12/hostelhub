# Entities Overview

This document provides a high‑level description of the primary domain entities that will be persisted in the HostelHub database. It is intended for developers, data architects, and analysts to understand the purpose of each entity without exposing concrete table definitions.

## 1. Tenant (Hostel)
- **What it represents:** A single hostel that subscribes to the SaaS platform.
- **Key properties:** `tenant_id`, `name`, `address`, `subscription_plan`, `time_zone`, `currency`, `branding_options`.
- **Why it exists:** Serves as the top‑level container for all other data, enabling multi‑tenant isolation and billing.

## 2. User
- **What it represents:** Staff members, managers, owners, or students who can authenticate to the system.
- **Key properties:** `user_id`, `tenant_id`, `email`, `hashed_password`, `role`, `status`, `last_login_at`.
- **Why it exists:** Provides authentication, authorization, and auditability of actions performed in the system.

## 3. Student (Resident)
- **What it represents:** An individual who lives in a hostel and uses the platform for bookings, payments, and communication.
- **Key properties:** `student_id`, `tenant_id`, `first_name`, `last_name`, `date_of_birth`, `contact_info`, `emergency_contact`, `profile_picture_url`, `status`.
- **Why it exists:** Core entity for occupancy, billing, complaints, and leave management.

## 4. Room
- **What it represents:** A physical space (room or dormitory) that can be allocated to students.
- **Key properties:** `room_id`, `tenant_id`, `room_number`, `room_type`, `capacity`, `price_per_night`, `features`, `status`.
- **Why it exists:** Drives the booking engine, occupancy calculations, and revenue generation.

## 5. Booking
- **What it represents:** The reservation of a room (or bed) for a student over a specific period.
- **Key properties:** `booking_id`, `tenant_id`, `student_id`, `room_id`, `check_in_date`, `check_out_date`, `status`, `total_amount`.
- **Why it exists:** Captures the lifecycle of a stay, enabling billing, reporting, and availability checks.

## 6. Payment
- **What it represents:** A financial transaction tied to a booking or fee.
- **Key properties:** `payment_id`, `booking_id`, `amount`, `currency`, `payment_method`, `status`, `processed_at`.
- **Why it exists:** Provides audit‑ready records for revenue, refunds, and compliance (PCI‑DSS).

## 7. Fee
- **What it represents:** Configurable charges (e.g., security deposit, laundry, late‑checkout) that can be applied to bookings or student accounts.
- **Key properties:** `fee_id`, `tenant_id`, `name`, `description`, `amount`, `recurrence`, `applicable_to`.
- **Why it exists:** Allows hostels to monetize auxiliary services and enforce policies.

## 8. Complaint
- **What it represents:** A grievance raised by a student or staff member.
- **Key properties:** `complaint_id`, `tenant_id`, `student_id`, `subject`, `description`, `status`, `created_at`, `resolved_at`, `resolution_notes`.
- **Why it exists:** Supports service‑quality tracking, compliance, and issue resolution workflows.

## 9. Notice
- **What it represents:** An announcement or information broadcast to a targeted audience within a hostel.
- **Key properties:** `notice_id`, `tenant_id`, `title`, `content`, `target_audience`, `published_at`, `expires_at`, `author_user_id`.
- **Why it exists:** Enables effective communication of policies, events, or emergency information.

## 10. LeaveRequest
- **What it represents:** A request by a student to be absent from the hostel for a defined period.
- **Key properties:** `leave_id`, `student_id`, `start_date`, `end_date`, `reason`, `status`, `approved_by_user_id`.
- **Why it exists:** Impacts occupancy reporting and fee calculations (e.g., pausing rent).

## 11. ReportSnapshot
- **What it represents:** Pre‑computed analytics data (occupancy, revenue, ADR, etc.) stored for fast UI retrieval.
- **Key properties:** `report_id`, `tenant_id`, `report_type`, `generated_at`, `payload` (JSON/BLOB).
- **Why it exists:** Improves performance for dashboards and scheduled reporting.

## 12. AuditLog
- **What it represents:** Immutable record of every data‑changing operation performed in the system.
- **Key properties:** `log_id`, `tenant_id`, `entity_type`, `entity_id`, `operation`, `performed_by_user_id`, `timestamp`, `payload_before`, `payload_after`.
- **Why it exists:** Satisfies regulatory requirements, supports forensic analysis, and aids debugging.

## 13. SecurityToken (Refresh Token)
- **What it represents:** Persistent token used to obtain new JWT access tokens.
- **Key properties:** `token_id`, `user_id`, `refresh_token_hash`, `issued_at`, `expires_at`, `revoked`.
- **Why it exists:** Enables secure long‑lived sessions while allowing immediate revocation.

---
*Document Owner:* **Database Architect** – maintains accuracy of the entity list as the product evolves.
