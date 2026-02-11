# Feature: 00 - Project Setup & Infrastructure

## Status

- [x] Planning
- [x] In Progress
- [x] Completed
- [ ] Reviewed

## Overview

Initial setup of the Racing Setup Sharing Platform project infrastructure including Next.js 14+, TypeScript with strict mode, Tailwind CSS, shadcn/ui components, Supabase client configuration, Cloudflare R2 storage client, and the complete MVVM folder structure.

## Requirements

- ✅ Next.js 14+ with App Router
- ✅ TypeScript in strict mode
- ✅ Tailwind CSS for styling
- ✅ shadcn/ui component library
- ✅ Supabase client (browser + server)
- ✅ Cloudflare R2 client (S3-compatible)
- ✅ MVVM folder structure
- ✅ Base types and constants
- ✅ Environment configuration
- ✅ Auth middleware (session refresh)
- ✅ Health check endpoint

## Technical Specification

### Dependencies Installed

**Production:**

- `@supabase/supabase-js` - Supabase JavaScript client
- `@supabase/ssr` - Supabase SSR utilities for Next.js
- `@aws-sdk/client-s3` - AWS S3 SDK for R2 compatibility
- `@aws-sdk/s3-request-presigner` - Presigned URL generation
- `zod` - Schema validation
- `react-hook-form` - Form handling
- `@hookform/resolvers` - Zod resolver for react-hook-form
- `zustand` - State management
- `axios` - HTTP client for API calls
- `@tanstack/react-query` - Data fetching and caching
- `clsx`, `tailwind-merge`, `class-variance-authority` - CSS utilities
- `lucide-react` - Icon library
- `sonner` - Toast notifications

**shadcn/ui Components:**

- button, input, card, form, label
- sonner (toast), select, dropdown-menu
- avatar, dialog, alert-dialog, skeleton

### Files Created

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (app)/
│   │   ├── dashboard/page.tsx
│   │   ├── setups/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   └── upload/page.tsx
│   ├── api/
│   │   └── health/route.ts
│   └── ...
│
├── components/
│   ├── features/
│   │   ├── auth/
│   │   ├── setup/
│   │   ├── rating/
│   │   └── user/
│   ├── shared/
│   ├── layout/
│   └── ui/ (shadcn components)
│
├── viewmodels/
│   ├── auth/
│   ├── setup/
│   ├── rating/
│   └── user/
│
├── models/
├── hooks/
├── store/
│
├── lib/
│   ├── db/
│   │   ├── supabase.ts          # Browser client
│   │   └── supabase-server.ts   # Server client + Admin client
│   ├── storage/
│   │   └── r2.client.ts         # Cloudflare R2 client
│   ├── services/
│   ├── repositories/
│   ├── validators/
│   └── utils.ts (shadcn)
│
├── types/
│   ├── api.types.ts             # API response types
│   └── common.types.ts          # Common utility types
│
├── constants/
│   ├── api.constants.ts         # API routes, HTTP status
│   └── app.constants.ts         # App routes, simulators
│
├── config/
│   └── env.config.ts            # Environment validation
│
└── middleware.ts                 # Auth session middleware

docs/
├── AI_implementation.md
├── features/
│   └── 00-project-setup.md
└── plans/
    └── phase-01-project-setup.md

.env.example                      # Environment template
.env.local                        # Local environment (gitignored)
```

### TypeScript Configuration

Strict mode enabled with additional checks:

- `strict: true`
- `noImplicitAny: true`
- `strictNullChecks: true`
- `noUnusedLocals: true`
- `noUnusedParameters: true`
- `noImplicitReturns: true`
- `noFallthroughCasesInSwitch: true`
- `forceConsistentCasingInFileNames: true`

### Environment Variables

| Variable                        | Type   | Description               |
| ------------------------------- | ------ | ------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Public | Supabase project URL      |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous key    |
| `SUPABASE_SERVICE_ROLE_KEY`     | Server | Supabase service role key |
| `R2_ACCOUNT_ID`                 | Server | Cloudflare account ID     |
| `R2_ACCESS_KEY_ID`              | Server | R2 access key             |
| `R2_SECRET_ACCESS_KEY`          | Server | R2 secret key             |
| `R2_BUCKET_NAME`                | Server | R2 bucket name            |
| `R2_PUBLIC_URL`                 | Server | R2 public URL (optional)  |
| `NEXT_PUBLIC_APP_URL`           | Public | Application URL           |
| `NEXT_PUBLIC_APP_NAME`          | Public | Application name          |

## Implementation Notes

1. **Next.js 16.1.6**: The project was created with the latest Next.js version available
2. **Middleware Warning**: Next.js shows a deprecation warning about middleware, but it still works. Future versions may require migration to "proxy" pattern
3. **Tailwind v4**: Project uses Tailwind CSS v4 (latest)
4. **Placeholder Pages**: All routes have placeholder pages that will be implemented in subsequent phases

## Testing Checklist

- [x] `npm run dev` starts without errors
- [x] `npm run build` completes successfully
- [x] `npm run lint` passes
- [x] Health check endpoint (`/api/health`) returns success
- [x] All routes are accessible
- [x] TypeScript compiles with no errors

## Verification Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Run linting
npm run lint

# Test health endpoint
curl http://localhost:3000/api/health
```

## Known Issues

- Middleware deprecation warning in Next.js 16 (still functional)
- Environment variables use placeholder values until services are configured

## Next Steps

**Phase 2: Database Schema Design**

1. Design complete database schema
2. Create Supabase tables/migrations
3. Setup Row Level Security (RLS) policies
4. Generate TypeScript types from schema
5. Create repository layer

## Files Reference

| File                                                                     | Purpose                 |
| ------------------------------------------------------------------------ | ----------------------- |
| [`src/lib/db/supabase.ts`](../../src/lib/db/supabase.ts)                 | Browser Supabase client |
| [`src/lib/db/supabase-server.ts`](../../src/lib/db/supabase-server.ts)   | Server Supabase client  |
| [`src/lib/storage/r2.client.ts`](../../src/lib/storage/r2.client.ts)     | Cloudflare R2 client    |
| [`src/types/api.types.ts`](../../src/types/api.types.ts)                 | API response types      |
| [`src/types/common.types.ts`](../../src/types/common.types.ts)           | Common utility types    |
| [`src/constants/api.constants.ts`](../../src/constants/api.constants.ts) | API routes, HTTP status |
| [`src/constants/app.constants.ts`](../../src/constants/app.constants.ts) | App routes, simulators  |
| [`src/config/env.config.ts`](../../src/config/env.config.ts)             | Environment validation  |
| [`src/middleware.ts`](../../src/middleware.ts)                           | Auth session middleware |
| [`src/app/api/health/route.ts`](../../src/app/api/health/route.ts)       | Health check endpoint   |
