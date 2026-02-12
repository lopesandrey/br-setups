# Local Development Setup

This guide explains how to run the BR Setups platform with a local Supabase instance instead of the remote cloud database.

## Prerequisites

1. **Docker Desktop** - Required for local Supabase and Docker development
   - Download from [docker.com](https://www.docker.com/products/docker-desktop/)
   - Make sure Docker is running before starting Supabase

2. **Node.js 20+** - For running Next.js (if not using Docker)

3. **Make** - For running Makefile commands (pre-installed on macOS/Linux)

## Quick Start

### Option 1: Docker Development (Recommended) 🐳

The easiest way to start development with hot-reload:

```bash
# Start everything (Supabase + App in Docker)
make dev

# Or with npm
npm run docker:dev
```

This will:

1. Start Supabase locally via CLI
2. Start Next.js in a Docker container with hot-reload
3. Everything is ready at http://localhost:3000

### Option 2: Native Development

Run Next.js directly on your machine (without Docker):

```bash
# 1. Start local Supabase (requires Docker)
npm run supabase:start

# 2. Start Next.js dev server
npm run dev

# Or run both with one command:
npm run dev:local
```

### Option 3: Remote Supabase (Production-like)

```bash
# Just run Next.js with remote Supabase credentials in .env.local
npm run dev
```

## Environment Configuration

### For Local Development

Create `.env.local` with local Supabase credentials:

```env
# Local Supabase (default ports from supabase start)
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU

# R2 is optional for local dev - storage features won't work without it
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Racing Setups (Local)
NEXT_PUBLIC_ENVIRONMENT=development
```

### For Remote/Production

Use your actual Supabase cloud credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# R2 credentials required for production
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key
R2_SECRET_ACCESS_KEY=your_secret_key
R2_BUCKET_NAME=your_bucket

NEXT_PUBLIC_APP_URL=https://your-domain.com
NEXT_PUBLIC_APP_NAME=Racing Setups
NEXT_PUBLIC_ENVIRONMENT=production
```

## Available Commands

### Makefile Commands (Recommended)

Run `make help` to see all commands. Main ones:

| Command          | Description                             |
| ---------------- | --------------------------------------- |
| `make dev`       | Start full development (Supabase + App) |
| `make dev-up`    | Start app container only                |
| `make dev-down`  | Stop app container                      |
| `make dev-logs`  | View app logs                           |
| `make dev-shell` | Access container shell                  |
| `make db-start`  | Start Supabase                          |
| `make db-stop`   | Stop Supabase                           |
| `make db-reset`  | Reset database                          |
| `make db-studio` | Open Supabase Studio                    |
| `make prod`      | Build & start production                |
| `make clean`     | Remove containers                       |

### NPM Scripts

| Command               | Description              |
| --------------------- | ------------------------ |
| `npm run dev`         | Start Next.js locally    |
| `npm run dev:local`   | Start Supabase + Next.js |
| `npm run docker:dev`  | Start Docker development |
| `npm run docker:prod` | Start Docker production  |

### Supabase Commands

| Command                   | Description                            |
| ------------------------- | -------------------------------------- |
| `npm run supabase:start`  | Start local Supabase (Docker required) |
| `npm run supabase:stop`   | Stop local Supabase                    |
| `npm run supabase:status` | Show local Supabase status and URLs    |
| `npm run supabase:reset`  | Reset database and run migrations      |
| `npm run supabase:diff`   | Generate migration from schema changes |
| `npm run supabase:push`   | Push local migrations to remote        |

## Local Supabase URLs

After running `npm run supabase:start`, these services are available:

| Service                  | URL                                                     |
| ------------------------ | ------------------------------------------------------- |
| API                      | http://127.0.0.1:54321                                  |
| Studio (Dashboard)       | http://127.0.0.1:54323                                  |
| Inbucket (Email testing) | http://127.0.0.1:54324                                  |
| Database                 | postgresql://postgres:postgres@127.0.0.1:54322/postgres |

## Database Migrations

Migrations are stored in `supabase/migrations/`. When you start local Supabase, it automatically runs all migrations.

### Creating New Migrations

1. Make changes in local Supabase Studio (http://127.0.0.1:54323)
2. Generate migration:
   ```bash
   npm run supabase:diff -- -f migration_name
   ```
3. Review the generated SQL in `supabase/migrations/`
4. Push to remote:
   ```bash
   npm run supabase:push
   ```

### Resetting Local Database

```bash
npm run supabase:reset
```

This will:

1. Drop all data
2. Re-run all migrations
3. Run seed data (if configured)

## Email Testing

Local Supabase uses **Inbucket** for email testing. When users sign up or reset passwords, emails are captured by Inbucket instead of being sent.

View captured emails at: http://127.0.0.1:54324

## Troubleshooting

### Docker not running

```
Error: Cannot connect to the Docker daemon
```

**Solution:** Start Docker Desktop before running `supabase:start` or `make dev`

### Container can't connect to Supabase

```
Error: ECONNREFUSED 127.0.0.1:54321
```

**Solution:**

1. Make sure Supabase is running: `make db-status`
2. Check `.env.development` uses `host.docker.internal` instead of `localhost`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=http://host.docker.internal:54321
   ```

### Port already in use

```
Error: Port 54321 is already in use
```

**Solution:** Stop any existing Supabase instance with `npm run supabase:stop` or `make db-stop`

### Hot-reload not working in Docker

**Solution:**

1. Make sure volumes are mounted correctly in `docker-compose.yml`
2. Check `WATCHPACK_POLLING=true` is set
3. Try rebuilding: `make dev-build`

### Migrations failed

```
Error: migration failed
```

**Solution:** Check SQL syntax in migration files, then run `npm run supabase:reset` or `make db-reset`

## Switching Between Environments

### Local (Docker) Development

```bash
# Uses .env.development automatically
make dev
```

### Local (Native) Development

```bash
# Copy local env
cp .env.development .env.local

# Start
npm run dev:local
```

### Remote Supabase

```bash
# Edit .env.local with cloud credentials
nano .env.local

# Start
npm run dev
```

The app automatically detects which Supabase instance you're using based on the URL.

## Docker Documentation

For more detailed Docker information, see:

- [`docker/README.md`](docker/README.md) - Complete Docker documentation
- [`Makefile`](Makefile) - All available commands
