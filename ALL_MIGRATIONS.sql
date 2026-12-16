-- ========================================
-- ALL MIGRATIONS FOR FEMI ADELEKE PRODUCTION
-- Run this entire file in Supabase SQL Editor
-- ========================================

-- Voice Profiles - Add registered_by field and make clerk_user_id nullable
-- This allows registered users to register other people (family/friends)
ALTER TABLE voice_profiles ALTER COLUMN clerk_user_id DROP NOT NULL;
ALTER TABLE voice_profiles ADD COLUMN IF NOT EXISTS registered_by VARCHAR(255);
ALTER TABLE voice_profiles ADD CONSTRAINT registered_by_check CHECK (
  (clerk_user_id IS NOT NULL AND registered_by IS NULL) OR
  (clerk_user_id IS NULL AND registered_by IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS idx_voice_profiles_registered_by ON voice_profiles(registered_by);

-- 1. Media Sliders Schema
CREATE TABLE IF NOT EXISTS media_sliders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  target_page VARCHAR(255) NOT NULL,
  transition_type VARCHAR(50) DEFAULT 'fade',
  slide_duration INTEGER DEFAULT 5000,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_slider_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slider_id UUID NOT NULL REFERENCES media_sliders(id) ON DELETE CASCADE,
  media_type VARCHAR(50) NOT NULL,
  file_path VARCHAR(1024) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  order_index INTEGER NOT NULL,
  alt_text TEXT,
  display_settings JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_sliders_target ON media_sliders(target_page);
CREATE INDEX IF NOT EXISTS idx_media_sliders_active ON media_sliders(is_active);
CREATE INDEX IF NOT EXISTS idx_media_slider_items_slider ON media_slider_items(slider_id);
CREATE INDEX IF NOT EXISTS idx_media_slider_items_order ON media_slider_items(slider_id, order_index);

-- 2. Homepage Media Library
CREATE TABLE IF NOT EXISTS homepage_media_library (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  file_name VARCHAR(255) NOT NULL,
  media_type VARCHAR(50) NOT NULL,
  file_path VARCHAR(1024) NOT NULL,
  file_size BIGINT,
  thumbnail_path VARCHAR(1024),
  alt_text TEXT,
  description TEXT,
  uploaded_by_admin_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS homepage_sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  section_key VARCHAR(100) UNIQUE NOT NULL,
  section_name VARCHAR(255) NOT NULL,
  media_type VARCHAR(50) NOT NULL DEFAULT 'image',
  media_library_id UUID REFERENCES homepage_media_library(id) ON DELETE SET NULL,
  display_settings JSONB,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO homepage_sections (section_key, section_name, media_type, display_settings, is_published) VALUES
('hero', 'Hero Section', 'image', '{"objectPosition": "center center"}'::jsonb, TRUE),
('featured_production', 'Featured Production', 'image', '{"objectPosition": "center center"}'::jsonb, TRUE),
('about', 'About the Production', 'image', '{"objectPosition": "center center"}'::jsonb, TRUE),
('voice_studio', 'Voice Studio', 'image', '{"objectPosition": "center center"}'::jsonb, TRUE),
('join_production', 'Join the Production', 'image', '{"objectPosition": "center center"}'::jsonb, TRUE)
ON CONFLICT (section_key) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_homepage_media_library_type ON homepage_media_library(media_type);
CREATE INDEX IF NOT EXISTS idx_homepage_media_library_uploaded ON homepage_media_library(uploaded_by_admin_id);
CREATE INDEX IF NOT EXISTS idx_homepage_sections_published ON homepage_sections(is_published);
CREATE INDEX IF NOT EXISTS idx_homepage_sections_media ON homepage_sections(media_library_id);

-- 3. Homepage Media Storage Bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('homepage-media', 'homepage-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Users can upload homepage media" ON storage.objects;
CREATE POLICY "Users can upload homepage media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'homepage-media');

DROP POLICY IF EXISTS "Users can read homepage media" ON storage.objects;
CREATE POLICY "Users can read homepage media"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'homepage-media');

DROP POLICY IF EXISTS "Public can read homepage media" ON storage.objects;
CREATE POLICY "Public can read homepage media"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'homepage-media');

DROP POLICY IF EXISTS "Users can update homepage media" ON storage.objects;
CREATE POLICY "Users can update homepage media"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'homepage-media');

DROP POLICY IF EXISTS "Users can delete homepage media" ON storage.objects;
CREATE POLICY "Users can delete homepage media"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'homepage-media');

-- 4. RLS Policies for Media Sliders
-- TEMPORARILY DISABLE RLS FOR DEVELOPMENT
ALTER TABLE media_sliders DISABLE ROW LEVEL SECURITY;
ALTER TABLE media_slider_items DISABLE ROW LEVEL SECURITY;

-- To re-enable later with proper policies:
-- ALTER TABLE media_sliders ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE media_slider_items ENABLE ROW LEVEL SECURITY;

-- 5. Featured Productions
CREATE TABLE IF NOT EXISTS featured_productions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255),
  description TEXT,
  youtube_video_id VARCHAR(100),
  episode_number INTEGER,
  cta_text VARCHAR(100) DEFAULT 'Watch Now',
  cta_link VARCHAR(500),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_featured_productions_active ON featured_productions(is_active);

-- Grant permissions
GRANT ALL ON public.featured_productions TO service_role;
GRANT SELECT ON public.featured_productions TO anon;
GRANT SELECT ON public.featured_productions TO authenticated;

-- Enable RLS
ALTER TABLE featured_productions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Public can view active featured productions" ON featured_productions
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Grant permissions for voice_productions
GRANT SELECT ON public.voice_productions TO anon;
GRANT SELECT ON public.voice_productions TO authenticated;

-- RLS Policy for voice_productions
CREATE POLICY "Public can view published productions" ON voice_productions
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

-- 6. Add caption field to media_slider_items
ALTER TABLE media_slider_items ADD COLUMN IF NOT EXISTS caption TEXT;

-- ==========================================
-- MIGRATION: Add video_url to scenes table
-- Date: 2025-01-XX
-- Purpose: Move video links from clips to scenes
-- ==========================================

-- Add video_url column to voice_scenes
ALTER TABLE voice_scenes ADD COLUMN IF NOT EXISTS video_url VARCHAR(1024);

-- Make video_clip_id optional in voice_dialogue_lines (for backward compatibility)
ALTER TABLE voice_dialogue_lines ALTER COLUMN video_clip_id DROP NOT NULL;

-- Create index on video_url for performance
CREATE INDEX IF NOT EXISTS idx_voice_scenes_video_url ON voice_scenes(video_url);

-- ==========================================
-- MIGRATION: Migrate existing video URLs from clips to scenes
-- ==========================================

-- Update scenes with video URLs from their first clip
UPDATE voice_scenes
SET video_url = (
  SELECT video_url
  FROM voice_video_clips
  WHERE voice_video_clips.scene_id = voice_scenes.id
  ORDER BY clip_number
  LIMIT 1
)
WHERE EXISTS (
  SELECT 1
  FROM voice_video_clips
  WHERE voice_video_clips.scene_id = voice_scenes.id
);

-- ==========================================
-- MIGRATION: Live Rehearsal System
-- Date: 2025-01-XX
-- Purpose: Create live rehearsal events with Jitsi integration
-- ==========================================

-- Live Rehearsals Table
CREATE TABLE IF NOT EXISTS voice_live_rehearsals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  jitsi_room_url VARCHAR(1024) NOT NULL,
  created_by VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'scheduled',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_voice_live_rehearsals_scheduled_at ON voice_live_rehearsals(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_voice_live_rehearsals_status ON voice_live_rehearsals(status);
CREATE INDEX IF NOT EXISTS idx_voice_live_rehearsals_created_by ON voice_live_rehearsals(created_by);

-- Grant permissions
GRANT ALL ON public.voice_live_rehearsals TO service_role;
GRANT SELECT ON public.voice_live_rehearsals TO anon;
GRANT SELECT, INSERT, UPDATE ON public.voice_live_rehearsals TO authenticated;

-- Fix: Make created_by nullable in voice_live_rehearsals
ALTER TABLE voice_live_rehearsals ALTER COLUMN created_by DROP NOT NULL;

-- ==========================================
-- MIGRATION: Add superadmin role to admins
-- Date: 2025-01-XX
-- Purpose: Allow superadmins to manage other admins
-- ==========================================

-- Add role column to admins table
ALTER TABLE admins ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'admin';

-- Make femiadeleke2020@gmail.com a superadmin
UPDATE admins SET role = 'superadmin' WHERE email = 'femiadeleke2020@gmail.com';

-- Add constraint for valid roles
ALTER TABLE admins ADD CONSTRAINT valid_role CHECK (role IN ('superadmin', 'admin'));

-- Create index on role
CREATE INDEX IF NOT EXISTS idx_admins_role ON admins(role);

-- Fix: Ensure admins table has proper RLS policies for service role
-- Service role should be able to read admins for auth check
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "admins_select_policy" ON admins;
DROP POLICY IF EXISTS "admins_insert_policy" ON admins;
DROP POLICY IF EXISTS "admins_update_policy" ON admins;
DROP POLICY IF EXISTS "admins_delete_policy" ON admins;

-- Create new policies
CREATE POLICY "admins_select_policy" ON admins
  FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "admins_insert_policy" ON admins
  FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "admins_update_policy" ON admins
  FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "admins_delete_policy" ON admins
  FOR DELETE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Fix: Drop and recreate valid_role constraint (in case it already exists)
ALTER TABLE admins DROP CONSTRAINT IF EXISTS valid_role;

-- Re-add the constraint
ALTER TABLE admins ADD CONSTRAINT valid_role CHECK (role IN ('superadmin', 'admin'));

-- Fix: Correct RLS policies (WITH CHECK only for INSERT/UPDATE)
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "admins_select_policy" ON admins;
DROP POLICY IF EXISTS "admins_insert_policy" ON admins;
DROP POLICY IF EXISTS "admins_update_policy" ON admins;
-- Fix: Correct RLS policies (WITH CHECK only for INSERT/UPDATE)
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "admins_select_policy" ON admins;
DROP POLICY IF EXISTS "admins_insert_policy" ON admins;
DROP POLICY IF EXISTS "admins_update_policy" ON admins;
DROP POLICY IF EXISTS "admins_delete_policy" ON admins;

-- Create new policies for service role
CREATE POLICY "admins_select_policy" ON admins
  FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "admins_insert_policy" ON admins
  FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "admins_update_policy" ON admins
  FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "admins_delete_policy" ON admins
  FOR DELETE
  TO service_role
  USING (true);

-- Drop and recreate valid_role constraint (in case it already exists)
ALTER TABLE admins DROP CONSTRAINT IF EXISTS valid_role;

-- Re-add the constraint
ALTER TABLE admins ADD CONSTRAINT valid_role CHECK (role IN ('superadmin', 'admin'));

-- Ensure role column exists and femiadeleke2020@gmail.com is superadmin
ALTER TABLE admins ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'admin';

UPDATE admins SET role = 'superadmin' WHERE email = 'femiadeleke2020@gmail.com';

-- Ensure valid_role constraint exists
ALTER TABLE admins DROP CONSTRAINT IF EXISTS valid_role;
ALTER TABLE admins ADD CONSTRAINT valid_role CHECK (role IN ('superadmin', 'admin'));

-- Add clerk_user_id column to admins table if it doesn't exist
ALTER TABLE admins ADD COLUMN IF NOT EXISTS clerk_user_id VARCHAR(255);

-- Add role column if it doesn't exist
ALTER TABLE admins ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'admin';

-- Add updated_at column if it doesn't exist
ALTER TABLE admins ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Ensure femiadeleke2020@gmail.com is superadmin
UPDATE admins SET role = 'superadmin' WHERE email = 'femiadeleke2020@gmail.com';

-- Ensure valid_role constraint exists
ALTER TABLE admins DROP CONSTRAINT IF EXISTS valid_role;
ALTER TABLE admins ADD CONSTRAINT valid_role CHECK (role IN ('superadmin', 'admin'));
