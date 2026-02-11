# docs/TECH.md
# OpsFlow Intake Dashboard — Technical Requirements

## 1) Architecture Overview
A simple full-stack app:
- **Web UI** (React + Vite) for Intake + Dashboard
- **API service** (Express) for CRUD + validation
- **SQLite DB** via Prisma for persistence
- **Docker Compose** for one-command startup and review

## 2) Tech Stack
### Frontend
- React + Vite + TypeScript
- UI: Tailwind (recommended) or Bootstrap
- Forms: React Hook Form
- Validation: Zod (client-side)
- Data fetching: Fetch API or Axios
- State: local component state + simple “refetch after mutation” approach (keep it minimal)

### Backend
- Node.js + Express + TypeScript
- Validation: Zod (server-side, required)
- ORM: Prisma
- DB: SQLite (persisted file)

### Testing
- API tests: Vitest + Supertest
- Minimum: 5–8 tests focused on validation and CRUD

## 3) Repository Layout (recommended)
opsflow/
  apps/
    web/
    api/
  docs/
    PRD.md
    TECH.md
  docker-compose.yml
  README.md