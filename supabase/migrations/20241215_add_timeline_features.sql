-- Loop Categories - Organize loops by type (must be created before loop_library)
CREATE TABLE IF NOT EXISTS voice_loop_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(7) DEFAULT '#8b5cf6',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default loop categories
INSERT INTO voice_loop_categories (name, description, icon, color, sort_order) VALUES
('Drums', 'Drum loops and percussion patterns', 'drum', '#ef4444', 0),
('Bass', 'Bass guitar and synth bass loops', 'music', '#f97316', 1),
('Keys', 'Piano, organ, and synth keyboard loops', 'keyboard', '#eab308', 2),
('Strings', 'String section and orchestral loops', 'violin', '#22c55e', 3),
('Guitar', 'Electric and acoustic guitar loops', 'guitar', '#06b6d4', 4),
('Ambient', 'Atmospheric pads and textures', 'cloud', '#8b5cf6', 5),
('SFX', 'Sound effects and foley', 'sparkles', '#ec4899', 6),
('Vocals', 'Vocal chops and ad-libs', 'mic', '#6366f1', 7)
ON CONFLICT (name) DO NOTHING;

-- Loop Library - Reusable audio loops (must be created before timeline_clips)
CREATE TABLE IF NOT EXISTS voice_loop_library (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES voice_loop_categories(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  file_url VARCHAR(1024) NOT NULL,
  file_size_bytes BIGINT,
  duration_seconds DECIMAL(10, 2) NOT NULL,
  bpm INTEGER,
  key_signature VARCHAR(10),
  tags TEXT[], -- Array of tags for search
  is_public BOOLEAN DEFAULT FALSE,
  created_by_admin_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Timeline Projects - One per episode or scene
CREATE TABLE IF NOT EXISTS voice_timeline_projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  episode_id UUID REFERENCES voice_episodes(id) ON DELETE CASCADE,
  scene_id UUID REFERENCES voice_scenes(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  bpm INTEGER DEFAULT 120,
  time_signature VARCHAR(10) DEFAULT '4/4',
  duration_seconds DECIMAL(10, 2),
  created_by_admin_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Timeline Tracks - Individual audio tracks in a project
CREATE TABLE IF NOT EXISTS voice_timeline_tracks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES voice_timeline_projects(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  track_type VARCHAR(50) NOT NULL, -- 'dialogue', 'music', 'sfx', 'ambient', 'voiceover'
  track_index INTEGER NOT NULL,
  color VARCHAR(7) DEFAULT '#3b82f6',
  volume DECIMAL(5, 2) DEFAULT 1.0,
  pan DECIMAL(3, 2) DEFAULT 0.0, -- -1.0 (left) to 1.0 (right)
  is_muted BOOLEAN DEFAULT FALSE,
  is_solo BOOLEAN DEFAULT FALSE,
  is_locked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(project_id, track_index)
);

-- Timeline Clips - Audio clips on tracks
CREATE TABLE IF NOT EXISTS voice_timeline_clips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  track_id UUID NOT NULL REFERENCES voice_timeline_tracks(id) ON DELETE CASCADE,
  loop_id UUID REFERENCES voice_loop_library(id) ON DELETE SET NULL,
  recording_take_id UUID REFERENCES voice_recording_takes(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  start_time DECIMAL(10, 2) NOT NULL, -- Position on timeline (seconds)
  duration DECIMAL(10, 2) NOT NULL, -- Clip duration (seconds)
  start_offset DECIMAL(10, 2) DEFAULT 0, -- Offset within source audio (seconds)
  speed DECIMAL(5, 3) DEFAULT 1.0, -- Playback speed
  pitch_shift DECIMAL(5, 2) DEFAULT 0, -- Semitones
  volume DECIMAL(5, 2) DEFAULT 1.0,
  fade_in DECIMAL(5, 2) DEFAULT 0, -- Fade in duration (seconds)
  fade_out DECIMAL(5, 2) DEFAULT 0, -- Fade out duration (seconds)
  color VARCHAR(7),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Track Effects - Effects applied to timeline tracks
CREATE TABLE IF NOT EXISTS voice_timeline_track_effects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  track_id UUID NOT NULL REFERENCES voice_timeline_tracks(id) ON DELETE CASCADE,
  effect_type VARCHAR(50) NOT NULL, -- 'reverb', 'delay', 'eq', 'compression', etc.
  parameters JSONB NOT NULL, -- Effect-specific parameters
  is_enabled BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(track_id, effect_type)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_voice_timeline_projects_episode ON voice_timeline_projects(episode_id);
CREATE INDEX IF NOT EXISTS idx_voice_timeline_projects_scene ON voice_timeline_projects(scene_id);
CREATE INDEX IF NOT EXISTS idx_voice_timeline_tracks_project ON voice_timeline_tracks(project_id);
CREATE INDEX IF NOT EXISTS idx_voice_timeline_clips_track ON voice_timeline_clips(track_id);
CREATE INDEX IF NOT EXISTS idx_voice_timeline_clips_loop ON voice_timeline_clips(loop_id);
CREATE INDEX IF NOT EXISTS idx_voice_loop_library_category ON voice_loop_library(category_id);
CREATE INDEX IF NOT EXISTS idx_voice_loop_library_tags ON voice_loop_library USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_voice_timeline_track_effects_track ON voice_timeline_track_effects(track_id);
