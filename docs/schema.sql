-- Schéma PostgreSQL / Supabase prêt pour faire évoluer le prototype OndeRadio
-- (Le prototype utilise data/db.json par défaut pour démarrer sans configuration externe)

CREATE TABLE radio_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  station_name TEXT NOT NULL DEFAULT 'OndeRadio',
  tagline TEXT NOT NULL DEFAULT '',
  contact_email TEXT NOT NULL DEFAULT '',
  demo_mode BOOLEAN NOT NULL DEFAULT TRUE,
  stream_url TEXT NOT NULL DEFAULT '',
  azuracast_api_url TEXT NOT NULL DEFAULT '',
  azuracast_public_url TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE live_state (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  mode TEXT NOT NULL CHECK (mode IN ('auto', 'audio', 'video')) DEFAULT 'auto',
  show_title TEXT NOT NULL DEFAULT '',
  host_name TEXT NOT NULL DEFAULT '',
  subtitle TEXT NOT NULL DEFAULT '',
  youtube_url TEXT NOT NULL DEFAULT '',
  youtube_video_id TEXT,
  show_youtube_chat BOOLEAN NOT NULL DEFAULT FALSE,
  announcement_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  announcement_text TEXT NOT NULL DEFAULT '',
  started_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE schedule_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  host TEXT NOT NULL,
  day SMALLINT NOT NULL CHECK (day BETWEEN 0 AND 6),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  accent_color TEXT NOT NULL DEFAULT '#F59E0B',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE replays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  host TEXT NOT NULL,
  youtube_url TEXT NOT NULL,
  youtube_video_id TEXT NOT NULL,
  duration TEXT NOT NULL DEFAULT '45 min',
  published_label TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Live Vidéo',
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  show_name TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  avatar_color TEXT NOT NULL DEFAULT '#F59E0B',
  initials TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
