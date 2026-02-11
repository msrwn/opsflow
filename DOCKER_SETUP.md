# Docker Setup Guide

## Quick Start

Run the entire application stack with one command:

```bash
docker-compose up --build
```

This will:
- Build the API service (Express + Prisma + SQLite)
- Build the web app (React + Vite)
- Start both services
- Persist database in Docker volume

## Access Points

- **Web App**: http://localhost:5173
- **API**: http://localhost:8000
- **Health Check**: http://localhost:8000/api/health

## Architecture

### Services

1. **api** (opsflow-api)
   - Port: 8000
   - Database: SQLite at `/app/prisma/dev.db`
   - Volume: `db-data` mounted at `/app/prisma`
   - Runs migrations on startup

2. **web** (opsflow-web)
   - Port: 4173 (mapped to host 5173)
   - Uses `VITE_API_URL=http://api:8000` to connect to API service
   - Serves built static files via Vite preview

### Network

- Both services run on the same Docker network
- Web calls API using service name `api` (not `localhost`)
- This satisfies the risk control requirement

## Database Persistence

The SQLite database is stored in a Docker volume (`db-data`), so:
- Data persists across container restarts
- Data persists even if containers are removed
- To reset: `docker-compose down -v`

## Common Commands

### Start services
```bash
docker-compose up --build
```

### Start in background
```bash
docker-compose up -d --build
```

### Stop services
```bash
docker-compose down
```

### Stop and remove volumes (reset database)
```bash
docker-compose down -v
```

### View logs
```bash
docker-compose logs -f
```

### Rebuild specific service
```bash
docker-compose build api
docker-compose build web
```

### Clean rebuild (from scratch)
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

## Troubleshooting

### Port already in use
If ports 8000 or 5173 are already in use:
- Stop the conflicting service
- Or modify ports in `docker-compose.yml`

### Database migration errors
The API container runs `prisma migrate deploy` on startup. If migrations fail:
- Check logs: `docker-compose logs api`
- Ensure Prisma schema is correct
- Try rebuilding: `docker-compose build api`

### Web can't connect to API
- Verify API is running: `docker-compose ps`
- Check API logs: `docker-compose logs api`
- Verify `VITE_API_URL=http://api:8000` is set during build
- Check network: `docker network ls` and `docker network inspect opsflow_default`

### Build fails
- Ensure Docker is running
- Check disk space: `docker system df`
- Try clean build: `docker-compose build --no-cache`

## Testing Docker Setup

1. **Clean start test** (as per risk control):
   ```bash
   docker-compose down -v
   docker-compose up --build
   ```

2. **Verify services are running**:
   ```bash
   docker-compose ps
   ```

3. **Test API health**:
   ```bash
   curl http://localhost:8000/api/health
   ```

4. **Test web app**:
   - Open http://localhost:5173
   - Should see dashboard
   - Create a request
   - Verify it persists after restarting containers

5. **Verify database persistence**:
   ```bash
   docker-compose restart
   # Data should still be there
   ```

## Production Notes

For production deployment:
- Use environment-specific `docker-compose.prod.yml`
- Set proper `DATABASE_URL` environment variable
- Use production database (PostgreSQL/MySQL) instead of SQLite
- Add reverse proxy (nginx) for web service
- Set up proper secrets management
- Enable HTTPS/TLS
