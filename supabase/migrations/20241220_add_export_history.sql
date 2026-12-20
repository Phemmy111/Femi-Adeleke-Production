-- Export History Table
CREATE TABLE IF NOT EXISTS export_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  export_type TEXT NOT NULL CHECK (export_type IN ('individual', 'character', 'episode')),
  audio_format TEXT NOT NULL CHECK (audio_format IN ('mp3', 'wav', 'flac')),
  mp3_bitrate INTEGER,
  sample_rate INTEGER,
  channels TEXT NOT NULL CHECK (channels IN ('mono', 'stereo')),
  normalize_audio BOOLEAN DEFAULT false,
  target_lufs TEXT,
  episode_id UUID REFERENCES voice_episodes(id) ON DELETE SET NULL,
  character_id UUID REFERENCES voice_characters(id) ON DELETE SET NULL,
  platform TEXT CHECK (platform IN ('none', 'youtube', 'soundcloud', 'drive', 'dropbox')),
  platform_title TEXT,
  platform_description TEXT,
  platform_tags TEXT[],
  file_count INTEGER DEFAULT 0,
  total_size_mb DECIMAL,
  status TEXT DEFAULT 'completed' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_export_history_created_at ON export_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_export_history_episode_id ON export_history(episode_id);
CREATE INDEX IF NOT EXISTS idx_export_history_character_id ON export_history(character_id);
CREATE INDEX IF NOT EXISTS idx_export_history_platform ON export_history(platform);

-- Enable RLS
ALTER TABLE export_history ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view export history" ON export_history
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert export history" ON export_history
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update export history" ON export_history
  FOR UPDATE
  USING (auth.uid() IS NOT NULL);
