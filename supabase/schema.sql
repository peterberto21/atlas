-- Optional Supabase PostgreSQL Schema for ATLAS — The Geography Challenge
-- Execute inside the Supabase SQL Editor if migrating from local SQLite to Supabase.

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  country_code TEXT,
  avatar_json JSONB NOT NULL DEFAULT '{"skin":"#f3c69f","hat":"explorer","outfit":"#2c7fb0","bg":"#172640","eyes":"classic"}',
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  streak_current INTEGER NOT NULL DEFAULT 0,
  streak_best INTEGER NOT NULL DEFAULT 0,
  last_daily_date TEXT,
  active_title TEXT,
  settings_json JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.game_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('borderlink', 'detective', 'lab')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard', 'expert', 'impossible')),
  puzzle_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  max_score INTEGER NOT NULL,
  accuracy REAL NOT NULL,
  time_ms INTEGER NOT NULL,
  hints_used INTEGER NOT NULL DEFAULT 0,
  won BOOLEAN NOT NULL,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  meta_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.daily_progress (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date_key TEXT NOT NULL,
  stage_borderlink_json JSONB,
  stage_detective_json JSONB,
  stage_lab_json JSONB,
  total_score INTEGER NOT NULL DEFAULT 0,
  total_time_ms INTEGER NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, date_key)
);

CREATE TABLE IF NOT EXISTS public.guessed_countries (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  iso3 CHAR(3) NOT NULL,
  first_guessed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, iso3)
);

CREATE TABLE IF NOT EXISTS public.campaign_progress (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id TEXT NOT NULL,
  level_id TEXT NOT NULL,
  best_score INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, chapter_id, level_id)
);

CREATE TABLE IF NOT EXISTS public.user_achievements (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, achievement_id)
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guessed_countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles readable" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Public leaderboard runs readable" ON public.game_runs FOR SELECT USING (true);
CREATE POLICY "Users insert own runs" ON public.game_runs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Public daily scores readable" ON public.daily_progress FOR SELECT USING (true);
CREATE POLICY "Users manage own daily" ON public.daily_progress FOR ALL USING (auth.uid() = user_id);
