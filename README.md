# BR Setups

A platform for sharing car setups for racing simulators. The interface is in Brazilian Portuguese, aimed at the Brazilian sim racing community.

![Next.js](https://img.shields.io/badge/Next.js-16+-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green?logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwind-css)

## Features

- **Authentication** - Sign up, log in and email verification (Supabase Auth)
- **Setup upload** - Upload setups, one at a time or in batches, with file validation
- **Search** - Filter by simulator, car and track
- **Ratings** - Rate setups from 1 to 5 stars
- **Favorites** - Save the setups you like
- **User profile** - Manage your own setups and ratings

## Tech stack

| Category       | Technology                                    |
| -------------- | --------------------------------------------- |
| Framework      | Next.js 16 (App Router), React 19             |
| Language       | TypeScript (strict mode)                      |
| Database       | Supabase (PostgreSQL)                         |
| Authentication | Supabase Auth                                 |
| File storage   | Cloudflare R2 (S3 API) or local storage       |
| Styling        | Tailwind CSS + shadcn/ui                      |
| Data fetching  | TanStack Query                                |
| Validation     | Zod + React Hook Form                         |

## Quick start

### Prerequisites

- Node.js 20+
- Docker Desktop (for the local Supabase stack)

### Local development

```bash
# 1. Clone the repository
git clone https://github.com/lopesandrey/br-setups.git
cd br-setups

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Edit .env.local with your own values

# 4. Start the local Supabase stack
npm run supabase:start

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### With Docker

```bash
# Start Supabase and the app with hot reload
make dev

# Or step by step:
make db-start   # Start Supabase
make dev-up     # Start the app container
```

## Project structure

```
br-setups/
├── src/
│   ├── app/              # Pages and API routes (Next.js App Router)
│   ├── components/       # React components
│   │   ├── features/     # Feature-specific components
│   │   ├── shared/       # Reusable components
│   │   ├── layout/       # Layout components
│   │   └── ui/           # shadcn/ui components
│   ├── viewmodels/       # MVVM - business logic
│   ├── models/           # MVVM - data access
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Services, repositories, utilities
│   ├── types/            # TypeScript types
│   └── constants/        # Application constants
├── supabase/
│   └── migrations/       # SQL migrations
└── docker/               # Docker scripts (see docker/README.md)
```

## Architecture

The front end follows the **MVVM** pattern (Model-View-ViewModel):

- **View** (components) - rendering only, no logic
- **ViewModel** (hooks) - business logic and state
- **Model** (services) - data access and API calls

The back end follows a **layered architecture**:

```
API route -> Service -> Repository -> Database
```

## Docker commands

| Command          | Description                                |
| ---------------- | ------------------------------------------ |
| `make dev`       | Start the full environment (Supabase + app) |
| `make dev-up`    | Start only the app container               |
| `make dev-down`  | Stop the app container                     |
| `make dev-logs`  | Show the app logs                          |
| `make db-start`  | Start the local Supabase stack             |
| `make db-stop`   | Stop the local Supabase stack              |
| `make db-reset`  | Reset the database                         |
| `make db-studio` | Open Supabase Studio                       |
| `make prod`      | Build and start production                 |

## Environment variables

See [.env.example](.env.example) for the full list with explanations.

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Cloudflare R2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL=

# App
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_APP_NAME=BR Setups
NEXT_PUBLIC_ENVIRONMENT=development
```

## npm scripts

```bash
npm run dev             # Development server
npm run build           # Production build
npm run start           # Start the production build
npm run lint            # Lint
npm run supabase:start  # Start the local Supabase stack
npm run supabase:stop   # Stop the local Supabase stack
npm run supabase:reset  # Reset the database
```

## Deployment

The app can be deployed to any Next.js host (for example Vercel) with the environment variables above, or run in Docker:

```bash
make prod
# or
docker compose -f docker-compose.prod.yml up -d
```

## Status

Personal project. There are no automated tests yet.

## License

MIT. See [LICENSE](LICENSE).
