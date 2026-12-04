-- ================================================================
-- BG Stats KR: Multi-User Platform Database Schema
-- Run this script in your Supabase project's SQL Editor
-- ================================================================

-- 1. Create profiles table (links to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  username TEXT UNIQUE,
  nickname TEXT NOT NULL DEFAULT '보드게이머',
  avatar_url TEXT,
  bgg_username TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Restrict direct table reads to the account owner so email addresses are not exposed publicly
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id AND role = 'user');

-- Prevent non-service-role users from escalating their own role via UPDATE
CREATE OR REPLACE FUNCTION public.prevent_profile_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND COALESCE(auth.role(), '') <> 'service_role' THEN
    RAISE EXCEPTION 'Insufficient privileges to change user role';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_profile_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_profile_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_escalation();

-- Public-safe profile view (excludes private email, enforces caller RLS)
CREATE OR REPLACE VIEW public.public_profiles
WITH (security_invoker = true) AS
SELECT
  id,
  username,
  nickname,
  avatar_url,
  bgg_username,
  role,
  created_at
FROM public.profiles;

GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- 2. Trigger to automatically create a profile on user signup
-- Always assign 'user' role (never trust client-supplied raw_user_meta_data->>'role')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nickname, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nickname', split_part(NEW.email, '@', 1)),
    'user'
  );
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Create user_games table
CREATE TABLE IF NOT EXISTS public.user_games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  bgg_id INT,
  boardlife_id INT,
  title_kr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  year_published INT,
  image TEXT,
  thumbnail TEXT,
  min_players INT DEFAULT 1,
  max_players INT DEFAULT 4,
  best_players TEXT,
  min_playtime INT DEFAULT 30,
  max_playtime INT DEFAULT 60,
  weight NUMERIC(3,2),
  bgg_rating NUMERIC(4,2),
  bgg_rank INT,
  categories TEXT[],
  mechanics TEXT[],
  designers TEXT[],
  publisher_kr TEXT,
  publisher_en TEXT,
  edition TEXT,
  status TEXT NOT NULL DEFAULT 'owned',
  user_rating NUMERIC(3,1),
  purchase_price INT,            -- ⭐ 개인 구매가 (본인에게만 공개)
  purchase_price_raw TEXT,
  resale_price INT,
  delivery_status TEXT,
  shipping_date TEXT,
  shipping_history TEXT,
  purchase_date TEXT,
  purchase_store TEXT,
  sleeves JSONB,
  organizer TEXT,
  notes TEXT,
  links JSONB,
  is_expansion BOOLEAN DEFAULT false,
  base_game_id TEXT,
  favorite BOOLEAN DEFAULT false,
  is_public BOOLEAN DEFAULT true, -- 다른 사용자가 열람 가능 여부
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Unique index required for upsert(onConflict: 'user_id, title_kr') in cloud-sync
CREATE UNIQUE INDEX IF NOT EXISTS user_games_user_id_title_kr_idx
  ON public.user_games (user_id, title_kr);

-- Enable RLS for user_games
ALTER TABLE public.user_games ENABLE ROW LEVEL SECURITY;

-- Owner has full control (direct reads of user_games are owner-only so purchase_price cannot be leaked)
DROP POLICY IF EXISTS "Users can manage their own games" ON public.user_games;
CREATE POLICY "Users can manage their own games"
  ON public.user_games FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Public reads MUST go through public.public_user_games view, which masks purchase_price
DROP POLICY IF EXISTS "Public games can be viewed by anyone" ON public.user_games;

-- 4. Privacy View: public_user_games
-- Masks purchase_price and purchase_price_raw for anyone who is NOT the owner
CREATE OR REPLACE VIEW public.public_user_games
WITH (security_invoker = true) AS
SELECT
  id,
  user_id,
  bgg_id,
  boardlife_id,
  title_kr,
  title_en,
  year_published,
  image,
  thumbnail,
  min_players,
  max_players,
  best_players,
  min_playtime,
  max_playtime,
  weight,
  bgg_rating,
  bgg_rank,
  categories,
  mechanics,
  designers,
  publisher_kr,
  publisher_en,
  edition,
  status,
  user_rating,
  -- ⭐ 본인(auth.uid())에게만 구매가를 반환하고, 타인에게는 NULL로 완벽 마스킹!
  CASE 
    WHEN auth.uid() = user_id THEN purchase_price 
    ELSE NULL 
  END AS purchase_price,
  CASE 
    WHEN auth.uid() = user_id THEN purchase_price_raw 
    ELSE NULL 
  END AS purchase_price_raw,
  resale_price,
  delivery_status,
  shipping_date,
  shipping_history,
  purchase_date,
  purchase_store,
  sleeves,
  organizer,
  notes,
  links,
  is_expansion,
  base_game_id,
  favorite,
  is_public,
  created_at,
  updated_at
FROM public.user_games
WHERE is_public = true OR auth.uid() = user_id;

GRANT SELECT ON public.public_user_games TO anon, authenticated;

-- 5. Create user_plays table
CREATE TABLE IF NOT EXISTS public.user_plays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  bgg_play_id INT,
  game_id UUID REFERENCES public.user_games(id) ON DELETE CASCADE,
  game_title_kr TEXT,
  game_title_en TEXT,
  game_image TEXT,
  expansion_ids TEXT[],
  date DATE NOT NULL,
  start_time TEXT,
  duration_minutes INT DEFAULT 0,
  location_id TEXT,
  location_name TEXT,
  is_coop BOOLEAN DEFAULT false,
  coop_won BOOLEAN,
  is_solo BOOLEAN DEFAULT false,
  incomplete BOOLEAN DEFAULT false,
  rounds INT,
  player_scores JSONB DEFAULT '[]'::jsonb,
  notes TEXT,
  rating NUMERIC(2,1),
  synced_to_bgg BOOLEAN DEFAULT false,
  meetup_id UUID,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Create user_meetups table (Per-User & Shared Board Game Calendar Schedules)
CREATE TABLE IF NOT EXISTS public.user_meetups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  owner_nickname TEXT,
  title TEXT NOT NULL,
  date DATE NOT NULL,
  end_date DATE,
  start_time TEXT,
  end_time TEXT,
  location_id TEXT,
  location_name TEXT,
  participant_ids TEXT[] DEFAULT '{}',
  guest_names TEXT[] DEFAULT '{}',
  planned_game_ids TEXT[] DEFAULT '{}',
  color TEXT NOT NULL DEFAULT 'rose' CHECK (color IN ('rose', 'indigo', 'emerald', 'amber', 'violet', 'sky')),
  category TEXT NOT NULL DEFAULT 'regular' CHECK (category IN ('regular', 'flash', 'event', 'home', 'other')),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'shared', 'public')),
  shared_with_user_ids UUID[] DEFAULT '{}',
  rsvps JSONB DEFAULT '[]'::jsonb,
  share_code TEXT UNIQUE,
  notes TEXT,
  memory_note TEXT,
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for meetups lookups & shared-member array membership
CREATE INDEX IF NOT EXISTS idx_user_meetups_user_id ON public.user_meetups (user_id);
CREATE INDEX IF NOT EXISTS idx_user_meetups_date ON public.user_meetups (date);
CREATE INDEX IF NOT EXISTS idx_user_meetups_visibility ON public.user_meetups (visibility);
CREATE INDEX IF NOT EXISTS idx_user_meetups_shared_with_gin ON public.user_meetups USING GIN (shared_with_user_ids);

-- Enable RLS for user_meetups
ALTER TABLE public.user_meetups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public meetups can be viewed by anyone" ON public.user_meetups;
DROP POLICY IF EXISTS "Meetups visible to owner, shared members, or public" ON public.user_meetups;
DROP POLICY IF EXISTS "Users can insert their own meetups" ON public.user_meetups;
DROP POLICY IF EXISTS "Users can update their own meetups" ON public.user_meetups;
DROP POLICY IF EXISTS "Users can delete their own meetups" ON public.user_meetups;

CREATE POLICY "Meetups visible to owner, shared members, or public"
  ON public.user_meetups FOR SELECT
  TO anon, authenticated
  USING (
    visibility = 'public'
    OR (select auth.uid()) = user_id
    OR (visibility = 'shared' AND (select auth.uid()) = ANY(shared_with_user_ids))
  );

CREATE POLICY "Users can insert their own meetups"
  ON public.user_meetups FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update their own meetups"
  ON public.user_meetups FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete their own meetups"
  ON public.user_meetups FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Safe cross-user RSVP RPC: allows authenticated users to update ONLY their own RSVP
-- entry on public meetups or meetups explicitly shared with them (without loosening UPDATE RLS).
CREATE OR REPLACE FUNCTION public.set_meetup_rsvp(
  p_meetup_id UUID,
  p_status TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_meetup public.user_meetups%ROWTYPE;
  v_nickname TEXT;
  v_avatar TEXT;
  v_filtered JSONB;
  v_new_rsvps JSONB;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_status IS NOT NULL AND p_status NOT IN ('going', 'maybe', 'declined') THEN
    RAISE EXCEPTION 'Invalid RSVP status';
  END IF;

  SELECT * INTO v_meetup
  FROM public.user_meetups
  WHERE id = p_meetup_id
    AND (
      visibility = 'public'
      OR user_id = v_uid
      OR (visibility = 'shared' AND v_uid = ANY(shared_with_user_ids))
    );

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Meetup not found or not accessible';
  END IF;

  SELECT COALESCE(nickname, split_part(email, '@', 1), '보드게이머'), COALESCE(avatar_url, '🎲')
  INTO v_nickname, v_avatar
  FROM public.profiles
  WHERE id = v_uid;

  SELECT COALESCE(jsonb_agg(elem), '[]'::jsonb)
  INTO v_filtered
  FROM jsonb_array_elements(COALESCE(v_meetup.rsvps, '[]'::jsonb)) AS elem
  WHERE elem->>'userId' IS DISTINCT FROM v_uid::text;

  IF p_status IS NULL THEN
    v_new_rsvps := v_filtered;
  ELSE
    v_new_rsvps := v_filtered || jsonb_build_array(
      jsonb_build_object(
        'userId', v_uid::text,
        'nickname', COALESCE(v_nickname, '보드게이머'),
        'avatar', COALESCE(v_avatar, '🎲'),
        'status', p_status,
        'updatedAt', NOW()
      )
    );
  END IF;

  UPDATE public.user_meetups
  SET rsvps = v_new_rsvps,
      updated_at = NOW()
  WHERE id = p_meetup_id;

  RETURN v_new_rsvps;
END;
$$;

REVOKE ALL ON FUNCTION public.set_meetup_rsvp(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_meetup_rsvp(UUID, TEXT) TO authenticated;

-- Public-safe directory of registered user nicknames (strictly excludes emails) for shared schedule pickers
CREATE OR REPLACE FUNCTION public.list_shareable_profiles()
RETURNS TABLE (
  id UUID,
  nickname TEXT,
  avatar_url TEXT,
  role TEXT
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT p.id, p.nickname, p.avatar_url, p.role
  FROM public.profiles p
  ORDER BY p.created_at ASC
  LIMIT 200;
$$;

REVOKE ALL ON FUNCTION public.list_shareable_profiles() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_shareable_profiles() TO anon, authenticated;

-- Enable Supabase Realtime on user_meetups (idempotent)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1 FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime'
         AND schemaname = 'public'
         AND tablename = 'user_meetups'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.user_meetups;
  END IF;
END
$$;

-- Indexes for foreign keys & user lookups
CREATE INDEX IF NOT EXISTS idx_user_plays_user_id ON public.user_plays (user_id);
CREATE INDEX IF NOT EXISTS idx_user_plays_game_id ON public.user_plays (game_id);
CREATE INDEX IF NOT EXISTS idx_user_plays_meetup_id ON public.user_plays (meetup_id);

-- Enable RLS for user_plays
ALTER TABLE public.user_plays ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their own plays" ON public.user_plays;
DROP POLICY IF EXISTS "Public plays can be viewed by anyone" ON public.user_plays;
DROP POLICY IF EXISTS "Users can insert their own plays" ON public.user_plays;
DROP POLICY IF EXISTS "Users can update their own plays" ON public.user_plays;
DROP POLICY IF EXISTS "Users can delete their own plays" ON public.user_plays;

CREATE POLICY "Public plays can be viewed by anyone"
  ON public.user_plays FOR SELECT
  TO anon, authenticated
  USING (is_public = true OR (select auth.uid()) = user_id);

CREATE POLICY "Users can insert their own plays"
  ON public.user_plays FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update their own plays"
  ON public.user_plays FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete their own plays"
  ON public.user_plays FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Explicit Data API grants (RLS still enforces row-level access)
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT ON public.user_games TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_games TO authenticated;
GRANT SELECT ON public.user_plays TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_plays TO authenticated;
GRANT SELECT ON public.user_meetups TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_meetups TO authenticated;
