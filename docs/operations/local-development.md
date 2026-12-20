# Local development

## Requirements

- Node.js 22.15 or newer and npm 11.21.3 or newer
- PostgreSQL for database-backed development

The repository uses npm workspaces. Run workspace scripts from the repository root to keep dependency resolution consistent.
The npm minimum also ensures the repository's explicit lifecycle-script allowlist is respected during installs.

## Environment configuration

Copy `.env.example` to `.env` for local development and replace placeholders with local-only values. `.env` is ignored by Git. Never commit production credentials or reuse production secrets in a local environment.

Database-backed modules will use `DATABASE_URL` for PostgreSQL. Object-storage variables are placeholders for the later file-storage integration; storage is not configured by this foundation phase.

## Validation

Run `npm run format:check`, `npm run typecheck`, `npm test`, and `npm run build` from the repository root. Before merging a phase, run these checks and verify its documented acceptance criteria.

The database workspace generates its Prisma Client during `npm run build`. Use `npm run db:validate --workspace @smis/database` to validate the schema directly, and `npm run db:deploy --workspace @smis/database` only when intentionally applying checked-in migrations to a configured database.

## Production operations (planned)

Before commercial deployment, document environment-specific secret management, database migration execution, encrypted backup schedules, restore drills, monitoring/alerting, incident response, and data retention. This foundation phase does not configure production infrastructure.
