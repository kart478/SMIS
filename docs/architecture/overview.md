# Architecture overview

## Goals and boundaries

SMIS is a multi-tenant SaaS product for Ghanaian KG, primary, and JHS schools. The initial system is a modular monolith: one deployable REST API with clearly separated business modules, one web client, and one Expo client. The architecture leaves room for additional education levels and services without introducing premature microservices.

The API is the authority for authentication, validation, authorization, tenant scope, and business rules. Web and mobile clients consume the same documented REST API. Shared packages contain stable contracts and persistence tooling, not business authorization that could be bypassed by a client.

## Repository layout

```text
apps/
  api/                 NestJS REST API
  mobile/              React Native / Expo application
  web/                 Next.js application
packages/
  contracts/           Shared transport contracts
  database/            Prisma schema, migrations, and database tooling
docs/
  architecture/        System and database decisions
  api/                 REST conventions
  operations/          Local development and operational guidance
```

Use npm workspaces to manage the TypeScript monorepo. Dependencies should be added to the workspace that owns their use. Cross-workspace imports must use explicit package exports rather than reaching into another workspace's source tree.

The current frontend prototype routes and component boundaries are described in the [frontend experience guide](./frontend.md).

## Modular monolith

The API is divided by domain boundaries: identity and access, schools, people and admissions, academics, teaching operations, finance, communications, reporting, and platform administration. Modules own their application services, input/output DTOs, persistence access, authorization checks, and tests. Modules must not query another module's tables directly; use a documented service boundary.

Keep external integrations behind adapters. Payment gateways are out of scope for the initial finance release. File storage is S3-compatible and must issue short-lived, authorized access rather than public object URLs.

## Tenant isolation

School-owned data has a non-null `schoolId` (UUID) and is only accessed through an authenticated school membership. A user's identity is global; roles are assigned per school membership, so one user may have different roles at different schools. Platform super-administrator access is distinct from school roles and must be explicitly authorized and audited.

Tenant context is resolved server-side from the authenticated identity and selected active membership, never trusted from a body or query parameter alone. Every read, update, and delete is scoped to that tenant. Every relationship between school-owned records must enforce same-school ownership, preferably with composite unique keys and foreign keys that include `schoolId`. Add PostgreSQL row-level security as defense in depth after application-level tenant scoping is established; test policies and connection-pool context reset behavior before relying on them.

Tenant isolation is a release-blocking property. Integration tests must create at least two schools and prove that users cannot enumerate, read, modify, or associate records across school boundaries, including through nested relations and identifier guessing.

## Database strategy

PostgreSQL is the source of truth; Prisma schema and checked-in migrations define schema evolution. Use UUID identifiers for externally referenced entities, explicit foreign-key actions, and indexes for tenant-scoped lookups. Keep each migration small, reviewed, and forward-only in normal deployment; define backup and restore procedures before production launch.

Start with schools, global users, school memberships, and platform-level authorization. Add module entities in their delivery phases, always including school ownership where applicable. Enforce referential integrity in PostgreSQL as well as validating requests in NestJS. Do not rely on client-side filters for data separation.

Represent currency amounts as fixed-precision decimal values and record currency explicitly where values may cross configuration boundaries; never use floating point for money. Keep financial events auditable and model corrections as reversals/adjustments rather than rewriting confirmed payment history. Store timestamps consistently in UTC and format dates, numbers, and GHS amounts for Ghanaian users at the presentation boundary. Academic terms and grading schemes are school-configurable; three terms are the default, not an immutable constraint.

## Security and privacy

Apply least-privilege role permissions on every protected API operation. Hash passwords with a modern adaptive password hashing algorithm, use secure session/token lifecycle controls, validate and normalize inputs, rate-limit sensitive endpoints, and return non-sensitive errors. Record high-value administrative and financial actions in append-only audit events.

Treat children's personal data as sensitive. Collect only data necessary for school operations, restrict access by role and relationship, use secure file access, define retention and deletion workflows, and document breach response and data-subject handling. Review the design against Ghana's Data Protection Act, 2012 (Act 843) before production. Secrets belong in environment-specific secret management, never source control.

## API conventions

The API is REST/JSON under a versioned prefix (`/api/v1`). Use DTO validation at the boundary, consistent error response shapes, pagination for collections, and explicit status codes. Document endpoints using OpenAPI. See [REST API conventions](../api/conventions.md).

## Delivery phases

1. **Foundation:** Monorepo, environment conventions, CI, coding standards, architecture and API conventions.
2. **Identity and school onboarding:** Authentication, sessions, school creation, memberships, role permissions, and tenant-isolation tests.
3. **School setup and academics:** Academic years/terms, classes, streams, subjects, configurable grading schemes, staff, students, guardians, and enrollments.
4. **Teaching operations:** Attendance, timetables, homework, assessments, grading, and printable reports.
5. **Finance:** Fee structures, assignments, invoices, manual payments, receipts, balances, and financial reports; no gateway integration.
6. **Communication and portals:** Announcements and role-appropriate parent, student, and teacher experiences.
7. **Administration and reporting:** Platform administration, audit logs, school settings, and analytics.
8. **Mobile and production readiness:** Expo application integration, accessibility and performance review, security testing, backup/recovery exercises, deployment documentation, and release checks.

Each phase is scoped, implemented, tested, and documented before dependent work proceeds. Tenant isolation, access control, input validation, and auditability are cross-cutting acceptance requirements from the start.
