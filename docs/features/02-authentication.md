# Feature: 02 - Authentication System

## Status

- [x] Planning
- [x] In Progress
- [x] Completed
- [ ] Reviewed

## Overview

Complete authentication system using Supabase Auth with email/password, including registration, login, logout, email verification, and protected routes.

## Requirements

- ✅ User registration with email, name, and country
- ✅ Email/password login
- ✅ Session management with auto-refresh
- ✅ Protected route middleware
- ✅ Email verification flow
- ✅ Auth context for global state
- ✅ MVVM pattern for auth UI
- ✅ Zod validation schemas
- ✅ Portuguese user messages

## Technical Specification

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Components (View)                         │
│  LoginForm.tsx, RegisterForm.tsx                                │
└─────────────────────┬───────────────────────────────────────────┘
                      │ uses
┌─────────────────────▼───────────────────────────────────────────┐
│                     ViewModels                                   │
│  useLoginViewModel.ts, useRegisterViewModel.ts                  │
└─────────────────────┬───────────────────────────────────────────┘
                      │ calls
┌─────────────────────▼───────────────────────────────────────────┐
│                     Models (API Calls)                           │
│  auth.model.ts (uses axios http client)                         │
└─────────────────────┬───────────────────────────────────────────┘
                      │ HTTP
┌─────────────────────▼───────────────────────────────────────────┐
│                     API Routes                                   │
│  /api/auth/register, /api/auth/login, etc.                      │
└─────────────────────┬───────────────────────────────────────────┘
                      │ calls
┌─────────────────────▼───────────────────────────────────────────┐
│                     Services                                     │
│  auth.service.ts                                                │
└─────────────────────┬───────────────────────────────────────────┘
                      │ uses
┌─────────────────────▼───────────────────────────────────────────┐
│                     Supabase Client                              │
│  supabase.ts, supabase-server.ts                                │
└─────────────────────────────────────────────────────────────────┘
```

### API Endpoints

| Method | Endpoint             | Description                        |
| ------ | -------------------- | ---------------------------------- |
| POST   | `/api/auth/register` | Register new user                  |
| POST   | `/api/auth/login`    | Login with email/password          |
| POST   | `/api/auth/logout`   | Logout current user                |
| GET    | `/api/auth/callback` | Handle email verification callback |

### Validation Schemas

**Register Schema:**

- `email`: Valid email, required
- `name`: 2-100 characters
- `country`: 2-letter ISO code (e.g., BR, US)
- `password`: Min 8 chars, uppercase, lowercase, number
- `confirmPassword`: Must match password

**Login Schema:**

- `email`: Valid email, required
- `password`: Required

### Files Created

```
src/
├── lib/
│   ├── validators/
│   │   └── auth.validator.ts     # Zod schemas
│   ├── services/
│   │   └── auth.service.ts       # Server-side auth logic
│   └── http/
│       └── api.client.ts         # Axios HTTP client
│
├── models/
│   └── auth.model.ts             # Client-side API calls
│
├── types/
│   └── auth.types.ts             # Auth type definitions
│
├── hooks/
│   └── useAuth.ts                # Auth state hook
│
├── viewmodels/
│   └── auth/
│       ├── useLoginViewModel.ts
│       └── useRegisterViewModel.ts
│
├── components/
│   ├── features/
│   │   └── auth/
│   │       ├── LoginForm.tsx
│   │       └── RegisterForm.tsx
│   └── providers/
│       ├── AuthProvider.tsx      # Auth context
│       └── QueryProvider.tsx     # React Query
│
├── app/
│   ├── layout.tsx                # Updated with providers
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── api/
│       └── auth/
│           ├── register/route.ts
│           ├── login/route.ts
│           ├── logout/route.ts
│           └── callback/route.ts
```

### Dependencies Added

- `axios` - HTTP client for API calls
- `@tanstack/react-query` - Data fetching and caching

### Providers Setup

The app is wrapped with:

1. `QueryProvider` - React Query for data fetching
2. `AuthProvider` - Auth state context
3. `Toaster` - Toast notifications (sonner)

### Context API Usage

```typescript
// Access auth state anywhere in the app
const { user, isAuthenticated, isLoading, signOut } = useAuthContext();
```

### ViewModel Pattern

```typescript
// ViewModels handle all business logic
const { isLoading, error, handleLogin } = useLoginViewModel();

// Components are thin - just render UI
<Button onClick={handleLogin}>Login</Button>
```

## Implementation Notes

1. **Axios over Fetch**: Using axios as requested for HTTP calls
2. **React Query**: Installed for future data fetching needs
3. **Context API**: AuthProvider shares auth state globally
4. **MVVM Pattern**: Strict separation between View and ViewModel
5. **Portuguese Messages**: All user-facing text in Portuguese
6. **English Code**: All code, variables, and comments in English

## Testing Checklist

- [x] Registration form validates input
- [x] Login form validates input
- [x] Error messages display correctly
- [x] Success states handled properly
- [x] Build compiles without errors
- [ ] Manual testing with local Supabase
- [ ] Email verification flow works

## Verification Steps

1. Start local Supabase: `npm run supabase:start`
2. Start dev server: `npm run dev`
3. Navigate to `/register` and create account
4. Check Inbucket for verification email: http://127.0.0.1:54324
5. Confirm email and test login at `/login`

## Known Issues

- Middleware deprecation warning in Next.js 16 (still functional)

## Next Steps

**Phase 4: File Upload System**

1. Configure Cloudflare R2 upload
2. Create file validation
3. Create upload API endpoint
4. Create upload UI component
5. Create upload ViewModel
