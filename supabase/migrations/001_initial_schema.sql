-- Racing Setup Sharing Platform - Initial Schema
-- Version: 1.0
-- Date: 2026-02-11

-- ============================================
-- EXTENSIONS
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- ============================================

-- Users table (extends Supabase Auth)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users (id) ON DELETE CASCADE PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    country VARCHAR(2) NOT NULL, -- ISO country code
    created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR
SELECT USING (true);

CREATE POLICY "Users can insert own profile" ON public.profiles FOR
INSERT
WITH
    CHECK (auth.uid () = id);

CREATE POLICY "Users can update own profile" ON public.profiles FOR
UPDATE USING (auth.uid () = id);

-- ============================================
-- SETUPS TABLE
-- ============================================

-- Setups table
CREATE TABLE public.setups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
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
rating_average DECIMAL(3, 2) DEFAULT 0.00, -- Average rating (0.00 to 5.00)
rating_count INTEGER DEFAULT 0, -- Total number of ratings
created_at TIMESTAMP
WITH
    TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP
WITH
    TIME ZONE DEFAULT NOW(),

-- Full-text search
search_vector TSVECTOR,

-- Constraints
CONSTRAINT rating_average_range CHECK (rating_average >= 0 AND rating_average <= 5)
);

-- Enable RLS
ALTER TABLE public.setups ENABLE ROW LEVEL SECURITY;

-- RLS Policies for setups
CREATE POLICY "Setups are viewable by everyone" ON public.setups FOR
SELECT USING (true);

CREATE POLICY "Authenticated users can create setups" ON public.setups FOR
INSERT
WITH
    CHECK (auth.uid () = user_id);

CREATE POLICY "Users can update own setups" ON public.setups FOR
UPDATE USING (auth.uid () = user_id);

CREATE POLICY "Users can delete own setups" ON public.setups FOR DELETE USING (auth.uid () = user_id);

-- Indexes for setups
CREATE INDEX setups_search_idx ON public.setups USING GIN (search_vector);

CREATE INDEX setups_rating_avg_idx ON public.setups (rating_average DESC);

CREATE INDEX setups_rating_count_idx ON public.setups (rating_count DESC);

CREATE INDEX setups_user_id_idx ON public.setups (user_id);

CREATE INDEX setups_created_at_idx ON public.setups (created_at DESC);

CREATE INDEX setups_downloads_idx ON public.setups (downloads DESC);

CREATE INDEX setups_simulator_idx ON public.setups (simulator);

CREATE INDEX setups_car_idx ON public.setups (car);

CREATE INDEX setups_track_idx ON public.setups (track);

-- Function to update search vector
CREATE OR REPLACE FUNCTION update_setup_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := to_tsvector('english',
    COALESCE(NEW.title, '') || ' ' ||
    COALESCE(NEW.description, '') || ' ' ||
    COALESCE(NEW.simulator, '') || ' ' ||
    COALESCE(NEW.car, '') || ' ' ||
    COALESCE(NEW.track, '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update search vector
CREATE TRIGGER setups_search_update
  BEFORE INSERT OR UPDATE ON public.setups
  FOR EACH ROW
  EXECUTE FUNCTION update_setup_search_vector();

-- ============================================
-- RATINGS TABLE
-- ============================================

-- Ratings table
CREATE TABLE public.ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  setup_id UUID REFERENCES public.setups(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  stars INTEGER NOT NULL,
  comment TEXT, -- Optional comment (future feature)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

-- Constraints
CONSTRAINT rating_stars_range CHECK (stars >= 1 AND stars <= 5),
  CONSTRAINT unique_user_setup_rating UNIQUE(user_id, setup_id)
);

-- Enable RLS
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for ratings
CREATE POLICY "Ratings are viewable by everyone" ON public.ratings FOR
SELECT USING (true);

CREATE POLICY "Authenticated users can create ratings" ON public.ratings FOR
INSERT
WITH
    CHECK (auth.uid () = user_id);

CREATE POLICY "Users can update own ratings" ON public.ratings FOR
UPDATE USING (auth.uid () = user_id);

CREATE POLICY "Users can delete own ratings" ON public.ratings FOR DELETE USING (auth.uid () = user_id);

-- Indexes for ratings
CREATE INDEX ratings_setup_id_idx ON public.ratings (setup_id);

CREATE INDEX ratings_user_id_idx ON public.ratings (user_id);

CREATE INDEX ratings_stars_idx ON public.ratings (stars);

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

-- ============================================
-- TAGS TABLE
-- ============================================

-- Tags table (for autocomplete)
CREATE TABLE public.tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'simulator', 'car', 'track', 'condition'
    normalized_name VARCHAR(100) NOT NULL, -- lowercase, no spaces
    usage_count INTEGER DEFAULT 1,
    created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT NOW(),
        UNIQUE (normalized_name, type)
);

-- Enable RLS
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;

-- RLS Policies for tags
CREATE POLICY "Tags are viewable by everyone" ON public.tags FOR
SELECT USING (true);

CREATE POLICY "Authenticated users can create tags" ON public.tags FOR
INSERT
WITH
    CHECK (auth.uid () IS NOT NULL);

CREATE POLICY "Authenticated users can update tags" ON public.tags FOR
UPDATE USING (auth.uid () IS NOT NULL);

-- Indexes for tags
CREATE INDEX tags_type_idx ON public.tags(type);

CREATE INDEX tags_usage_idx ON public.tags (usage_count DESC);

CREATE INDEX tags_normalized_name_idx ON public.tags (normalized_name);

-- ============================================
-- FAVORITES TABLE
-- ============================================

-- Favorites table
CREATE TABLE public.favorites (
    user_id UUID REFERENCES public.profiles (id) ON DELETE CASCADE,
    setup_id UUID REFERENCES public.setups (id) ON DELETE CASCADE,
    created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT NOW(),
        PRIMARY KEY (user_id, setup_id)
);

-- Enable RLS
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- RLS Policies for favorites
CREATE POLICY "Users can view own favorites" ON public.favorites FOR
SELECT USING (auth.uid () = user_id);

CREATE POLICY "Users can create own favorites" ON public.favorites FOR
INSERT
WITH
    CHECK (auth.uid () = user_id);

CREATE POLICY "Users can delete own favorites" ON public.favorites FOR DELETE USING (auth.uid () = user_id);

-- Indexes for favorites
CREATE INDEX favorites_setup_id_idx ON public.favorites (setup_id);

-- ============================================
-- AUTO-CREATE PROFILE ON USER SIGNUP
-- ============================================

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

-- ============================================
-- VIEWS
-- ============================================

-- View for setup details with author info
CREATE VIEW public.setup_details AS
SELECT
    s.*,
    p.name as author_name,
    p.country as author_country
FROM public.setups s
    JOIN public.profiles p ON s.user_id = p.id;

-- ============================================
-- INITIAL TAGS DATA
-- ============================================

-- Insert default simulators
INSERT INTO
    public.tags (name, type, normalized_name)
VALUES (
        'Assetto Corsa',
        'simulator',
        'assetto_corsa'
    ),
    (
        'Assetto Corsa Competizione',
        'simulator',
        'assetto_corsa_competizione'
    ),
    (
        'iRacing',
        'simulator',
        'iracing'
    ),
    (
        'rFactor 2',
        'simulator',
        'rfactor_2'
    ),
    (
        'Automobilista 2',
        'simulator',
        'automobilista_2'
    ),
    (
        'Project CARS 2',
        'simulator',
        'project_cars_2'
    ),
    (
        'Gran Turismo 7',
        'simulator',
        'gran_turismo_7'
    ),
    ('F1 24', 'simulator', 'f1_24');

-- Insert default conditions
INSERT INTO
    public.tags (name, type, normalized_name)
VALUES ('Dry', 'condition', 'dry'),
    ('Wet', 'condition', 'wet'),
    (
        'Qualifying',
        'condition',
        'qualifying'
    ),
    ('Race', 'condition', 'race'),
    (
        'Practice',
        'condition',
        'practice'
    ),
    (
        'Hot Track',
        'condition',
        'hot_track'
    ),
    (
        'Cold Track',
        'condition',
        'cold_track'
    );