-- ========================================
-- ALL MIGRATIONS FOR FEMI ADELEKE PRODUCTION
-- Run this entire file in Supabase SQL Editor
-- ========================================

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
ALTER TABLE media_sliders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read media_sliders" ON media_sliders;
CREATE POLICY "Public can read media_sliders"
ON media_sliders FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Authenticated can manage media_sliders" ON media_sliders;
CREATE POLICY "Authenticated can manage media_sliders"
ON media_sliders FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

ALTER TABLE media_slider_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read media_slider_items" ON media_slider_items;
CREATE POLICY "Public can read media_slider_items"
ON media_slider_items FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Authenticated can manage media_slider_items" ON media_slider_items;
CREATE POLICY "Authenticated can manage media_slider_items"
ON media_slider_items FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);
