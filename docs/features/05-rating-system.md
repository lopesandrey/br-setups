# Feature: Rating System

## Status

- [x] Planning
- [x] In Progress
- [x] Completed
- [ ] Reviewed

## Overview

A 1-5 star rating system that allows authenticated users to rate setups. Each user can rate a setup only once, but can update their rating. The system aggregates ratings and displays average rating and total count on setup cards and detail pages.

## Requirements

- [x] Users can rate setups with 1-5 stars
- [x] One rating per user per setup (upsert behavior)
- [x] Users can update their existing rating
- [x] Users can delete their rating
- [x] Display average rating and total count on setups
- [x] Real-time UI feedback when rating
- [x] Only authenticated users can rate

## Technical Specification

### Database Changes

Already created in Phase 2 (database schema):

```sql
-- Ratings table
CREATE TABLE public.ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  setup_id UUID REFERENCES public.setups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  stars INTEGER NOT NULL,
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  CONSTRAINT rating_stars_range CHECK (stars >= 1 AND stars <= 5),
  CONSTRAINT unique_user_setup_rating UNIQUE(user_id, setup_id)
);

-- Trigger to auto-update rating aggregates on setups table
CREATE TRIGGER rating_aggregates_update
  AFTER INSERT OR UPDATE OR DELETE ON public.ratings
  FOR EACH ROW
  EXECUTE FUNCTION update_setup_rating_aggregates();
```

### API Endpoints

| Method | Endpoint               | Description             | Auth Required |
| ------ | ---------------------- | ----------------------- | ------------- |
| POST   | /api/ratings           | Create or update rating | Yes           |
| GET    | /api/ratings/[setupId] | Get ratings for a setup | No            |
| DELETE | /api/ratings/[setupId] | Delete user's rating    | Yes           |

### Request/Response Examples

**POST /api/ratings**

```typescript
// Request
{
  setupId: string;  // UUID
  stars: number;    // 1-5
  comment?: string; // Optional
}

// Response
{
  success: true;
  data: {
    id: string;
    setupId: string;
    userId: string;
    stars: number;
    createdAt: string;
    updatedAt: string;
  };
  message: "Avaliação salva com sucesso";
}
```

**GET /api/ratings/[setupId]**

```typescript
// Response
{
  success: true;
  data: {
    average: number;      // 0.00 - 5.00
    count: number;        // Total ratings
    userRating?: number;  // Current user's rating (if authenticated)
    distribution: {
      1: number;
      2: number;
      3: number;
      4: number;
      5: number;
    };
  };
}
```

### Frontend Components

| Component     | Path                                           | Description                     |
| ------------- | ---------------------------------------------- | ------------------------------- |
| StarRating    | `components/features/rating/StarRating.tsx`    | Interactive star input          |
| RatingDisplay | `components/features/rating/RatingDisplay.tsx` | Read-only rating display        |
| RatingInput   | `components/features/rating/RatingInput.tsx`   | Combined rating with submit     |
| SetupRating   | `components/features/setup/SetupRating.tsx`    | Rating section for setup detail |

### ViewModels

| ViewModel          | Path                                      | Description             |
| ------------------ | ----------------------------------------- | ----------------------- |
| useRatingViewModel | `viewmodels/rating/useRatingViewModel.ts` | Rating submission logic |

### Service Hooks (React Query)

| Hook            | Path                        | Description          |
| --------------- | --------------------------- | -------------------- |
| useSetupRatings | `hooks/useRatingService.ts` | Fetch setup ratings  |
| useSubmitRating | `hooks/useRatingService.ts` | Submit/update rating |
| useDeleteRating | `hooks/useRatingService.ts` | Delete user's rating |

### Files Created/Modified

```
src/
├── app/api/ratings/
│   ├── route.ts                          # POST - create/update rating
│   └── [setupId]/
│       └── route.ts                      # GET ratings, DELETE user rating
├── components/features/rating/
│   ├── StarRating.tsx                    # Interactive star component
│   ├── RatingDisplay.tsx                 # Display average rating
│   └── RatingInput.tsx                   # Rating input with submit
├── components/features/setup/
│   ├── SetupRating.tsx                   # Rating section component
│   ├── SetupCard.tsx                     # Updated to use RatingDisplay
│   └── SetupDetail.tsx                   # Updated with SetupRating section
├── hooks/
│   └── useRatingService.ts               # React Query hooks for ratings
├── viewmodels/rating/
│   └── useRatingViewModel.ts             # Rating business logic
├── lib/
│   ├── services/
│   │   └── rating.service.ts             # Rating business logic (server)
│   ├── repositories/
│   │   └── rating.repository.ts          # Rating data access
│   └── validators/
│       └── rating.validator.ts           # Zod schemas
├── types/
│   └── rating.types.ts                   # Rating type definitions
├── constants/
│   └── rating.constants.ts               # Rating constants
└── models/
    └── rating.model.ts                   # Frontend API calls
```

## Implementation Notes

- Uses upsert pattern (ON CONFLICT) for rating creation
- Database trigger handles rating_average and rating_count updates automatically
- Cache invalidation: invalidates setup queries when rating changes
- Uses React Query for state management and caching
- Stars displayed as filled/unfilled Lucide icons
- Hover state shows preview of rating with label
- RatingDisplay supports partial star fills for fractional averages

## Testing Checklist

- [ ] Unit tests for star rating component
- [ ] Integration tests for rating API
- [x] Manual testing completed
- [x] Edge cases tested (rapid clicks, unauthorized)

## Known Issues

None.

## Future Improvements

- Add written reviews/comments
- Rating filtering (show only 4+ star setups)
- Rating sorting in setup list
- Show rating distribution chart
