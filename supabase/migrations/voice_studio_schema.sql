-- Voice Studio Database Schema
-- FEMI ADELEKE PRODUCTION — VOICE STUDIO
-- Every Voice Tells a Story.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Admins
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  clerk_user_id VARCHAR(255) UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert initial admin
INSERT INTO admins (email, is_active)
VALUES ('femiadeleke2020@gmail.com', TRUE)
ON CONFLICT (email) DO NOTHING;

-- Voice Profiles (Volunteer profiles)
CREATE TABLE IF NOT EXISTS voice_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_user_id VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  whatsapp_number VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Productions
CREATE TABLE IF NOT EXISTS voice_productions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  artwork_url VARCHAR(1024),
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Episodes
CREATE TABLE IF NOT EXISTS voice_episodes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  production_id UUID NOT NULL REFERENCES voice_productions(id) ON DELETE CASCADE,
  episode_number INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(production_id, episode_number)
);

-- Scenes
CREATE TABLE IF NOT EXISTS voice_scenes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  episode_id UUID NOT NULL REFERENCES voice_episodes(id) ON DELETE CASCADE,
  scene_number INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(episode_id, scene_number)
);

-- Characters
CREATE TABLE IF NOT EXISTS voice_characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  production_id UUID NOT NULL REFERENCES voice_productions(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  reference_image_url VARCHAR(1024),
  voice_description TEXT,
  age_range VARCHAR(100),
  vocal_personality TEXT,
  speaking_style TEXT,
  acting_instructions TEXT,
  default_mixing_profile_id UUID REFERENCES voice_mixing_presets(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Video Clips
CREATE TABLE IF NOT EXISTS voice_video_clips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scene_id UUID NOT NULL REFERENCES voice_scenes(id) ON DELETE CASCADE,
  clip_number INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  video_url VARCHAR(1024) NOT NULL,
  duration_seconds DECIMAL(10, 2) NOT NULL,
  file_size_bytes BIGINT,
  mime_type VARCHAR(100),
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(scene_id, clip_number)
);

-- Dialogue Lines
CREATE TABLE IF NOT EXISTS voice_dialogue_lines (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  production_id UUID NOT NULL REFERENCES voice_productions(id) ON DELETE CASCADE,
  episode_id UUID NOT NULL REFERENCES voice_episodes(id) ON DELETE CASCADE,
  scene_id UUID NOT NULL REFERENCES voice_scenes(id) ON DELETE CASCADE,
  video_clip_id UUID NOT NULL REFERENCES voice_video_clips(id) ON DELETE CASCADE,
  character_id UUID NOT NULL REFERENCES voice_characters(id) ON DELETE CASCADE,
  yoruba_dialogue TEXT NOT NULL,
  english_interpretation TEXT,
  acting_instructions TEXT,
  emotion VARCHAR(100),
  start_timestamp DECIMAL(10, 2) NOT NULL,
  end_timestamp DECIMAL(10, 2) NOT NULL,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT valid_timestamps CHECK (end_timestamp > start_timestamp)
);

-- Character Assignments
CREATE TABLE IF NOT EXISTS voice_character_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  character_id UUID NOT NULL REFERENCES voice_characters(id) ON DELETE CASCADE,
  volunteer_id UUID NOT NULL REFERENCES voice_profiles(id) ON DELETE CASCADE,
  assigned_by_admin_id VARCHAR(255),
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE(character_id, volunteer_id)
);

-- Recording Takes
CREATE TABLE IF NOT EXISTS voice_recording_takes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dialogue_line_id UUID NOT NULL REFERENCES voice_dialogue_lines(id) ON DELETE CASCADE,
  volunteer_id UUID NOT NULL REFERENCES voice_profiles(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL DEFAULT 1,
  status VARCHAR(50) DEFAULT 'draft',
  video_playback_start_offset DECIMAL(10, 2),
  recording_start_offset DECIMAL(10, 2),
  recording_end_offset DECIMAL(10, 2),
  original_file_path VARCHAR(1024),
  extracted_file_path VARCHAR(1024),
  pre_roll_seconds DECIMAL(5, 2) DEFAULT 0.5,
  post_roll_seconds DECIMAL(5, 2) DEFAULT 0.5,
  submitted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recording Assets
CREATE TABLE IF NOT EXISTS voice_recording_assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recording_take_id UUID NOT NULL REFERENCES voice_recording_takes(id) ON DELETE CASCADE,
  asset_type VARCHAR(50) NOT NULL,
  file_path VARCHAR(1024) NOT NULL,
  file_size_bytes BIGINT,
  preset_id UUID REFERENCES voice_mixing_presets(id) ON DELETE SET NULL,
  preset_version INTEGER,
  dsp_config JSONB,
  processed_by_admin_id VARCHAR(255),
  processing_job_id UUID REFERENCES voice_processing_jobs(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Submissions
CREATE TABLE IF NOT EXISTS voice_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  volunteer_id UUID NOT NULL REFERENCES voice_profiles(id) ON DELETE CASCADE,
  character_id UUID NOT NULL REFERENCES voice_characters(id) ON DELETE CASCADE,
  episode_id UUID NOT NULL REFERENCES voice_episodes(id) ON DELETE CASCADE,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status VARCHAR(50) DEFAULT 'submitted',
  total_lines INTEGER DEFAULT 0,
  completed_lines INTEGER DEFAULT 0,
  admin_review_comments TEXT
);

-- Review Requests
CREATE TABLE IF NOT EXISTS voice_review_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recording_take_id UUID NOT NULL REFERENCES voice_recording_takes(id) ON DELETE CASCADE,
  requested_by_admin_id VARCHAR(255) NOT NULL,
  comments TEXT NOT NULL,
  requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_resolved BOOLEAN DEFAULT FALSE
);

-- Mixing Presets
CREATE TABLE IF NOT EXISTS voice_mixing_presets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  version INTEGER DEFAULT 1,
  dsp_config JSONB NOT NULL,
  is_global BOOLEAN DEFAULT FALSE,
  created_by_admin_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Character Audio Profiles
CREATE TABLE IF NOT EXISTS voice_character_audio_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  character_id UUID NOT NULL REFERENCES voice_characters(id) ON DELETE CASCADE,
  preset_id UUID NOT NULL REFERENCES voice_mixing_presets(id) ON DELETE CASCADE,
  description TEXT,
  created_by_admin_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(character_id)
);

-- Scene Audio Overrides
CREATE TABLE IF NOT EXISTS voice_scene_audio_overrides (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scene_id UUID NOT NULL REFERENCES voice_scenes(id) ON DELETE CASCADE,
  character_id UUID NOT NULL REFERENCES voice_characters(id) ON DELETE CASCADE,
  preset_id UUID NOT NULL REFERENCES voice_mixing_presets(id) ON DELETE CASCADE,
  created_by_admin_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(scene_id, character_id)
);

-- Dialogue Audio Overrides
CREATE TABLE IF NOT EXISTS voice_dialogue_audio_overrides (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dialogue_line_id UUID NOT NULL REFERENCES voice_dialogue_lines(id) ON DELETE CASCADE,
  preset_id UUID NOT NULL REFERENCES voice_mixing_presets(id) ON DELETE CASCADE,
  created_by_admin_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(dialogue_line_id)
);

-- Processing Jobs
CREATE TABLE IF NOT EXISTS voice_processing_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recording_take_id UUID NOT NULL REFERENCES voice_recording_takes(id) ON DELETE CASCADE,
  job_type VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'queued',
  input_file_path VARCHAR(1024),
  output_file_path VARCHAR(1024),
  dsp_config JSONB,
  error_message TEXT,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Processing Versions
CREATE TABLE IF NOT EXISTS voice_processing_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recording_take_id UUID NOT NULL REFERENCES voice_recording_takes(id) ON DELETE CASCADE,
  processing_job_id UUID NOT NULL REFERENCES voice_processing_jobs(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  preset_id UUID REFERENCES voice_mixing_presets(id) ON DELETE SET NULL,
  dsp_config JSONB NOT NULL,
  output_asset_id UUID REFERENCES voice_recording_assets(id) ON DELETE SET NULL,
  created_by_admin_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_voice_profiles_clerk_user_id ON voice_profiles(clerk_user_id);
CREATE INDEX IF NOT EXISTS idx_voice_productions_is_published ON voice_productions(is_published);
CREATE INDEX IF NOT EXISTS idx_voice_episodes_production_id ON voice_episodes(production_id);
CREATE INDEX IF NOT EXISTS idx_voice_scenes_episode_id ON voice_scenes(episode_id);
CREATE INDEX IF NOT EXISTS idx_voice_characters_production_id ON voice_characters(production_id);
CREATE INDEX IF NOT EXISTS idx_voice_video_clips_scene_id ON voice_video_clips(scene_id);
CREATE INDEX IF NOT EXISTS idx_voice_dialogue_lines_character_id ON voice_dialogue_lines(character_id);
CREATE INDEX IF NOT EXISTS idx_voice_dialogue_lines_video_clip_id ON voice_dialogue_lines(video_clip_id);
CREATE INDEX IF NOT EXISTS idx_voice_dialogue_lines_is_published ON voice_dialogue_lines(is_published);
CREATE INDEX IF NOT EXISTS idx_voice_character_assignments_character_id ON voice_character_assignments(character_id);
CREATE INDEX IF NOT EXISTS idx_voice_character_assignments_volunteer_id ON voice_character_assignments(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_voice_recording_takes_dialogue_line_id ON voice_recording_takes(dialogue_line_id);
CREATE INDEX IF NOT EXISTS idx_voice_recording_takes_volunteer_id ON voice_recording_takes(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_voice_recording_takes_status ON voice_recording_takes(status);
CREATE INDEX IF NOT EXISTS idx_voice_submissions_volunteer_id ON voice_submissions(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_voice_submissions_character_id ON voice_submissions(character_id);
CREATE INDEX IF NOT EXISTS idx_voice_processing_jobs_status ON voice_processing_jobs(status);
CREATE INDEX IF NOT EXISTS idx_voice_processing_jobs_recording_take_id ON voice_processing_jobs(recording_take_id);

-- RLS
ALTER TABLE voice_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_productions ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_scenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_video_clips ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_dialogue_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_character_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_recording_takes ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_recording_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_review_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_mixing_presets ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_character_audio_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_scene_audio_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_dialogue_audio_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_processing_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_processing_versions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Volunteers can view own profile" ON voice_profiles
  FOR SELECT USING (clerk_user_id = auth.uid());

CREATE POLICY "Volunteers can update own profile" ON voice_profiles
  FOR UPDATE USING (clerk_user_id = auth.uid());

CREATE POLICY "Public insert for voice_profiles" ON voice_profiles
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all voice data" ON voice_productions
  FOR ALL USING (true);

CREATE POLICY "Admins can manage all voice data" ON voice_episodes
  FOR ALL USING (true);

CREATE POLICY "Admins can manage all voice data" ON voice_scenes
  FOR ALL USING (true);

CREATE POLICY "Admins can manage all voice data" ON voice_characters
  FOR ALL USING (true);

CREATE POLICY "Admins can manage all voice data" ON voice_video_clips
  FOR ALL USING (true);

CREATE POLICY "Admins can manage all voice data" ON voice_dialogue_lines
  FOR ALL USING (true);

CREATE POLICY "Volunteers can view assigned dialogue" ON voice_dialogue_lines
  FOR SELECT USING (
    is_published = true
    AND EXISTS (
      SELECT 1 FROM voice_character_assignments vca
      JOIN voice_profiles vp ON vca.volunteer_id = vp.id
      WHERE vca.character_id = voice_dialogue_lines.character_id
      AND vp.clerk_user_id = auth.uid()
      AND vca.is_active = true
    )
  );

CREATE POLICY "Admins can manage all voice data" ON voice_character_assignments
  FOR ALL USING (true);

CREATE POLICY "Volunteers can view own assignments" ON voice_character_assignments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM voice_profiles
      WHERE clerk_user_id = auth.uid()
      AND id = voice_character_assignments.volunteer_id
    )
  );

CREATE POLICY "Volunteers can manage own recordings" ON voice_recording_takes
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM voice_profiles
      WHERE clerk_user_id = auth.uid()
      AND id = voice_recording_takes.volunteer_id
    )
  );

CREATE POLICY "Admins can manage all voice data" ON voice_recording_takes
  FOR ALL USING (true);

CREATE POLICY "Volunteers can view own assets" ON voice_recording_assets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM voice_recording_takes
      WHERE id = voice_recording_assets.recording_take_id
      AND EXISTS (
        SELECT 1 FROM voice_profiles
        WHERE clerk_user_id = auth.uid()
        AND id = voice_recording_takes.volunteer_id
      )
    )
  );

CREATE POLICY "Admins can manage all voice data" ON voice_recording_assets
  FOR ALL USING (true);

CREATE POLICY "Volunteers can manage own submissions" ON voice_submissions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM voice_profiles
      WHERE clerk_user_id = auth.uid()
      AND id = voice_submissions.volunteer_id
    )
  );

CREATE POLICY "Admins can manage all voice data" ON voice_submissions
  FOR ALL USING (true);

CREATE POLICY "Volunteers can view own review requests" ON voice_review_requests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM voice_recording_takes
      WHERE id = voice_review_requests.recording_take_id
      AND EXISTS (
        SELECT 1 FROM voice_profiles
        WHERE clerk_user_id = auth.uid()
        AND id = voice_recording_takes.volunteer_id
      )
    )
  );

CREATE POLICY "Admins can manage all voice data" ON voice_review_requests
  FOR ALL USING (true);

CREATE POLICY "Admins can manage all voice data" ON voice_mixing_presets
  FOR ALL USING (true);

CREATE POLICY "Admins can manage all voice data" ON voice_character_audio_profiles
  FOR ALL USING (true);

CREATE POLICY "Admins can manage all voice data" ON voice_scene_audio_overrides
  FOR ALL USING (true);

CREATE POLICY "Admins can manage all voice data" ON voice_dialogue_audio_overrides
  FOR ALL USING (true);

CREATE POLICY "Admins can manage all voice data" ON voice_processing_jobs
  FOR ALL USING (true);

CREATE POLICY "Admins can manage all voice data" ON voice_processing_versions
  FOR ALL USING (true);
