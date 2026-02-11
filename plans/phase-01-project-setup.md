# Phase 1: Project Setup & Infrastructure

## Status

- [x] Planning
- [ ] In Progress
- [ ] Completed
- [ ] Reviewed

## Overview

Initialize the Racing Setup Sharing Platform with Next.js 14+, configure all tooling, establish connections to external services (Supabase, Cloudflare R2), and create the base folder structure following MVVM architecture.

---

## Prerequisites - External Services Setup

Before implementation, you need to configure the following services:

### 1. Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create an account
2. Create a new project:
   - Choose a project name (e.g., `racing-setups`)
   - Set a strong database password (save it securely)
   - Select a region close to your users (e.g., South America - São Paulo)
3. Wait for the project to be provisioned
4. Go to **Settings → API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

### 2. Cloudflare R2 Setup

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Create a Cloudflare account if you don't have one
3. Navigate to **R2** in the sidebar
4. Create a new bucket:
   - Name: `racing-setups` (or your preferred name)
   - Location: Choose closest to your users
5. Go to **R2 → Manage R2 API Tokens**
6. Create a new API token with **Object Read & Write** permissions
7. Copy:
   - `Account ID` → `R2_ACCOUNT_ID`
   - `Access Key ID` → `R2_ACCESS_KEY_ID`
   - `Secret Access Key` → `R2_SECRET_ACCESS_KEY`
   - Bucket name → `R2_BUCKET_NAME`

---

## Implementation Tasks

### Task 1: Initialize Next.js 14 Project

**Command:**

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

**Configuration choices:**

- TypeScript: Yes
- ESLint: Yes
- Tailwind CSS: Yes
- `src/` directory: Yes
- App Router: Yes
- Import alias: `@/*`

### Task 2: Install Dependencies

**Core dependencies:**

```bash
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs @supabase/ssr
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
npm install zod react-hook-form @hookform/resolvers
npm install zustand
npm install clsx tailwind-merge class-variance-authority
npm install lucide-react
```

**Dev dependencies:**

```bash
npm install -D @types/node
```

### Task 3: Configure shadcn/ui

**Initialize shadcn/ui:**

```bash
npx shadcn-ui@latest init
```

**Configuration choices:**

- Style: Default
- Base color: Slate (or preference)
- CSS variables: Yes
- tailwind.config.js location: Default
- Components location: `@/components`
- Utils location: `@/lib/utils`
- React Server Components: Yes

**Install base components:**

```bash
npx shadcn-ui@latest add button input card form label
npx shadcn-ui@latest add toast select dropdown-menu avatar
npx shadcn-ui@latest add dialog alert-dialog skeleton
```

### Task 4: Configure TypeScript (Strict Mode)

**Update `tsconfig.json`:**

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

### Task 5: Setup Environment Variables

**Create `.env.local`:**

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Cloudflare R2
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key
R2_SECRET_ACCESS_KEY=your_secret_key
R2_BUCKET_NAME=racing-setups
R2_PUBLIC_URL=https://your-bucket.r2.cloudflarestorage.com

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Racing Setups
```

**Create `.env.example`:**

```env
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
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Racing Setups
```

### Task 6: Create Base Folder Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   ├── (app)/
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── setups/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   └── upload/
│   │       └── page.tsx
│   ├── api/
│   │   └── health/
│   │       └── route.ts
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
│
├── components/
│   ├── features/
│   │   ├── auth/
│   │   │   └── .gitkeep
│   │   ├── setup/
│   │   │   └── .gitkeep
│   │   ├── rating/
│   │   │   └── .gitkeep
│   │   └── user/
│   │       └── .gitkeep
│   ├── shared/
│   │   └── .gitkeep
│   ├── layout/
│   │   └── .gitkeep
│   └── ui/
│       └── (shadcn components)
│
├── viewmodels/
│   ├── auth/
│   │   └── .gitkeep
│   ├── setup/
│   │   └── .gitkeep
│   ├── rating/
│   │   └── .gitkeep
│   └── user/
│       └── .gitkeep
│
├── models/
│   └── .gitkeep
│
├── hooks/
│   └── .gitkeep
│
├── store/
│   └── .gitkeep
│
├── lib/
│   ├── db/
│   │   └── supabase.ts
│   ├── storage/
│   │   └── r2.client.ts
│   ├── services/
│   │   └── .gitkeep
│   ├── repositories/
│   │   └── .gitkeep
│   ├── validators/
│   │   └── .gitkeep
│   └── utils/
│       └── .gitkeep
│
├── types/
│   ├── api.types.ts
│   └── common.types.ts
│
├── constants/
│   ├── api.constants.ts
│   └── app.constants.ts
│
├── config/
│   └── env.config.ts
│
└── middleware.ts

docs/
├── AI_implementation.md
├── features/
│   └── .gitkeep
└── plans/
    └── phase-01-project-setup.md
```

### Task 7: Create Supabase Client

**`src/lib/db/supabase.ts`:**

```typescript
import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const createClient = () => {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
};
```

**`src/lib/db/supabase-server.ts`:**

```typescript
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export const createServerSupabaseClient = () => {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          cookieStore.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          cookieStore.delete({ name, ...options });
        },
      },
    },
  );
};

export const createAdminClient = () => {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        get() {
          return undefined;
        },
        set() {},
        remove() {},
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
};
```

### Task 8: Create R2 Storage Client

**`src/lib/storage/r2.client.ts`:**

```typescript
import { S3Client } from "@aws-sdk/client-s3";

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID!;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID!;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY!;

export const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

export const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME!;
export const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL;
```

### Task 9: Create Base Types

**`src/types/api.types.ts`:**

```typescript
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
```

**`src/types/common.types.ts`:**

```typescript
export type Nullable<T> = T | null;

export type AsyncState<T> = {
  data: T | null;
  isLoading: boolean;
  error: string | null;
};
```

### Task 10: Create Environment Config

**`src/config/env.config.ts`:**

```typescript
const requiredEnvVars = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
] as const;

const serverOnlyEnvVars = [
  "SUPABASE_SERVICE_ROLE_KEY",
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
] as const;

export const validateEnv = () => {
  const missing: string[] = [];

  requiredEnvVars.forEach((key) => {
    if (!process.env[key]) {
      missing.push(key);
    }
  });

  if (typeof window === "undefined") {
    serverOnlyEnvVars.forEach((key) => {
      if (!process.env[key]) {
        missing.push(key);
      }
    });
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
  }
};

export const env = {
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  },
  app: {
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    name: process.env.NEXT_PUBLIC_APP_NAME || "Racing Setups",
  },
} as const;
```

### Task 11: Create Base Constants

**`src/constants/api.constants.ts`:**

```typescript
export const API_ROUTES = {
  AUTH: {
    REGISTER: "/api/auth/register",
    LOGIN: "/api/auth/login",
    LOGOUT: "/api/auth/logout",
    CALLBACK: "/api/auth/callback",
  },
  SETUPS: {
    BASE: "/api/setups",
    UPLOAD: "/api/setups/upload",
    DOWNLOAD: (id: string) => `/api/setups/download/${id}`,
    DETAIL: (id: string) => `/api/setups/${id}`,
  },
  RATINGS: {
    BASE: "/api/ratings",
    BY_SETUP: (setupId: string) => `/api/ratings/${setupId}`,
  },
  USERS: {
    PROFILE: "/api/users/profile",
  },
  FAVORITES: {
    BASE: "/api/favorites",
  },
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
} as const;
```

**`src/constants/app.constants.ts`:**

```typescript
export const APP_ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  DASHBOARD: "/dashboard",
  SETUPS: "/setups",
  SETUP_DETAIL: (id: string) => `/setups/${id}`,
  UPLOAD: "/upload",
  PROFILE: "/profile",
} as const;

export const PROTECTED_ROUTES = ["/dashboard", "/upload", "/profile"] as const;

export const AUTH_ROUTES = ["/login", "/register"] as const;
```

### Task 12: Create Health Check API

**`src/app/api/health/route.ts`:**

```typescript
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "API is running",
    timestamp: new Date().toISOString(),
  });
}
```

### Task 13: Create Basic Middleware

**`src/middleware.ts`:**

```typescript
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: "", ...options });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({ name, value: "", ...options });
        },
      },
    },
  );

  // Refresh session if needed
  await supabase.auth.getSession();

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

### Task 14: Update .gitignore

**Add to `.gitignore`:**

```gitignore
# Environment
.env
.env.local
.env.*.local

# Supabase
supabase/.branches
supabase/.temp

# IDE
.idea
.vscode/*
!.vscode/settings.json
!.vscode/extensions.json

# OS
.DS_Store
Thumbs.db

# Build
.next
out
build
dist

# Dependencies
node_modules

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Testing
coverage
.nyc_output

# Misc
*.pem
```

### Task 15: Initialize Documentation Folders

Create the following structure:

```
docs/
├── AI_implementation.md
├── features/
│   └── 00-project-setup.md (this file after completion)
└── plans/
    ├── phase-01-project-setup.md
    ├── database-schema.md (Phase 2)
    ├── api-routes.md (created later)
    └── architecture.md (created later)
```

---

## Deliverables Checklist

- [ ] Next.js 14 project initialized with TypeScript
- [ ] Tailwind CSS configured
- [ ] shadcn/ui installed and configured
- [ ] Supabase client setup (browser + server)
- [ ] Cloudflare R2 client setup
- [ ] Environment variables configured
- [ ] Base folder structure created
- [ ] Base types created
- [ ] Base constants created
- [ ] Health check endpoint working
- [ ] Middleware configured
- [ ] Documentation folders initialized
- [ ] `.gitignore` updated

---

## Verification Steps

After implementation, verify:

1. **Dev server runs:** `npm run dev` starts without errors
2. **Health check works:** `GET /api/health` returns success
3. **TypeScript compiles:** `npm run build` completes
4. **Linting passes:** `npm run lint` has no errors
5. **Folder structure matches:** All directories created

---

## Next Steps

After Phase 1 completion and approval:

- **Phase 2:** Database Schema Design & Supabase Setup
  - Create all database tables
  - Configure Row Level Security (RLS)
  - Generate TypeScript types from database

---

## Notes

- The Supabase and R2 clients are configured but won't work until you provide the environment variables
- The project can be developed locally with placeholder env vars
- Real integration testing requires actual service credentials
