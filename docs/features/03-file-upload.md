# Feature: 03 - File Upload System

## Status

- [x] Planning
- [x] In Progress
- [x] Completed
- [ ] Reviewed

## Overview

Complete file upload system for racing setups using Cloudflare R2 (S3-compatible storage) with presigned URLs for direct browser uploads, file validation, and setup creation workflow.

## Requirements

- ✅ File validation (size, extension, MIME type)
- ✅ Presigned URL generation for direct uploads
- ✅ Upload progress tracking
- ✅ Setup metadata creation in database
- ✅ Setup listing API with filters
- ✅ MVVM pattern for upload UI
- ✅ Protected upload page (auth required)

## Technical Specification

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Upload Page                                  │
│  /upload (protected)                                            │
└─────────────────────┬───────────────────────────────────────────┘
                      │ uses
┌─────────────────────▼───────────────────────────────────────────┐
│                     SetupUploadForm (View)                       │
│  Components: FileUpload, form fields                            │
└─────────────────────┬───────────────────────────────────────────┘
                      │ uses
┌─────────────────────▼───────────────────────────────────────────┐
│                     useSetupUploadViewModel                      │
│  Handles: validation, upload flow, state                        │
└─────────────────────┬───────────────────────────────────────────┘
                      │ calls
┌─────────────────────▼───────────────────────────────────────────┐
│                     setup.model.ts (API Calls)                   │
│  getUploadUrl, uploadFileToR2, createSetup                      │
└─────────────────────┬───────────────────────────────────────────┘
                      │ HTTP
┌─────────────────────▼───────────────────────────────────────────┐
│                     API Routes                                   │
│  /api/setups/upload (presigned URL)                             │
│  /api/setups (create setup)                                     │
└─────────────────────┬───────────────────────────────────────────┘
                      │ calls
┌─────────────────────▼───────────────────────────────────────────┐
│                     Services                                     │
│  upload.service.ts, setup.service.ts                            │
└─────────────────────┬───────────────────────────────────────────┘
                      │ uses
┌─────────────────────▼───────────────────────────────────────────┐
│                     Cloudflare R2 / Supabase                     │
│  File storage / Database                                        │
└─────────────────────────────────────────────────────────────────┘
```

### Upload Flow

1. **User selects file** → Client-side validation
2. **Request presigned URL** → `POST /api/setups/upload`
3. **Direct upload to R2** → Using presigned URL (browser → R2)
4. **Create setup record** → `POST /api/setups`
5. **Success** → Redirect to setup detail page

### API Endpoints

| Method | Endpoint             | Description                       |
| ------ | -------------------- | --------------------------------- |
| POST   | `/api/setups/upload` | Generate presigned URL for upload |
| POST   | `/api/setups`        | Create setup record after upload  |
| GET    | `/api/setups`        | List setups with filters          |

### File Validation

| Rule               | Value                                                                             |
| ------------------ | --------------------------------------------------------------------------------- |
| Max Size           | 5MB                                                                               |
| Allowed Extensions | .ini, .json, .txt, .svm, .sto, .setup, .cml, .xml                                 |
| Allowed MIME Types | text/plain, application/json, application/xml, text/xml, application/octet-stream |

### Files Created

```
src/
├── constants/
│   └── file.constants.ts          # File validation constants
│
├── lib/
│   ├── validators/
│   │   └── file.validator.ts      # File validation utilities & Zod schemas
│   └── services/
│       ├── upload.service.ts      # R2 upload operations
│       └── setup.service.ts       # Setup CRUD operations
│
├── models/
│   └── setup.model.ts             # Client-side API calls
│
├── viewmodels/
│   └── setup/
│       └── useSetupUploadViewModel.ts  # Upload form logic
│
├── components/
│   ├── shared/
│   │   └── FileUpload.tsx         # Drag & drop file input
│   └── features/
│       └── setup/
│           └── SetupUploadForm.tsx # Upload form UI
│
├── app/
│   ├── (app)/
│   │   └── upload/
│   │       └── page.tsx           # Upload page (protected)
│   └── api/
│       └── setups/
│           ├── route.ts           # GET (list), POST (create)
│           └── upload/
│               └── route.ts       # POST (presigned URL)
```

### Components

**FileUpload.tsx**

- Drag & drop support
- File selection via click
- Real-time validation feedback
- File info display (name, size)
- Remove file option

**SetupUploadForm.tsx**

- Title, description fields
- Simulator dropdown
- Car, track text inputs
- Conditions toggle buttons
- Upload progress bar
- Success/error states

### ViewModel State

```typescript
interface UploadState {
  status: "idle" | "validating" | "uploading" | "success" | "error";
  progress: number; // 0-100
  error: string | null;
  setup: Setup | null;
}
```

## Implementation Notes

1. **Presigned URLs**: Files upload directly from browser to R2, avoiding server memory usage
2. **Progress Tracking**: XMLHttpRequest used for upload progress events
3. **Validation**: Dual validation (client-side for UX, server-side for security)
4. **Protected Route**: Upload page redirects to login if not authenticated
5. **MVVM Pattern**: Strict separation between view and business logic

## Testing Checklist

- [x] File validation works (size, extension)
- [x] Drag & drop file selection
- [x] Form validation with Zod
- [x] Build compiles without errors
- [ ] Manual testing with local Supabase + R2
- [ ] Upload to R2 works
- [ ] Setup creation in database

## Verification Steps

1. Start local Supabase: `npm run supabase:start`
2. Configure R2 credentials in `.env.local`
3. Start dev server: `npm run dev`
4. Login at `/login`
5. Navigate to `/upload`
6. Select a valid setup file
7. Fill in form fields
8. Submit and verify upload

## Environment Variables Required

```env
# Cloudflare R2
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key
R2_SECRET_ACCESS_KEY=your_secret_key
R2_BUCKET_NAME=racing-setups
NEXT_PUBLIC_R2_PUBLIC_URL=https://your-r2-domain.com
```

## Known Issues

- R2 public URL needs to be configured for file access
- Presigned URL expiration is 1 hour (configurable)

## Next Steps

**Phase 5: Setup Management (CRUD)**

1. Setup detail page
2. Setup listing page with filters
3. Download functionality
4. Edit setup metadata
5. Delete setup
