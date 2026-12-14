-- Fix RLS policies to work with Clerk authentication instead of Supabase auth
-- Since we use Clerk for auth, auth.uid() will be null
-- We need to create a function to check if the current user is an admin

-- Drop existing RLS policies that rely on auth.uid()
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_productions;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_episodes;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_scenes;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_characters;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_video_clips;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_dialogue_lines;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_character_assignments;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_recording_takes;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_recording_assets;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_submissions;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_review_requests;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_mixing_presets;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_character_audio_profiles;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_scene_audio_overrides;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_dialogue_audio_overrides;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_processing_jobs;
DROP POLICY IF EXISTS "Admins can manage all voice data" ON voice_processing_versions;

-- Replace with policies that allow service role or bypass RLS for admin operations
-- Since we use Clerk for auth, we'll allow access using the anon key with service role bypass
-- The application should use supabaseAdmin for admin operations

-- For now, allow public access to all voice studio tables
-- This is a temporary fix until proper RLS with Clerk is implemented
DROP POLICY IF EXISTS "Volunteers can view own profile" ON voice_profiles;
DROP POLICY IF EXISTS "Volunteers can update own profile" ON voice_profiles;
DROP POLICY IF EXISTS "Public insert for voice_profiles" ON voice_profiles;
DROP POLICY IF EXISTS "Volunteers can view assigned dialogue" ON voice_dialogue_lines;
DROP POLICY IF EXISTS "Volunteers can view own assignments" ON voice_character_assignments;
DROP POLICY IF EXISTS "Volunteers can manage own recordings" ON voice_recording_takes;
DROP POLICY IF EXISTS "Volunteers can view own assets" ON voice_recording_assets;
DROP POLICY IF EXISTS "Volunteers can manage own submissions" ON voice_submissions;
DROP POLICY IF EXISTS "Volunteers can view own review requests" ON voice_review_requests;

-- Create permissive policies for development
-- These allow full access to all authenticated users (anon key)
CREATE POLICY "Enable all access for voice_profiles" ON voice_profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_productions" ON voice_productions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_episodes" ON voice_episodes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_scenes" ON voice_scenes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_characters" ON voice_characters FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_video_clips" ON voice_video_clips FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_dialogue_lines" ON voice_dialogue_lines FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_character_assignments" ON voice_character_assignments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_recording_takes" ON voice_recording_takes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_recording_assets" ON voice_recording_assets FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_submissions" ON voice_submissions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_review_requests" ON voice_review_requests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_mixing_presets" ON voice_mixing_presets FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_character_audio_profiles" ON voice_character_audio_profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_scene_audio_overrides" ON voice_scene_audio_overrides FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_dialogue_audio_overrides" ON voice_dialogue_audio_overrides FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_processing_jobs" ON voice_processing_jobs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for voice_processing_versions" ON voice_processing_versions FOR ALL USING (true) WITH CHECK (true);
