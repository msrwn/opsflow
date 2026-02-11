# OpsFlow Intake Dashboard

A lightweight internal tool for capturing operational requests and triaging them quickly via a shared dashboard.

- **[Project Description](docs/PRD.md)** - Detailed product requirements and feature specifications
- **[Tech Stack](docs/TECH.md)** - Architecture overview and technology choices

## Demo

[Watch the demo video](https://github.com/user-attachments/assets/aa4edef7-e7fd-40e5-a75f-968de0f846f6
)

## Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm
 - Docker (for Milestone 6)

### Setup

1. **Install dependencies for both apps:**
   ```bash
   cd apps/api && npm install
   cd ../web && npm install
   ```

2. **Set up the database:**
   ```bash
   cd apps/api
   npx prisma generate
   npx prisma migrate dev
   ```

3. **Start the API server:**
   ```bash
   cd apps/api
   npm run dev
   ```
   The API will run on `http://localhost:8000`

4. **Start the web app (in a new terminal):**
   ```bash
   cd apps/web
   npm run dev
   ```
   The web app will run on `http://localhost:5173`

5. **Access the dashboard:**
   Open `http://localhost:5173` in your browser.

## Project Structure

```
opsflow/
├── apps/
│   ├── api/          # Express API server
│   └── web/          # React frontend
└── docs/             # Documentation
```

## Development

### API Endpoints

- `GET /api/health` - Health check
- `GET /api/requests` - Get all requests
- `POST /api/requests` - Create a request
- `PATCH /api/requests/:id` - Update a request
- `DELETE /api/requests/:id` - Delete a request

### Running Tests

```bash
cd apps/api
npm test
```

## Docker (one-command run)

After completing Milestone 6, you can run the full stack with Docker:

```bash
docker-compose up --build
```

This will:
- Build and start the API service on `http://localhost:8000`
- Build and start the web app on `http://localhost:5173` (served from port 4173 in the container)
- Persist the SQLite database in a Docker volume (`db-data`)

To run from a clean state:

```bash
docker-compose down -v
docker-compose up --build
```

### Docker Notes

- The web container uses `VITE_API_URL=http://api:8000`, so it talks to the API by **service name** (`api`), not `localhost`.
- The SQLite database file is stored under `/app/prisma` in the API container and backed by the `db-data` volume, so data persists across container restarts.

## Environment Variables

### API (.env in apps/api/)
```
DATABASE_URL="file:./dev.db"
PORT=8000
```

### Web (optional .env in apps/web/)
```
VITE_API_URL=http://localhost:8000  # Only needed for production/Docker
```

## Testing

See `TEST_CHECKLIST.md` for a comprehensive testing checklist.

### Quick Manual Test

1. **Start both servers:**
   ```bash
   # Terminal 1: API
   cd apps/api
   npm run dev

   # Terminal 2: Web
   cd apps/web
   npm run dev
   ```

2. **Test the application:**
   - Open `http://localhost:5173` in your browser
   - Click "Create Request" button
   - Fill out the intake form and submit
   - Verify request appears in dashboard
   - Test inline status/priority updates
   - Test edit functionality
   - Test delete functionality

### API Testing (using curl)

```bash
# Health check
curl http://localhost:8000/api/health

# Create request
curl -X POST http://localhost:8000/api/requests \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Request","type":"Bug","priority":"High","requestedBy":"Test User"}'

# Get all requests
curl http://localhost:8000/api/requests

# Update request (replace {id} with actual ID)
curl -X PATCH http://localhost:8000/api/requests/{id} \
  -H "Content-Type: application/json" \
  -d '{"status":"In Progress"}'

# Delete request (replace {id} with actual ID)
curl -X DELETE http://localhost:8000/api/requests/{id}
```

## Troubleshooting

### Connection Error
If you see "Cannot connect to API server":
1. Make sure the API server is running (`cd apps/api && npm run dev`)
2. Verify the API is accessible at `http://localhost:8000/api/health`
3. Check that port 8000 is not already in use

### Database Issues
If you encounter database errors:
1. Run `npx prisma generate` in `apps/api`
2. Run `npx prisma migrate dev` to apply migrations
3. Check that `apps/api/dev.db` exists

### Test Failures (Windows)
If tests fail with EPERM error on Windows:
- This is a known Vitest issue on Windows
- Tests can be run manually using the API endpoints above
- Or try running tests in WSL or Git Bash
