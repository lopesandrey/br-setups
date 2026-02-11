# Feature: Filtering & Search System

## Status

- [x] Planning
- [x] In Progress
- [x] Completed
- [ ] Reviewed

## Overview

A search and filtering system that requires users to search before seeing setup results. Users must at minimum select a simulator to see results. This ensures users only see relevant setups for their interests.

## Requirements

- [x] **Mandatory search before showing results** - No results shown until user searches
- [x] **Simulator selection required** - User must select at least a simulator
- [x] Full-text search by title/description
- [x] Filter by car
- [x] Filter by track
- [x] Filter by conditions
- [x] Filter by minimum rating
- [x] Sort by: newest, most downloaded, highest rated
- [x] Pagination

## User Flow

```
1. User visits /setups page
2. Search form is displayed (no results shown yet)
3. User must select a simulator (required)
4. User can optionally add: search text, car, track, conditions
5. User clicks "Buscar" or presses Enter
6. Results are shown with applied filters
7. User can refine filters and search again
```

## Technical Specification

### API Endpoints

| Method | Endpoint    | Description                                 |
| ------ | ----------- | ------------------------------------------- |
| GET    | /api/setups | Get setups with filters (existing, updated) |

### Query Parameters for /api/setups

| Parameter  | Type     | Required | Description                                        |
| ---------- | -------- | -------- | -------------------------------------------------- |
| simulator  | string   | **Yes**  | Simulator name (required for UI, not API)          |
| search     | string   | No       | Full-text search query                             |
| car        | string   | No       | Filter by car                                      |
| track      | string   | No       | Filter by track                                    |
| conditions | string[] | No       | Filter by conditions                               |
| minRating  | number   | No       | Minimum rating (1-5)                               |
| sortBy     | string   | No       | Sort field (created_at, downloads, rating_average) |
| sortOrder  | string   | No       | Sort direction (asc, desc)                         |
| page       | number   | No       | Page number (default: 1)                           |
| pageSize   | number   | No       | Items per page (default: 12)                       |

### Frontend Components

| Component       | Path                                            | Description                              |
| --------------- | ----------------------------------------------- | ---------------------------------------- |
| SetupSearchForm | `components/features/setup/SetupSearchForm.tsx` | Main search form with required simulator |
| SetupCard       | `components/features/setup/SetupCard.tsx`       | Result card (existing)                   |

### ViewModels

| ViewModel             | Path                                        | Description                             |
| --------------------- | ------------------------------------------- | --------------------------------------- |
| useSetupListViewModel | `viewmodels/setup/useSetupListViewModel.ts` | Search state and logic (existing, used) |

### Files Created/Modified

```
src/
├── app/(app)/setups/
│   └── page.tsx                         # Updated: search-first UI
├── components/features/setup/
│   └── SetupSearchForm.tsx              # New: main search form
└── components/ui/
    ├── collapsible.tsx                  # New: shadcn component
    └── checkbox.tsx                     # New: shadcn component
```

## Implementation Notes

- Search form displays first, no results until search submitted
- Simulator is a required field (validated via Zod)
- Advanced filters (car, track, conditions, rating) in collapsible section
- Uses existing API and ViewModel, no backend changes needed
- Uses React Query for caching search results
- Sort options: newest, most downloaded, highest rated
- Pagination with previous/next buttons

## Testing Checklist

- [x] Cannot see results without selecting simulator
- [x] Full-text search works correctly
- [x] All filters work independently and combined
- [x] Sorting works correctly
- [x] Pagination works
- [x] Mobile responsive

## Known Issues

None.

## Future Improvements

- URL query params sync for shareable links
- Save recent searches
- Tag autocomplete for car/track
- Save favorite filters
