# Database Requirements

*This document captures the non‑functional database requirements for the HostelHub SaaS platform.*

## Availability & Reliability
- **99.9 % uptime** for the primary PostgreSQL instance.
- Automatic fail‑over to a standby replica (using streaming replication).
- Daily automated backups with point‑in‑time recovery capability.

## Performance
- **Read latency ≤ 30 ms** for typical CRUD queries under normal load.
- **Write throughput** must support at least **500 writes / second** during peak booking periods.
- Indexes on tenant‑scoped columns (`tenant_id`, `room_id`, `booking_date`) to guarantee O(log N) lookups.

## Scalability
- Horizontal scaling via **read‑replicas** for reporting workloads.
- Schema designed for **multi‑tenant isolation** (shared schema with `tenant_id` foreign key on every table).
- Support for **partitioning** (e.g., by tenant or date) if data volume exceeds 10 M rows per table.

## Security & Compliance
- Data encrypted at rest using **AES‑256** (managed by the cloud provider).
- **TLS 1.3** for all client‑database connections.
- **GDPR**‑compliant data‑deletion workflow (hard delete on tenant request, soft delete for audit).
- Role‑based DB access: `app_user` with least‑privilege DML rights; `admin_user` for migrations/maintenance.

## Maintenance
- **Vacuum** and **ANALYZE** scheduled nightly.
- **Connection pooling** via HikariCP (max 30 connections per tenant).
- Schema migrations managed by **Flyway** (scripts live in `database/migrations/`).

## Monitoring
- Expose **pg_stat** metrics to Prometheus.
- Alert on replication lag > 5 seconds, disk usage > 80 %, or failed backups.

*Owner: Database Architect*.
