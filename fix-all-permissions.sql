-- Fix All Voice Studio Table Permissions
-- Run this in Supabase SQL Editor

-- Grant service role bypass for all voice tables
ALTER TABLE voice_productions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_productions;
CREATE POLICY "Service role can manage all voice data" ON voice_productions
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_episodes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_episodes;
CREATE POLICY "Service role can manage all voice data" ON voice_episodes
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_scenes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_scenes;
CREATE POLICY "Service role can manage all voice data" ON voice_scenes
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_characters ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_characters;
CREATE POLICY "Service role can manage all voice data" ON voice_characters
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_video_clips ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_video_clips;
CREATE POLICY "Service role can manage all voice data" ON voice_video_clips
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_dialogue_lines ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_dialogue_lines;
CREATE POLICY "Service role can manage all voice data" ON voice_dialogue_lines
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_character_assignments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_character_assignments;
CREATE POLICY "Service role can manage all voice data" ON voice_character_assignments
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_recording_takes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_recording_takes;
CREATE POLICY "Service role can manage all voice data" ON voice_recording_takes
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_recording_assets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_recording_assets;
CREATE POLICY "Service role can manage all voice data" ON voice_recording_assets
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_submissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_submissions;
CREATE POLICY "Service role can manage all voice data" ON voice_submissions
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_review_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_review_requests;
CREATE POLICY "Service role can manage all voice data" ON voice_review_requests
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_mixing_presets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_mixing_presets;
CREATE POLICY "Service role can manage all voice data" ON voice_mixing_presets
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_character_audio_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_character_audio_profiles;
CREATE POLICY "Service role can manage all voice data" ON voice_character_audio_profiles
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_scene_audio_overrides ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_scene_audio_overrides;
CREATE POLICY "Service role can manage all voice data" ON voice_scene_audio_overrides
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_dialogue_audio_overrides ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_dialogue_audio_overrides;
CREATE POLICY "Service role can manage all voice data" ON voice_dialogue_audio_overrides
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_processing_jobs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_processing_jobs;
CREATE POLICY "Service role can manage all voice data" ON voice_processing_jobs
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

ALTER TABLE voice_processing_versions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage all voice data" ON voice_processing_versions;
CREATE POLICY "Service role can manage all voice data" ON voice_processing_versions
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Grant explicit permissions to service role
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT USAGE ON SCHEMA public TO service_role;
