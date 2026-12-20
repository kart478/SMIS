# SMIS

A multi-school management information system for Ghanaian schools. The repository is a TypeScript npm-workspaces monorepo containing the web client, REST API, Expo mobile client, and shared data/contracts packages.

## Status

The repository foundation is established. The web app includes the welcome page, interactive onboarding tour, a clearly labeled login prototype, role-specific workspaces, and a client-only student admissions and management prototype. Student workflow changes stay in browser state and are not production authentication, persistence, or authorization.

## Prerequisites

- Node.js 22.15 or newer
- npm 11.21.3 or newer
- PostgreSQL (required when database-backed modules are introduced)

## Getting started

1. Copy `.env.example` to `.env` and set local values.
2. Install dependencies with `npm install`.
3. Use workspace scripts from the repository root, for example `npm run build`.

The project intentionally does not commit credentials. See `docs/operations/local-development.md` for local configuration and `docs/architecture/overview.md` for architecture and database decisions.

See the [frontend experience guide](docs/architecture/frontend.md) for current routes, components, and prototype boundaries.

## Development phases

See the [architecture overview](docs/architecture/overview.md#delivery-phases) for the approved phased delivery sequence.
