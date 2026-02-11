# Feature: Setup Management (CRUD)

## Status

- [x] Planning
- [x] In Progress
- [x] Completed
- [ ] Reviewed

## Overview

Complete CRUD (Create, Read, Update, Delete) operations for setups, including listing with filters, detailed view, download functionality, and owner management capabilities.

## Requirements

- List all setups with filtering and pagination
- View setup details
- Download setup files
- Edit setup metadata (owner only)
- Delete setups (owner only)
- Track download counts

## Technical Specification

### API Endpoints

| Method | Endpoint                  | Description              |
| ------ | ------------------------- | ------------------------ |
| GET    | /api/setups               | List setups with filters |
| GET    | /api/setups/[id]          | Get setup details        |
| PATCH  | /api/setups/[id]          | Update setup metadata    |
| DELETE | /api/setups/[id]          | Delete setup             |
| GET    | /api/setups/download/[id] | Get download URL         |

### Query Parameters (GET /api/setups)

| Parameter  | Type   | Description                                        |
| ---------- | ------ | -------------------------------------------------- |
| simulator  | string | Filter by simulator name                           |
| car        | string | Filter by car name                                 |
| track      | string | Filter by track name                               |
| search     | string | Full-text search                                   |
| minRating  | number | Minimum average rating                             |
| conditions | string | Comma-separated conditions                         |
| page       | number | Page number (default: 1)                           |
| pageSize   | number | Items per page (max: 100)                          |
| sortBy     | string | Sort field (created_at, downloads, rating_average) |
| sortOrder  | string | asc or desc                                        |

### Frontend Components

- `SetupCard` (`src/components/features/setup/SetupCard.tsx`)
  - Displays setup in card format for list view
  - Shows rating, downloads, author info
  - Clickable to navigate to detail page

- `SetupList` (`src/components/features/setup/SetupList.tsx`)
  - Grid layout for setup cards
  - Loading, error, and empty states
  - Pagination controls

- `SetupFilters` (`src/components/features/setup/SetupFilters.tsx`)
  - Search input
  - Simulator dropdown
  - Car/Track text inputs
  - Conditions toggle buttons
  - Sort options

- `SetupDetail` (`src/components/features/setup/SetupDetail.tsx`)
  - Full setup information display
  - Download button
  - Edit/Delete buttons for owner
  - Rating display

### ViewModels

- `useSetupListViewModel` (`src/viewmodels/setup/useSetupListViewModel.ts`)
  - Manages list state, filters, pagination
  - Handles data fetching with React transitions
  - Filter and sort management

- `useSetupDetailViewModel` (`src/viewmodels/setup/useSetupDetailViewModel.ts`)
  - Fetches single setup
  - Handles download, delete actions
  - Navigation helpers

### Files Created/Modified

```
src/
├── app/
│   ├── (app)/
│   │   └── setups/
│   │       ├── page.tsx              # Updated list page
│   │       └── [id]/
│   │           └── page.tsx          # Updated detail page
│   └── api/
│       └── setups/
│           ├── [id]/
│           │   └── route.ts          # NEW - GET, PATCH, DELETE
│           └── download/
│               └── [id]/
│                   └── route.ts      # NEW - Download endpoint
│
├── components/
│   └── features/
│       └── setup/
│           ├── SetupCard.tsx         # NEW
│           ├── SetupList.tsx         # NEW
│           ├── SetupFilters.tsx      # NEW
│           └── SetupDetail.tsx       # NEW
│
├── constants/
│   └── simulators.constants.ts       # NEW - Simulator list & conditions
│
└── viewmodels/
    └── setup/
        ├── useSetupListViewModel.ts  # NEW
        └── useSetupDetailViewModel.ts # NEW
```

## Implementation Notes

### MVVM Pattern

The implementation follows MVVM strictly:

- **View** (Page/Component): Only handles rendering and user interactions
- **ViewModel** (Hook): Contains all business logic, state management
- **Model** (API Client): Handles data fetching via HTTP

### Filter Architecture

Filters use a debounced approach with React transitions to prevent UI blocking during API calls. Filter state is managed entirely in the ViewModel.

### Download Flow

1. User clicks download button
2. API endpoint `/api/setups/download/[id]` is called
3. Server increments download count
4. Returns download URL (local API path in dev, R2 URL in prod)
5. Browser opens URL to download file

### Authorization

- List/Detail: Public (no auth required)
- Update/Delete: Requires authentication AND ownership check
- RLS policies in database provide additional security layer

## Testing Checklist

- [x] Setup list loads correctly
- [x] Filters work (simulator, car, track, conditions)
- [x] Search functionality works
- [x] Pagination works
- [x] Sorting works (newest, most downloaded, highest rated)
- [x] Setup detail page loads
- [x] Download functionality works
- [x] Edit setup works (owner only)
- [x] Delete setup works (owner only)
- [x] Non-owner cannot edit/delete
- [x] Empty states display correctly
- [x] Error states display correctly
- [x] Loading states display correctly

## Known Issues

- None at this time

## Future Improvements

- Add edit page/form (currently only API exists)
- Add bulk actions for setup management
- Add advanced search with autocomplete
- Add related setups recommendations
- Add download history tracking per user
