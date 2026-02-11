# Feature: User Profile & Favorites

## Status

- [x] Planning
- [x] In Progress
- [x] Completed
- [ ] Reviewed

## Overview

This feature implements user profile management and favorites functionality. Users can view their profile, edit their information, and manage their favorite setups.

## Requirements

- User can view their profile with statistics
- User can edit their name and country
- User can add/remove setups from favorites
- User can view their favorite setups
- Profile page shows tabs for overview, setups, favorites, and ratings

## Technical Specification

### Database

The following tables are used (already created in Phase 2):

- `profiles` - User profile data
- `favorites` - User favorite setups (user_id, setup_id)

### API Endpoints

| Method | Endpoint           | Description                 |
| ------ | ------------------ | --------------------------- |
| GET    | /api/users/profile | Get user profile with stats |
| PATCH  | /api/users/profile | Update user profile         |
| GET    | /api/favorites     | Get user's favorite setups  |
| POST   | /api/favorites     | Add setup to favorites      |
| DELETE | /api/favorites     | Remove setup from favorites |

### Frontend Components

- `UserProfileCard` (`src/components/features/user/UserProfileCard.tsx`) - Profile display/edit card
- `FavoriteButton` (`src/components/features/user/FavoriteButton.tsx`) - Favorite toggle button

### ViewModels

- `useUserProfileViewModel` (`src/viewmodels/user/useUserProfileViewModel.ts`) - Profile page logic

### Hooks

- `useUserProfile` - Get user profile
- `useUpdateProfile` - Update user profile
- `useFavoriteIds` - Get favorite setup IDs
- `useFavoriteSetups` - Get favorite setups with details
- `useAddToFavorites` - Add to favorites (optimistic update)
- `useRemoveFromFavorites` - Remove from favorites (optimistic update)
- `useToggleFavorite` - Toggle favorite status

### Files Created/Modified

```
src/
├── types/
│   └── profile.types.ts          # Added Favorite, FavoriteRow, UserProfileWithStats
├── lib/
│   ├── repositories/
│   │   └── user.repository.ts    # NEW - User data access
│   └── validators/
│       └── user.validator.ts     # NEW - Profile/favorite validation
├── app/
│   └── api/
│       ├── users/
│       │   └── profile/
│       │       └── route.ts      # NEW - Profile API
│       └── favorites/
│           └── route.ts          # NEW - Favorites API
├── models/
│   └── user.model.ts             # NEW - User API client
├── hooks/
│   └── useUser.ts                # NEW - React Query hooks
├── viewmodels/
│   └── user/
│       └── useUserProfileViewModel.ts  # NEW - Profile ViewModel
├── components/
│   └── features/
│       └── user/
│           ├── UserProfileCard.tsx     # NEW - Profile card
│           └── FavoriteButton.tsx      # NEW - Favorite button
└── app/
    └── (app)/
        └── profile/
            └── page.tsx          # NEW - Profile page
```

## Implementation Notes

1. Favorites use optimistic updates for instant UI feedback
2. Profile stats are calculated server-side (setup count, downloads, etc.)
3. FavoriteButton only renders for authenticated users
4. Profile edit uses inline form with validation

## Testing Checklist

- [x] Profile page loads correctly
- [x] Profile edit form validates input
- [x] Profile update works
- [x] Favorite toggle works
- [x] Optimistic updates work
- [ ] Manual testing completed
- [ ] Edge cases tested

## Known Issues

- None

## Future Improvements

- Add avatar upload functionality
- Add setup list with pagination in profile tabs
- Add ratings history in profile
- Add download history tracking
