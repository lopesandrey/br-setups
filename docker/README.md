# Docker Setup - BR Setups

This directory contains Docker-related scripts and configurations.

## Directory Structure

```
docker/
├── scripts/
│   ├── entrypoint.sh         # Container startup script
│   └── wait-for-supabase.sh  # Waits for Supabase to be ready
└── README.md                 # This file
```

## Quick Start

### Prerequisites

1. **Docker Desktop** - [Download](https://www.docker.com/products/docker-desktop/)
2. **Make** - Usually pre-installed on macOS/Linux

### Development Environment

```bash
# Start everything (Supabase + App)
make dev

# Or step by step:
make db-start    # Start Supabase
make dev-up      # Start app container
```

### Production Environment

```bash
# 1. Configure production credentials
cp .env.production.example .env.production
# Edit .env.production with your credentials

# 2. Build and start
make prod
```

## Available Commands

Run `make help` to see all available commands:

| Command           | Description                        |
| ----------------- | ---------------------------------- |
| `make dev`        | Start full development environment |
| `make dev-up`     | Start app container only           |
| `make dev-down`   | Stop app container                 |
| `make dev-logs`   | View app logs                      |
| `make dev-shell`  | Access container shell             |
| `make prod`       | Build and start production         |
| `make prod-build` | Build production image             |
| `make db-start`   | Start local Supabase               |
| `make db-stop`    | Stop local Supabase                |
| `make db-reset`   | Reset database                     |
| `make clean`      | Remove containers                  |
| `make clean-all`  | Remove everything                  |

## Architecture

### Development

```
┌──────────────────┐     ┌──────────────────────────┐
│  Docker          │     │  Host Machine            │
│  ┌────────────┐  │     │  ┌────────────────────┐  │
│  │ Next.js    │  │────►│  │ Supabase CLI       │  │
│  │ (hot-reload)│  │     │  │ - PostgreSQL       │  │
│  └────────────┘  │     │  │ - Auth             │  │
│        │         │     │  │ - Storage          │  │
│        │         │     │  │ - Studio           │  │
│   localhost:3000 │     │  └────────────────────┘  │
└──────────────────┘     │        │                 │
                         │   localhost:54321-54327   │
                         └──────────────────────────┘
```

### Production

```
┌──────────────────┐     ┌──────────────────────────┐
│  Docker          │     │  Cloud Services          │
│  ┌────────────┐  │     │  ┌────────────────────┐  │
│  │ Next.js    │  │────►│  │ Supabase Cloud     │  │
│  │ (standalone)│  │     │  └────────────────────┘  │
│  └────────────┘  │     │  ┌────────────────────┐  │
│        │         │────►│  │ Cloudflare R2      │  │
│   localhost:3000 │     │  └────────────────────┘  │
└──────────────────┘     └──────────────────────────┘
```

## Configuration Files

| File                      | Purpose                           |
| ------------------------- | --------------------------------- |
| `Dockerfile`              | Multi-stage build (dev + prod)    |
| `docker-compose.yml`      | Development environment           |
| `docker-compose.prod.yml` | Production environment            |
| `.env.development`        | Local development variables       |
| `.env.production`         | Production variables (not in git) |
| `.dockerignore`           | Files excluded from build         |

## Troubleshooting

### Container can't connect to Supabase

**Symptom:** `Connection refused` or `ECONNREFUSED`

**Solution:**

1. Make sure Supabase is running: `make db-status`
2. Check the URL uses `host.docker.internal`: `http://host.docker.internal:54321`
3. Restart the container: `make dev-restart`

### Hot-reload not working

**Symptom:** Changes not reflected in browser

**Solution:**

1. Check volume mount in `docker-compose.yml`
2. Make sure `WATCHPACK_POLLING=true` is set
3. Try rebuilding: `make dev-build`

### Build fails

**Symptom:** `npm ci` or `next build` fails

**Solution:**

1. Clear node_modules: `rm -rf node_modules`
2. Clear Docker cache: `make clean-all`
3. Rebuild: `make dev-build`

### Port already in use

**Symptom:** `Error: Port 3000 is already in use`

**Solution:**

1. Find process: `lsof -i :3000`
2. Kill process: `kill -9 <PID>`
3. Or change port in `docker-compose.yml`

## Scripts

### entrypoint.sh

Runs when the container starts:

1. Validates environment variables
2. Waits for Supabase (development only)
3. Creates uploads directory
4. Starts the application

### wait-for-supabase.sh

Checks if Supabase is ready by:

1. Polling the REST API endpoint
2. Retrying up to 30 times
3. Exiting with error if not ready

## Development Tips

### Viewing Logs

```bash
# All logs
make dev-logs

# Last 100 lines
docker compose logs --tail=100 app

# Filter errors
docker compose logs app 2>&1 | grep -i error
```

### Accessing the Database

```bash
# Via Supabase Studio (GUI)
make db-studio

# Via psql
psql postgresql://postgres:postgres@localhost:54322/postgres
```

### Running Commands in Container

```bash
# Open shell
make dev-shell

# Run npm command
docker compose exec app npm run lint

# Run one-off command
docker compose run --rm app npm test
```
