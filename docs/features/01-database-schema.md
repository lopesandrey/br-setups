# Feature: 01 - Database Schema Design

## Status

- [x] Planning
- [x] In Progress
- [x] Completed
- [ ] Reviewed

## Overview

Complete database schema design for the Racing Setup Sharing Platform including profiles, setups, ratings, tags, and favorites tables with Row Level Security (RLS) policies.

## Requirements

- ✅ User profiles table (extends Supabase Auth)
- ✅ Setups table with all metadata
- ✅ Ratings table with 1-5 star system
- ✅ Tags table for autocomplete
- ✅ Favorites table for bookmarks
- ✅ Row Level Security (RLS) policies
- ✅ Auto-create profile on signup trigger
- ✅ Rating aggregation trigger
- ✅ Full-text search support
- ✅ TypeScript types from schema
- ✅ Repository transformers

## Technical Specification

### Database Tables

| Table       | Description                        |
| ----------- | ---------------------------------- |
| `profiles`  | User profiles (extends auth.users) |
| `setups`    | Racing car setups                  |
| `ratings`   | User ratings (1-5 stars)           |
| `tags`      | Autocomplete tags                  |
| `favorites` | User bookmarks                     |

### SQL Migration

Location: [`supabase/migrations/001_initial_schema.sql`](../../supabase/migrations/001_initial_schema.sql)

**To run:**

1. Open Supabase Dashboard → SQL Editor
2. Paste the SQL file contents
3. Click "Run"

### TypeScript Types

| File                                                             | Types                                                      |
| ---------------------------------------------------------------- | ---------------------------------------------------------- |
| [`src/types/profile.types.ts`](../../src/types/profile.types.ts) | Profile, ProfileRow, ProfileInsert, ProfileUpdate          |
| [`src/types/setup.types.ts`](../../src/types/setup.types.ts)     | Setup, SetupRow, SetupWithAuthor, SetupInsert, SetupUpdate |
| [`src/types/rating.types.ts`](../../src/types/rating.types.ts)   | Rating, RatingRow, RatingInsert, RatingValue               |
| [`src/types/tag.types.ts`](../../src/types/tag.types.ts)         | Tag, TagRow, Favorite, FavoriteRow                         |

### Repository Transformers

| File                                                                                             | Functions                                                                    |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| [`src/lib/repositories/profile.repository.ts`](../../src/lib/repositories/profile.repository.ts) | transformProfile, toProfileInsertRow, toProfileUpdateRow                     |
| [`src/lib/repositories/setup.repository.ts`](../../src/lib/repositories/setup.repository.ts)     | transformSetup, transformSetupWithAuthor, toSetupInsertRow, toSetupUpdateRow |
| [`src/lib/repositories/rating.repository.ts`](../../src/lib/repositories/rating.repository.ts)   | transformRating, toRatingInsertRow, toRatingUpdateRow                        |
| [`src/lib/repositories/tag.repository.ts`](../../src/lib/repositories/tag.repository.ts)         | transformTag, toTagInsertRow, normalizeTagName, transformFavorite            |

### Row Level Security Policies

| Table     | SELECT | INSERT         | UPDATE        | DELETE |
| --------- | ------ | -------------- | ------------- | ------ |
| profiles  | Public | Own (auth.uid) | Own           | -      |
| setups    | Public | Own            | Own           | Own    |
| ratings   | Public | Own            | Own           | Own    |
| tags      | Public | Authenticated  | Authenticated | -      |
| favorites | Own    | Own            | -             | Own    |

### Triggers & Functions

1. **`handle_new_user()`** - Auto-creates profile when user signs up
2. **`update_setup_rating_aggregates()`** - Updates setup rating stats when ratings change
3. **`update_setup_search_vector()`** - Updates full-text search index

### Initial Data

The migration includes default tags:

- **Simulators:** Assetto Corsa, ACC, iRacing, rFactor 2, Automobilista 2, Project CARS 2, Gran Turismo 7, F1 24
- **Conditions:** Dry, Wet, Qualifying, Race, Practice, Hot Track, Cold Track

## Implementation Notes

1. **Snake_case in DB, camelCase in App**: Repository transformers handle the conversion
2. **Rating Aggregation**: Automatically calculated via trigger - no manual updates needed
3. **Full-text Search**: Uses PostgreSQL `tsvector` for efficient search
4. **Type Safety**: All database operations are fully typed

## Testing Checklist

- [x] SQL migration created
- [x] TypeScript types compile
- [x] Repository transformers compile
- [ ] Migration runs successfully in Supabase (pending user action)
- [ ] RLS policies work correctly
- [ ] Triggers fire correctly

## Verification Steps

After running the migration in Supabase:

1. Check Tables: Dashboard → Table Editor (should show 5 tables)
2. Check RLS: Dashboard → Authentication → Policies
3. Check Triggers: Dashboard → Database → Triggers
4. Test Profile Creation: Sign up a user and verify profile is auto-created

## Known Issues

None

## Next Steps

**Phase 3: Authentication System**

1. Setup Supabase Auth client
2. Create registration endpoint
3. Email verification flow
4. Login/Logout endpoints
5. Auth middleware for protected routes
6. Frontend auth components
7. Auth ViewModels

## Files Created

```
src/
├── types/
│   ├── index.ts              # Barrel export
│   ├── profile.types.ts      # Profile types
│   ├── setup.types.ts        # Setup types
│   ├── rating.types.ts       # Rating types
│   └── tag.types.ts          # Tag & Favorite types
│
└── lib/
    └── repositories/
        ├── index.ts              # Barrel export
        ├── profile.repository.ts # Profile transformers
        ├── setup.repository.ts   # Setup transformers
        ├── rating.repository.ts  # Rating transformers
        └── tag.repository.ts     # Tag transformers

supabase/
└── migrations/
    └── 001_initial_schema.sql    # Complete SQL migration

docs/
└── plans/
    └── database-schema.md        # Schema documentation
```
