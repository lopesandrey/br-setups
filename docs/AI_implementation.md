# 🏁 Racing Setup Sharing Platform - AI Implementation Guide

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Development Rules & Principles](#development-rules--principles)
4. [Project Structure](#project-structure)
5. [Implementation Phases](#implementation-phases)
6. [Code Standards](#code-standards)
7. [Feature Documentation](#feature-documentation)

---

## 🎯 Project Overview

### Purpose

A platform for racing simulator users to upload, share, and download car setups with filtering capabilities by simulator, car, and track.

### Core Features

1. User authentication (email, name, country)
2. Setup upload system with file validation
3. Setup listing with advanced filtering
4. Download tracking
5. **Rating system (1-5 stars)**
6. User favorites/likes

---

## 🛠 Technology Stack

### Backend

- **Framework**: Next.js 14+ API Routes (App Router)
- **Language**: TypeScript (strict mode)
- **Database**: Supabase (PostgreSQL)
- **Storage**: Cloudflare R2 (S3-compatible)
- **Authentication**: Supabase Auth
- **Validation**: Zod
- **ORM**: Supabase Client

### Frontend

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript (strict mode)
- **Architecture**: MVVM Pattern
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Forms**: React Hook Form + Zod
- **State Management**: Zustand or React Context
- **HTTP Client**: Supabase Client

### Deployment

- **Frontend/Backend**: Vercel
- **Database**: Supabase Cloud
- **Storage**: Cloudflare R2

---

## 📐 Development Rules & Principles

### CRITICAL RULES ⚠️

#### 1. ONE FEATURE AT A TIME

```
❌ WRONG: Implementing auth + upload + filtering simultaneously
✅ RIGHT: Complete auth → Wait for review → Move to upload
```

**Process:**

1. AI implements ONE feature completely
2. AI creates/updates feature documentation
3. AI waits for user approval
4. User reviews and approves
5. Move to next feature

#### 2. DOCUMENTATION REQUIREMENTS

All features MUST be documented in `/docs/features/`:

```
docs/
├── features/
│   ├── 01-authentication.md
│   ├── 02-file-upload.md
│   ├── 03-filtering-system.md
│   ├── 04-rating-system.md
│   └── ...
└── plans/
    ├── database-schema.md
    ├── api-routes.md
    └── architecture.md
```

**Before starting ANY feature:**

- ✅ Read this guide (`AI_IMPLEMENTATION_GUIDE.md`)
- ✅ Check existing feature docs
- ✅ Create feature doc with spec
- ✅ Get approval to proceed

**After completing feature:**

- ✅ Update feature doc with implementation details
- ✅ Document any deviations from plan
- ✅ Update architecture diagrams if needed

#### 3. CONSULT GUIDE BEFORE CODING

**ALWAYS:**

1. Read relevant sections of this guide
2. Check code standards
3. Review project structure
4. Follow patterns established

#### 4. BEST PRACTICES MANDATORY

**No Code Repetition:**

- Use helpers, utilities, and shared functions
- DRY principle strictly enforced
- Extract reusable logic immediately

**Type Safety:**

- Everything must be typed (no `any` unless absolutely necessary)
- Use Zod schemas for runtime validation
- Share types between frontend/backend via `/types` folder
- No duplicate type definitions

**Organization:**

```
✅ GOOD:
- Constants in `/constants`
- Types in `/types`
- Helpers in `/utils` or `/lib`
- Hooks in `/hooks`
- ViewModels in `/viewmodels`

❌ BAD:
- Random constants scattered in components
- Types defined inline repeatedly
- Duplicate helper functions
```

#### 5. ARCHITECTURAL PATTERNS

**Backend Pattern: Layered Architecture**

```
API Route → Service Layer → Repository Layer → Database
```

**Frontend Pattern: MVVM (Mandatory)**

```
View (Component) ↔ ViewModel (Logic) ↔ Model (Data/API)
```

Detailed structure below ⬇️

#### 6. COMPONENTIZATION IS MANDATORY

**Component Hierarchy:**

```
pages/ (or app/)
└── Components use →
    ├── features/ (feature-specific components)
    ├── components/ui/ (shadcn/ui)
    ├── components/shared/ (reusable across features)
    └── components/layout/ (layout components)
```

**Component Rules:**

- Max 200 lines per component
- Single Responsibility Principle
- Props must be typed
- No business logic in components (use ViewModels)

#### 7. TAILWIND CSS FOR STYLING

**Rules:**

- ✅ Use Tailwind utility classes
- ✅ Use shadcn/ui for complex components
- ✅ Create custom classes in `globals.css` only for repeated patterns
- ❌ No inline styles
- ❌ No CSS modules
- ❌ No styled-components

#### 8. LANGUAGE RULES 🌍

**CRITICAL:**

```typescript
// ✅ CORRECT - Code and comments in English
/**
 * Validates upload file size and type
 * @param file - File to validate
 * @returns Validation result
 */
export const validateSetupFile = (file: File): ValidationResult => {
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  if (file.size > MAX_FILE_SIZE) {
    return {
      isValid: false,
      error: "Arquivo muito grande. Tamanho máximo: 5MB", // ✅ User message in Portuguese
    };
  }

  return { isValid: true };
};

// ❌ WRONG - Code in Portuguese
export const validarArquivoSetup = (arquivo: Arquivo): ResultadoValidacao => {
  const TAMANHO_MAX = 5 * 1024 * 1024;
  // ...
};
```

**Summary:**

- ✅ Code: English (variables, functions, classes, interfaces, types)
- ✅ Comments: English
- ✅ Documentation: English
- ✅ User-facing text: Portuguese (UI labels, messages, errors)
- ✅ Git commits: English

---

## 🏗 Project Structure

### Backend Structure (Next.js App Router)

```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── callback/
│   │   │   │   └── route.ts          # Supabase auth callback
│   │   │   ├── register/
│   │   │   │   └── route.ts
│   │   │   ├── login/
│   │   │   │   └── route.ts
│   │   │   ├── logout/
│   │   │   │   └── route.ts
│   │   │   └── verify-email/
│   │   │       └── route.ts
│   │   ├── setups/
│   │   │   ├── route.ts              # GET (list), POST (create)
│   │   │   ├── [id]/
│   │   │   │   └── route.ts          # GET, PATCH, DELETE
│   │   │   ├── upload/
│   │   │   │   └── route.ts
│   │   │   └── download/
│   │   │       └── [id]/route.ts
│   │   ├── ratings/
│   │   │   ├── route.ts              # POST (create/update rating)
│   │   │   └── [setupId]/
│   │   │       └── route.ts          # GET (get setup ratings)
│   │   ├── users/
│   │   │   └── profile/
│   │   │       └── route.ts
│   │   └── favorites/
│   │       └── route.ts
│   └── ...frontend pages
│
├── lib/
│   ├── services/              # Business logic layer
│   │   ├── auth.service.ts
│   │   ├── setup.service.ts
│   │   ├── upload.service.ts
│   │   ├── rating.service.ts
│   │   └── user.service.ts
│   │
│   ├── repositories/          # Data access layer
│   │   ├── auth.repository.ts
│   │   ├── setup.repository.ts
│   │   ├── rating.repository.ts
│   │   └── user.repository.ts
│   │
│   ├── validators/            # Zod schemas
│   │   ├── auth.validator.ts
│   │   ├── setup.validator.ts
│   │   ├── rating.validator.ts
│   │   └── file.validator.ts
│   │
│   ├── db/                    # Database client
│   │   └── supabase.ts
│   │
│   ├── storage/               # Storage client
│   │   └── r2.client.ts
│   │
│   └── utils/                 # Helper functions
│       ├── file.utils.ts
│       ├── string.utils.ts
│       ├── rating.utils.ts
│       └── validation.utils.ts
│
├── types/                     # Shared TypeScript types
│   ├── api.types.ts
│   ├── auth.types.ts
│   ├── setup.types.ts
│   ├── rating.types.ts
│   ├── user.types.ts
│   └── common.types.ts
│
├── constants/                 # Application constants
│   ├── api.constants.ts
│   ├── validation.constants.ts
│   ├── rating.constants.ts
│   └── simulators.constants.ts
│
├── middleware.ts              # Supabase auth middleware
│
└── config/                    # Configuration
    ├── auth.config.ts
    ├── storage.config.ts
    └── env.config.ts
```

### Frontend Structure (MVVM Pattern)

```
src/
├── app/                       # Next.js App Router pages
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
│   └── layout.tsx
│
├── components/
│   ├── features/              # Feature-specific components
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   └── EmailVerification.tsx
│   │   ├── setup/
│   │   │   ├── SetupCard.tsx
│   │   │   ├── SetupList.tsx
│   │   │   ├── SetupFilters.tsx
│   │   │   ├── SetupUploadForm.tsx
│   │   │   └── SetupRating.tsx
│   │   ├── rating/
│   │   │   ├── StarRating.tsx
│   │   │   ├── RatingDisplay.tsx
│   │   │   └── RatingInput.tsx
│   │   └── user/
│   │       └── UserProfile.tsx
│   │
│   ├── shared/                # Reusable components
│   │   ├── FileUpload.tsx
│   │   ├── SearchInput.tsx
│   │   ├── TagSelect.tsx
│   │   └── LoadingSpinner.tsx
│   │
│   ├── layout/                # Layout components
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── Sidebar.tsx
│   │   └── NavigationBar.tsx
│   │
│   └── ui/                    # shadcn/ui components
│       ├── button.tsx
│       ├── input.tsx
│       ├── card.tsx
│       └── ...
│
├── viewmodels/                # MVVM - Business Logic
│   ├── auth/
│   │   ├── useLoginViewModel.ts
│   │   └── useRegisterViewModel.ts
│   ├── setup/
│   │   ├── useSetupListViewModel.ts
│   │   ├── useSetupDetailViewModel.ts
│   │   └── useSetupUploadViewModel.ts
│   ├── rating/
│   │   └── useRatingViewModel.ts
│   └── user/
│       └── useUserProfileViewModel.ts
│
├── models/                    # MVVM - Data Models & API
│   ├── auth.model.ts
│   ├── setup.model.ts
│   ├── rating.model.ts
│   └── user.model.ts
│
├── hooks/                     # Reusable React hooks
│   ├── useDebounce.ts
│   ├── useLocalStorage.ts
│   ├── useFileUpload.ts
│   ├── useAuth.ts
│   └── useSupabase.ts
│
├── store/                     # Global state (Zustand)
│   ├── authStore.ts
│   └── uiStore.ts
│
├── types/                     # Frontend-specific types
│   └── components.types.ts
│
└── styles/
    └── globals.css
```

---

## 🔄 Implementation Phases

### Phase 1: Project Setup & Infrastructure

**Feature:** `00-project-setup`

**Tasks:**

1. Initialize Next.js 14 project with TypeScript
2. Configure Tailwind CSS
3. Install and configure shadcn/ui
4. Setup Supabase project and client
5. Configure Cloudflare R2
6. Setup environment variables
7. Create base folder structure
8. Initialize documentation folders

**Environment Variables:**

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

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Deliverables:**

- Working Next.js app
- Database connection established
- Storage connection established
- Documentation structure created

---

### Phase 2: Database & Schema Design

**Feature:** `01-database-schema`

**Tasks:**

1. Design complete database schema
2. Create Supabase tables/migrations
3. Setup relationships and constraints
4. Setup Row Level Security (RLS) policies
5. Create database repository layer
6. Create type definitions from schema

**Schema (PostgreSQL):**

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (Supabase Auth handles this, but we extend it)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  country VARCHAR(2) NOT NULL, -- ISO country code
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Setups table
CREATE TABLE public.setups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  simulator VARCHAR(100) NOT NULL,
  car VARCHAR(200) NOT NULL,
  track VARCHAR(200) NOT NULL,
  conditions JSONB DEFAULT '[]', -- ["dry", "qualifying", etc]
  file_url TEXT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_size INTEGER NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  downloads INTEGER DEFAULT 0,

  -- Rating aggregation fields
  rating_average DECIMAL(3,2) DEFAULT 0.00, -- Average rating (0.00 to 5.00)
  rating_count INTEGER DEFAULT 0,            -- Total number of ratings

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  -- Full-text search
  search_vector TSVECTOR,

  -- Constraints
  CONSTRAINT rating_average_range CHECK (rating_average >= 0 AND rating_average <= 5)
);

-- Enable RLS
ALTER TABLE public.setups ENABLE ROW LEVEL SECURITY;

-- RLS Policies for setups
CREATE POLICY "Setups are viewable by everyone"
  ON public.setups FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create setups"
  ON public.setups FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own setups"
  ON public.setups FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own setups"
  ON public.setups FOR DELETE
  USING (auth.uid() = user_id);

-- Create search index
CREATE INDEX setups_search_idx ON public.setups USING GIN(search_vector);

-- Create rating indexes
CREATE INDEX setups_rating_avg_idx ON public.setups(rating_average DESC);
CREATE INDEX setups_rating_count_idx ON public.setups(rating_count DESC);

-- Auto-update search vector
CREATE TRIGGER setups_search_update
  BEFORE INSERT OR UPDATE ON public.setups
  FOR EACH ROW EXECUTE FUNCTION
  tsvector_update_trigger(
    search_vector, 'pg_catalog.english',
    title, description, simulator, car, track
  );

-- Ratings table
CREATE TABLE public.ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  setup_id UUID REFERENCES public.setups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  stars INTEGER NOT NULL,
  comment TEXT, -- Optional comment (future feature)
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  -- Constraints
  CONSTRAINT rating_stars_range CHECK (stars >= 1 AND stars <= 5),
  CONSTRAINT unique_user_setup_rating UNIQUE(user_id, setup_id)
);

-- Enable RLS
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for ratings
CREATE POLICY "Ratings are viewable by everyone"
  ON public.ratings FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create ratings"
  ON public.ratings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own ratings"
  ON public.ratings FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own ratings"
  ON public.ratings FOR DELETE
  USING (auth.uid() = user_id);

-- Indexes for ratings
CREATE INDEX ratings_setup_id_idx ON public.ratings(setup_id);
CREATE INDEX ratings_user_id_idx ON public.ratings(user_id);
CREATE INDEX ratings_stars_idx ON public.ratings(stars);

-- Function to update setup rating aggregates
CREATE OR REPLACE FUNCTION update_setup_rating_aggregates()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the setup's rating average and count
  UPDATE public.setups
  SET
    rating_average = (
      SELECT COALESCE(ROUND(AVG(stars)::numeric, 2), 0)
      FROM public.ratings
      WHERE setup_id = COALESCE(NEW.setup_id, OLD.setup_id)
    ),
    rating_count = (
      SELECT COUNT(*)
      FROM public.ratings
      WHERE setup_id = COALESCE(NEW.setup_id, OLD.setup_id)
    ),
    updated_at = NOW()
  WHERE id = COALESCE(NEW.setup_id, OLD.setup_id);

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update rating aggregates
CREATE TRIGGER rating_aggregates_update
  AFTER INSERT OR UPDATE OR DELETE ON public.ratings
  FOR EACH ROW
  EXECUTE FUNCTION update_setup_rating_aggregates();

-- Tags table (for autocomplete)
CREATE TABLE public.tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  type VARCHAR(20) NOT NULL, -- 'simulator', 'car', 'track', 'condition'
  normalized_name VARCHAR(100) NOT NULL, -- lowercase, no spaces
  usage_count INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW(),

  UNIQUE(normalized_name, type)
);

-- Enable RLS
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;

-- RLS Policies for tags
CREATE POLICY "Tags are viewable by everyone"
  ON public.tags FOR SELECT
  USING (true);

CREATE POLICY "Only authenticated users can manage tags"
  ON public.tags FOR ALL
  USING (auth.uid() IS NOT NULL);

CREATE INDEX tags_type_idx ON public.tags(type);
CREATE INDEX tags_usage_idx ON public.tags(usage_count DESC);

-- Favorites table
CREATE TABLE public.favorites (
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  setup_id UUID REFERENCES public.setups(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),

  PRIMARY KEY (user_id, setup_id)
);

-- Enable RLS
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- RLS Policies for favorites
CREATE POLICY "Users can view own favorites"
  ON public.favorites FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own favorites"
  ON public.favorites FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own favorites"
  ON public.favorites FOR DELETE
  USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX setups_user_id_idx ON public.setups(user_id);
CREATE INDEX setups_created_at_idx ON public.setups(created_at DESC);
CREATE INDEX setups_downloads_idx ON public.setups(downloads DESC);
CREATE INDEX favorites_setup_id_idx ON public.favorites(setup_id);

-- Function to handle new user creation (creates profile automatically)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, country)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'country', 'BR')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- View for setup details with ratings (optional, for easier queries)
CREATE VIEW setup_details AS
SELECT
  s.*,
  p.name as author_name,
  p.country as author_country,
  COALESCE(s.rating_average, 0) as avg_rating,
  COALESCE(s.rating_count, 0) as total_ratings
FROM public.setups s
JOIN public.profiles p ON s.user_id = p.id;
```

**Deliverables:**

- `/docs/plans/database-schema.md` - Complete schema documentation
- Supabase migrations executed
- Row Level Security policies configured
- Type definitions generated
- Repository layer created

---

### Phase 3: Authentication System

**Feature:** `02-authentication`

**Implementation Order:**

1. Setup Supabase Auth client
2. Create registration endpoint with validation
3. Email verification flow
4. Login endpoint
5. Logout endpoint
6. Auth middleware for protected routes
7. Frontend auth components (Login/Register forms)
8. ViewModels for auth
9. Auth context/hooks

**Files to Create:**

**Backend:**

```typescript
// lib/db/supabase.ts - Supabase client setup
// lib/services/auth.service.ts - Auth business logic
// lib/repositories/auth.repository.ts - Auth data access
// lib/validators/auth.validator.ts - Zod schemas
// middleware.ts - Auth middleware
// app/api/auth/register/route.ts
// app/api/auth/login/route.ts
// app/api/auth/logout/route.ts
// app/api/auth/callback/route.ts - OAuth callback
```

**Frontend:**

```typescript
// hooks/useSupabase.ts - Supabase client hook
// hooks/useAuth.ts - Auth state and methods
// components/features/auth/LoginForm.tsx
// components/features/auth/RegisterForm.tsx
// viewmodels/auth/useLoginViewModel.ts
// viewmodels/auth/useRegisterViewModel.ts
// models/auth.model.ts
```

**Supabase Client Setup:**

```typescript
// lib/db/supabase.ts
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side client with service role
import { createClient as createServerClient } from "@supabase/supabase-js";

export const supabaseAdmin = createServerClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);
```

**Validation Schema Example:**

```typescript
// lib/validators/auth.validator.ts
import { z } from "zod";

export const registerSchema = z
  .object({
    email: z.string().email("Email inválido"),
    name: z
      .string()
      .min(2, "Nome deve ter pelo menos 2 caracteres")
      .max(100, "Nome muito longo"),
    country: z
      .string()
      .length(2, "Código de país inválido")
      .regex(/^[A-Z]{2}$/, "Use código ISO de 2 letras"),
    password: z
      .string()
      .min(8, "Senha deve ter pelo menos 8 caracteres")
      .regex(/[A-Z]/, "Senha deve conter letra maiúscula")
      .regex(/[0-9]/, "Senha deve conter número"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Senhas não conferem",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha obrigatória"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
```

**Auth Hook Example:**

```typescript
// hooks/useAuth.ts
import { useEffect, useState } from "react";
import { supabase } from "@/lib/db/supabase";
import type { User } from "@supabase/supabase-js";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { user, loading };
};
```

**MVVM Example:**

```typescript
// viewmodels/auth/useLoginViewModel.ts
import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser } from "@/models/auth.model";
import type { LoginInput } from "@/lib/validators/auth.validator";

export const useLoginViewModel = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (data: LoginInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await loginUser(data);

      if (result.success) {
        router.push("/dashboard");
      } else {
        setError(result.error || "Erro ao fazer login");
      }
    } catch (err) {
      setError("Erro inesperado. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    error,
    handleLogin,
  };
};
```

```typescript
// models/auth.model.ts
import { supabase } from "@/lib/db/supabase";
import type {
  LoginInput,
  RegisterInput,
} from "@/lib/validators/auth.validator";
import type { ApiResponse } from "@/types/api.types";

export const loginUser = async (data: LoginInput): Promise<ApiResponse> => {
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      return {
        success: false,
        error: "Email ou senha incorretos",
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: "Erro ao fazer login",
    };
  }
};

export const registerUser = async (
  data: RegisterInput,
): Promise<ApiResponse> => {
  try {
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          name: data.name,
          country: data.country,
        },
      },
    });

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      message: "Verifique seu email para confirmar o cadastro",
    };
  } catch (error) {
    return {
      success: false,
      error: "Erro ao criar conta",
    };
  }
};

export const logoutUser = async (): Promise<ApiResponse> => {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        error: "Erro ao sair",
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: "Erro ao sair",
    };
  }
};
```

```typescript
// components/features/auth/LoginForm.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLoginViewModel } from '@/viewmodels/auth/useLoginViewModel';
import { loginSchema } from '@/lib/validators/auth.validator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const LoginForm = () => {
  const { isLoading, error, handleLogin } = useLoginViewModel();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema)
  });

  return (
    <form onSubmit={handleSubmit(handleLogin)} className="space-y-4">
      <div>
        <Input
          {...register('email')}
          placeholder="Email"
          type="email"
        />
        {errors.email && (
          <span className="text-sm text-red-500">
            {errors.email.message as string}
          </span>
        )}
      </div>

      <div>
        <Input
          {...register('password')}
          placeholder="Senha"
          type="password"
        />
        {errors.password && (
          <span className="text-sm text-red-500">
            {errors.password.message as string}
          </span>
        )}
      </div>

      {error && (
        <div className="text-sm text-red-500">{error}</div>
      )}

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Entrando...' : 'Entrar'}
      </Button>
    </form>
  );
};
```

**Middleware for Protected Routes:**

```typescript
// middleware.ts
import { createMiddlewareClient } from "@supabase/auth-helpers-nextjs";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Protect routes that require authentication
  if (!session && req.nextUrl.pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Redirect authenticated users away from auth pages
  if (
    session &&
    (req.nextUrl.pathname === "/login" || req.nextUrl.pathname === "/register")
  ) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return res;
}

export const config = {
  matcher: ["/dashboard/:path*", "/upload/:path*", "/login", "/register"],
};
```

**Deliverables:**

- `/docs/features/02-authentication.md` - Complete feature documentation
- Working registration with email validation
- Working login system
- Logout functionality
- Auth middleware protecting routes
- Frontend forms with proper validation
- Supabase Auth fully integrated

---

### Phase 4: File Upload System

**Feature:** `03-file-upload`

**Implementation Order:**

1. Configure Cloudflare R2 client
2. Create file validation utilities
3. Create upload service
4. Create upload API endpoint
5. Frontend upload component
6. Upload ViewModel
7. Progress tracking

**Security Validations Required:**

```typescript
// constants/validation.constants.ts
export const FILE_UPLOAD = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_EXTENSIONS: [".ini", ".txt", ".json", ".svm", ".sto", ".setup"],
  ALLOWED_MIME_TYPES: [
    "text/plain",
    "application/json",
    "application/octet-stream",
  ],
  MAGIC_NUMBERS: {
    // File signatures to validate actual file type
  },
} as const;
```

**Validation Flow:**

1. Check file size
2. Check file extension
3. Check MIME type
4. Validate magic number (file signature)
5. Parse file content (ensure it's valid setup format)
6. Sanitize filename
7. Generate unique storage key
8. Upload to R2
9. Save metadata to database

**Files to Create:**

```typescript
// lib/storage/r2.client.ts
// lib/services/upload.service.ts
// lib/validators/file.validator.ts
// lib/utils/file.utils.ts
// app/api/setups/upload/route.ts
// components/features/setup/SetupUploadForm.tsx
// viewmodels/setup/useSetupUploadViewModel.ts
// hooks/useFileUpload.ts
```

**Deliverables:**

- `/docs/features/03-file-upload.md`
- Secure file upload system
- R2 integration working
- File validation complete
- Upload UI with progress bar

---

### Phase 5: Setup Management (CRUD)

**Feature:** `04-setup-crud`

**Implementation Order:**

1. Create setup service layer
2. Create setup repository
3. Implement CRUD API endpoints
4. Create setup list component
5. Create setup detail component
6. Create setup card component
7. ViewModels for setup management

**API Endpoints:**

- `GET /api/setups` - List setups with filters
- `GET /api/setups/[id]` - Get setup details
- `POST /api/setups` - Create setup (with upload)
- `PATCH /api/setups/[id]` - Update setup metadata
- `DELETE /api/setups/[id]` - Delete setup
- `GET /api/setups/download/[id]` - Download setup file

**Deliverables:**

- `/docs/features/04-setup-crud.md`
- Complete CRUD operations
- Setup listing page
- Setup detail page
- Download functionality

---

### Phase 6: Rating System ⭐

**Feature:** `05-rating-system`

**Implementation Order:**

1. Create rating service layer
2. Create rating repository
3. Implement rating API endpoints
4. Create star rating components
5. Create rating display component
6. Create rating ViewModel
7. Integrate with setup list/detail

**API Endpoints:**

- `POST /api/ratings` - Create or update rating
- `GET /api/ratings/[setupId]` - Get setup ratings
- `DELETE /api/ratings/[setupId]` - Delete user's rating
- `GET /api/users/ratings` - Get user's ratings

**Rating Constants:**

```typescript
// constants/rating.constants.ts
export const RATING = {
  MIN_STARS: 1,
  MAX_STARS: 5,
  DEFAULT_STARS: 3,
} as const;

export const RATING_LABELS: Record<number, string> = {
  1: "Muito ruim",
  2: "Ruim",
  3: "Regular",
  4: "Bom",
  5: "Excelente",
} as const;
```

**Validation Schema:**

```typescript
// lib/validators/rating.validator.ts
import { z } from "zod";
import { RATING } from "@/constants/rating.constants";

export const ratingSchema = z.object({
  setupId: z.string().uuid("ID de setup inválido"),
  stars: z
    .number()
    .int("Estrelas devem ser um número inteiro")
    .min(RATING.MIN_STARS, `Mínimo de ${RATING.MIN_STARS} estrela`)
    .max(RATING.MAX_STARS, `Máximo de ${RATING.MAX_STARS} estrelas`),
  comment: z.string().max(500, "Comentário muito longo").optional(),
});

export type RatingInput = z.infer<typeof ratingSchema>;
```

**Components:**

```typescript
// components/features/rating/StarRating.tsx
// Interactive star rating input component

// components/features/rating/RatingDisplay.tsx
// Read-only rating display with average and count

// components/features/rating/RatingInput.tsx
// Combined star input with submit functionality
```

**ViewModel Example:**

```typescript
// viewmodels/rating/useRatingViewModel.ts
import { useState } from "react";
import { submitRating, getUserRating } from "@/models/rating.model";
import type { RatingInput } from "@/lib/validators/rating.validator";

export const useRatingViewModel = (setupId: string) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userRating, setUserRating] = useState<number | null>(null);

  const handleRatingSubmit = async (stars: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await submitRating({ setupId, stars });

      if (result.success) {
        setUserRating(stars);
      } else {
        setError(result.error || "Erro ao avaliar setup");
      }
    } catch (err) {
      setError("Erro inesperado. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    error,
    userRating,
    handleRatingSubmit,
  };
};
```

**Integration with Setup Card:**

```typescript
// Update SetupCard to show rating
<SetupCard
  setup={setup}
  averageRating={setup.rating_average}
  totalRatings={setup.rating_count}
/>
```

**Deliverables:**

- `/docs/features/05-rating-system.md`
- Working rating system
- Star rating UI components
- Rating aggregation working
- User can rate each setup once
- Ratings display on setup cards/details

---

### Phase 7: Filtering & Search System

**Feature:** `06-filtering-search`

**Implementation Order:**

1. Implement tag system (autocomplete)
2. Create search service with fuzzy matching
3. Create filter API endpoint
4. Frontend filter component
5. Search ViewModel
6. Debounced search input

**Search Features:**

- Full-text search (PostgreSQL tsvector)
- Fuzzy matching for tags
- Filter by simulator, car, track
- Filter by conditions
- **Filter by minimum rating**
- Sort by: newest, most downloaded, **highest rated**, etc.
- Pagination

**Sort Options:**

```typescript
// constants/api.constants.ts
export const SORT_OPTIONS = {
  NEWEST: "created_at",
  MOST_DOWNLOADED: "downloads",
  HIGHEST_RATED: "rating_average",
  MOST_RATED: "rating_count",
} as const;
```

**Files to Create:**

```typescript
// lib/services/search.service.ts
// lib/services/tag.service.ts
// app/api/setups/search/route.ts
// app/api/tags/route.ts
// components/features/setup/SetupFilters.tsx
// components/shared/TagSelect.tsx
// viewmodels/setup/useSetupSearchViewModel.ts
// hooks/useDebounce.ts
```

**Deliverables:**

- `/docs/features/06-filtering-search.md`
- Working search system
- Tag autocomplete
- Filter UI
- Rating-based filtering and sorting
- Pagination

---

### Phase 8: User Profile & Favorites

**Feature:** `07-user-features`

**Implementation Order:**

1. User profile page
2. Favorites system
3. User's uploaded setups list
4. User's ratings history
5. Download history

**API Endpoints:**

- `GET /api/users/profile` - Get user profile
- `PATCH /api/users/profile` - Update profile
- `POST /api/favorites` - Add favorite
- `DELETE /api/favorites/[id]` - Remove favorite
- `GET /api/users/setups` - User's setups
- `GET /api/users/ratings` - User's ratings

**Deliverables:**

- `/docs/features/07-user-features.md`
- User profile page
- Favorites system
- User setup management
- User ratings overview

---

### Phase 9: Polish & Optimization

**Feature:** `08-optimization`

**Tasks:**

1. Add loading states everywhere
2. Error boundaries
3. SEO optimization
4. Performance optimization
5. Responsive design refinement
6. Accessibility improvements
7. Analytics integration (optional)

**Deliverables:**

- `/docs/features/08-optimization.md`
- Production-ready application
- Performance optimized
- SEO ready

---

## 📘 Code Standards

### TypeScript Standards

```typescript
// ✅ GOOD - Explicit types, no any
interface User {
  id: string;
  email: string;
  name: string;
  country: string;
}

const getUser = async (id: string): Promise<User | null> => {
  // implementation
};

// ❌ BAD - Using any
const getUser = async (id: any): Promise<any> => {
  // implementation
};
```

### Rating Types Example

```typescript
// types/rating.types.ts
export interface Rating {
  id: string;
  setupId: string;
  userId: string;
  stars: number;
  comment?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SetupWithRating {
  id: string;
  title: string;
  // ... other setup fields
  ratingAverage: number;
  ratingCount: number;
  userRating?: number; // Current user's rating if exists
}

export interface RatingStats {
  average: number;
  count: number;
  distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}
```

### Naming Conventions

```typescript
// Constants - UPPER_SNAKE_CASE
export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const API_ENDPOINTS = {
  AUTH: "/api/auth",
  SETUPS: "/api/setups",
  RATINGS: "/api/ratings",
} as const;

// Functions - camelCase
export const validateEmail = (email: string): boolean => {};
export const formatFileSize = (bytes: number): string => {};
export const calculateAverageRating = (ratings: Rating[]): number => {};

// Components - PascalCase
export const SetupCard = () => {};
export const UserProfile = () => {};
export const StarRating = () => {};

// Interfaces/Types - PascalCase
export interface SetupData {}
export type ValidationResult = {};
export type RatingValue = 1 | 2 | 3 | 4 | 5;

// Files - kebab-case or camelCase
// auth.service.ts
// setup-list.tsx
// useFileUpload.ts
// rating.utils.ts
```

### File Organization

```typescript
// ✅ GOOD - Organized imports
// 1. External libraries
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

// 2. Internal modules
import { validateFile } from "@/lib/utils/file.utils";
import { uploadToR2 } from "@/lib/storage/r2.client";
import { calculateAverageRating } from "@/lib/utils/rating.utils";

// 3. Types
import type { UploadResult } from "@/types/upload.types";
import type { Rating } from "@/types/rating.types";

// 4. Constants
import { MAX_FILE_SIZE } from "@/constants/validation.constants";
import { RATING } from "@/constants/rating.constants";

// 5. Components
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/features/rating/StarRating";
```

### Error Handling

```typescript
// ✅ GOOD - Proper error handling
export const uploadFile = async (file: File): Promise<UploadResult> => {
  try {
    // Validation
    const validation = validateFile(file);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.error,
      };
    }

    // Upload
    const result = await uploadToR2(file);

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("Upload failed:", error);

    return {
      success: false,
      error: "Falha no upload. Tente novamente.",
    };
  }
};

// ❌ BAD - No error handling
export const uploadFile = async (file: File) => {
  const result = await uploadToR2(file);
  return result;
};
```

### API Response Format

```typescript
// Standard API response type
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Usage in API Routes
export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();

    // Validation
    const validated = schema.safeParse(body);
    if (!validated.success) {
      return Response.json(
        {
          success: false,
          error: "Dados inválidos",
          message: validated.error.message,
        },
        { status: 400 },
      );
    }

    // Business logic
    const result = await service.create(validated.data);

    return Response.json(
      {
        success: true,
        data: result,
        message: "Criado com sucesso",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("API Error:", error);

    return Response.json(
      {
        success: false,
        error: "Erro interno do servidor",
      },
      { status: 500 },
    );
  }
}
```

---

## 📝 Feature Documentation Template

Every feature MUST have documentation in `/docs/features/` using this template:

```markdown
# Feature: [Feature Name]

## Status

- [ ] Planning
- [ ] In Progress
- [ ] Completed
- [ ] Reviewed

## Overview

Brief description of the feature.

## Requirements

- Requirement 1
- Requirement 2

## Technical Specification

### Database Changes

- Tables created/modified
- Migrations needed

### API Endpoints

| Method | Endpoint     | Description      |
| ------ | ------------ | ---------------- |
| POST   | /api/example | Example endpoint |

### Frontend Components

- Component 1 (`path/to/component.tsx`)
- Component 2

### ViewModels

- ViewModel 1 (`path/to/viewmodel.ts`)

### Files Created/Modified
```

src/
├── path/
│ └── file.ts

```

## Implementation Notes
- Note 1
- Note 2

## Testing Checklist
- [ ] Unit tests written
- [ ] Integration tests written
- [ ] Manual testing completed
- [ ] Edge cases tested

## Known Issues
- Issue 1 (if any)

## Future Improvements
- Improvement 1 (if applicable)
```

---

## 🚀 Development Workflow

### Before Starting ANY Feature:

1. **Read this guide** (`AI_IMPLEMENTATION_GUIDE.md`)
2. **Check** `/docs/plans/` for architecture decisions
3. **Create** feature documentation in `/docs/features/XX-feature-name.md`
4. **Wait** for user approval
5. **Implement** feature following all standards
6. **Update** feature documentation with implementation details
7. **Wait** for user review before moving to next feature

### During Implementation:

- Follow MVVM pattern strictly
- Keep components under 200 lines
- Type everything
- No code duplication
- Extract helpers/utilities immediately
- Write in English (code/comments)
- Use Portuguese for user messages

### After Completing Feature:

- Update feature documentation
- Document any deviations from plan
- Update architecture docs if needed
- Wait for user approval

---

## 🔒 Security Checklist

Every feature must consider:

- [ ] Input validation (Zod schemas)
- [ ] SQL injection prevention (Supabase handles this)
- [ ] XSS prevention (Next.js auto-escapes)
- [ ] CSRF protection (Next.js built-in)
- [ ] File upload validation (type, size, content)
- [ ] Authentication required where needed
- [ ] Authorization checks (user owns resource)
- [ ] Row Level Security (RLS) policies configured
- [ ] Rate limiting (implement if needed)
- [ ] Environment variables properly configured
- [ ] No secrets in code

---

## 📚 Resources & References

### Official Documentation

- [Next.js 14 Docs](https://nextjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Supabase Docs](https://supabase.com/docs)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Cloudflare R2 Docs](https://developers.cloudflare.com/r2/)
- [Zod Documentation](https://zod.dev/)

### Best Practices

- [MVVM Pattern in React](https://medium.com/@AndrewLee/mvvm-in-react)
- [Clean Code TypeScript](https://github.com/labs42io/clean-code-typescript)
- [React Best Practices](https://react.dev/learn)
- [Supabase Auth Helpers](https://supabase.com/docs/guides/auth/auth-helpers/nextjs)

---

## ⚠️ CRITICAL REMINDERS

1. **ONE FEATURE AT A TIME** - Never implement multiple features simultaneously
2. **DOCUMENT EVERYTHING** - Update docs before, during, and after implementation
3. **CONSULT THIS GUIDE** - Always read relevant sections before coding
4. **NO CODE REPETITION** - Extract and reuse immediately
5. **TYPE EVERYTHING** - Strict TypeScript, no `any`
6. **MVVM PATTERN** - Frontend must follow MVVM strictly
7. **COMPONENTIZATION** - Keep components small and focused
8. **ENGLISH CODE** - Only user-facing text in Portuguese
9. **WAIT FOR APPROVAL** - Never move to next feature without user review
10. **SECURITY FIRST** - Validate, sanitize, and protect everything
11. **ROW LEVEL SECURITY** - Always configure RLS policies for Supabase tables

---

## 📞 Questions Protocol

If uncertain about:

- **Architecture decision** → Ask user before proceeding
- **Design choice** → Propose options and wait for decision
- **Scope ambiguity** → Clarify with user
- **Technical approach** → Propose solution and get approval

**Never assume or guess** - always clarify with the user.

---

**This guide is the single source of truth for implementation. Follow it religiously.**

Last Updated: 2026-02-11
Version: 1.2 (Supabase Auth Only - Final)
