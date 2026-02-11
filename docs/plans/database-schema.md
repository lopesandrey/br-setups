# Phase 2: Database Schema Design

## Status

- [x] Planning
- [ ] In Progress
- [ ] Completed
- [ ] Reviewed

## Overview

Complete database schema design for the Racing Setup Sharing Platform including profiles, setups, ratings, tags, and favorites tables with Row Level Security (RLS) policies.

## SQL Migration

**To run this migration:**

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Create a new query
4. Paste the contents of `supabase/migrations/001_initial_schema.sql`
5. Click **Run**

## Tables

### 1. profiles

Extended user data (linked to Supabase Auth)

| Column     | Type         | Description                         |
| ---------- | ------------ | ----------------------------------- |
| id         | UUID         | Primary key (references auth.users) |
| email      | VARCHAR(255) | User email (unique)                 |
| name       | VARCHAR(100) | Display name                        |
| country    | VARCHAR(2)   | ISO country code                    |
| created_at | TIMESTAMP    | Creation date                       |
| updated_at | TIMESTAMP    | Last update                         |

### 2. setups

Racing car setups

| Column         | Type         | Description                 |
| -------------- | ------------ | --------------------------- |
| id             | UUID         | Primary key                 |
| user_id        | UUID         | Owner (references profiles) |
| title          | VARCHAR(200) | Setup title                 |
| description    | TEXT         | Setup description           |
| simulator      | VARCHAR(100) | Simulator name              |
| car            | VARCHAR(200) | Car name                    |
| track          | VARCHAR(200) | Track name                  |
| conditions     | JSONB        | Track conditions array      |
| file_url       | TEXT         | R2 file URL                 |
| file_name      | VARCHAR(255) | Original filename           |
| file_size      | INTEGER      | File size in bytes          |
| file_type      | VARCHAR(50)  | File extension              |
| downloads      | INTEGER      | Download count              |
| rating_average | DECIMAL(3,2) | Average rating (0-5)        |
| rating_count   | INTEGER      | Total ratings               |
| search_vector  | TSVECTOR     | Full-text search index      |
| created_at     | TIMESTAMP    | Creation date               |
| updated_at     | TIMESTAMP    | Last update                 |

### 3. ratings

User ratings for setups

| Column     | Type      | Description      |
| ---------- | --------- | ---------------- |
| id         | UUID      | Primary key      |
| setup_id   | UUID      | Setup reference  |
| user_id    | UUID      | User reference   |
| stars      | INTEGER   | Rating (1-5)     |
| comment    | TEXT      | Optional comment |
| created_at | TIMESTAMP | Creation date    |
| updated_at | TIMESTAMP | Last update      |

### 4. tags

Autocomplete tags for filters

| Column          | Type         | Description                   |
| --------------- | ------------ | ----------------------------- |
| id              | UUID         | Primary key                   |
| name            | VARCHAR(100) | Tag display name              |
| type            | VARCHAR(20)  | simulator/car/track/condition |
| normalized_name | VARCHAR(100) | Lowercase, searchable         |
| usage_count     | INTEGER      | Usage frequency               |
| created_at      | TIMESTAMP    | Creation date                 |

### 5. favorites

User bookmarked setups

| Column     | Type      | Description          |
| ---------- | --------- | -------------------- |
| user_id    | UUID      | User reference (PK)  |
| setup_id   | UUID      | Setup reference (PK) |
| created_at | TIMESTAMP | Creation date        |

## Row Level Security (RLS)

All tables have RLS enabled:

| Table     | SELECT | INSERT     | UPDATE | DELETE |
| --------- | ------ | ---------- | ------ | ------ |
| profiles  | Public | Auth       | Own    | -      |
| setups    | Public | Auth (own) | Own    | Own    |
| ratings   | Public | Auth (own) | Own    | Own    |
| tags      | Public | Auth       | Auth   | -      |
| favorites | Own    | Own        | -      | Own    |

## Triggers & Functions

### 1. handle_new_user()

Automatically creates a profile when a new user signs up.

### 2. update_setup_rating_aggregates()

Updates setup's `rating_average` and `rating_count` when ratings change.

### 3. setups_search_update

Updates full-text search vector when setup is created/updated.

## Indexes

- `setups_search_idx` - GIN index for full-text search
- `setups_rating_avg_idx` - Rating sort optimization
- `setups_rating_count_idx` - Rating count sort optimization
- `setups_user_id_idx` - User's setups lookup
- `setups_created_at_idx` - Newest sort optimization
- `setups_downloads_idx` - Most downloaded sort optimization
- `ratings_setup_id_idx` - Setup's ratings lookup
- `ratings_user_id_idx` - User's ratings lookup
- `tags_type_idx` - Tags by type lookup
- `tags_usage_idx` - Popular tags lookup

## View

### setup_details

Convenience view joining setups with author info:

- All setup columns
- `author_name` - Profile name
- `author_country` - Profile country
- `avg_rating` - Rating average
- `total_ratings` - Rating count
