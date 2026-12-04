-- ================================================================
-- BG Stats KR: Per-User & Shared Calendar (user_meetups) Migration
-- Run this script once in Supabase Dashboard -> SQL Editor
-- ================================================================

-- 1. Optional meetup link on user_plays
ALTER TABLE public.user_plays
  ADD COLUMN IF NOT EXISTS meetup_id UUID;

CREATE INDEX IF NOT EXISTS idx_user_plays_meetup_id
  ON public.user_plays (meetup_id);

-- 2. Create user_meetups table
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

-- 3. Indexes
CREATE INDEX IF NOT EXISTS idx_user_meetups_user_id ON public.user_meetups (user_id);
CREATE INDEX IF NOT EXISTS idx_user_meetups_date ON public.user_meetups (date);
CREATE INDEX IF NOT EXISTS idx_user_meetups_visibility ON public.user_meetups (visibility);
CREATE INDEX IF NOT EXISTS idx_user_meetups_shared_with_gin ON public.user_meetups USING GIN (shared_with_user_ids);

-- 4. Row Level Security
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

-- 5. Explicit Data API grants
GRANT SELECT ON public.user_meetups TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_meetups TO authenticated;

-- 6. Safe cross-user RSVP RPC (updates only caller's own RSVP entry)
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

-- 7. Public-safe registered users directory (excludes emails)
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

-- 8. Enable Supabase Realtime on user_meetups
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
