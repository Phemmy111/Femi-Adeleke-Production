-- Homepage Media Management Schema
-- FEMI ADELEKE PRODUCTION

-- Homepage Media Library (reusable assets)
CREATE TABLE IF NOT EXISTS homepage_media_library (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  file_name VARCHAR(255) NOT NULL,
  media_type VARCHAR(50) NOT NULL, -- 'image' or 'video'
  file_path VARCHAR(1024) NOT NULL,
  file_size BIGINT,
  thumbnail_path VARCHAR(1024),
  alt_text TEXT,
  description TEXT,
  uploaded_by_admin_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Homepage Section Configuration
CREATE TABLE IF NOT EXISTS homepage_sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  section_key VARCHAR(100) UNIQUE NOT NULL, -- 'hero', 'featured_production', 'about', 'voice_studio', 'join_production'
  section_name VARCHAR(255) NOT NULL,
  media_type VARCHAR(50) NOT NULL DEFAULT 'image', -- 'image' or 'video'
  media_library_id UUID REFERENCES homepage_media_library(id) ON DELETE SET NULL,
  display_settings JSONB, -- Store display settings like object-position, autoplay, loop, etc.
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default section configurations
INSERT INTO homepage_sections (section_key, section_name, media_type, display_settings, is_published) VALUES
('hero', 'Hero Section', 'image', '{"objectPosition": "center center"}'::jsonb, TRUE),
('featured_production', 'Featured Production', 'image', '{"objectPosition": "center center"}'::jsonb, TRUE),
('about', 'About the Production', 'image', '{"objectPosition": "center center"}'::jsonb, TRUE),
('voice_studio', 'Voice Studio', 'image', '{"objectPosition": "center center"}'::jsonb, TRUE),
('join_production', 'Join the Production', 'image', '{"objectPosition": "center center"}'::jsonb, TRUE)
ON CONFLICT (section_key) DO NOTHING;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_homepage_media_library_type ON homepage_media_library(media_type);
CREATE INDEX IF NOT EXISTS idx_homepage_media_library_uploaded ON homepage_media_library(uploaded_by_admin_id);
CREATE INDEX IF NOT EXISTS idx_homepage_sections_published ON homepage_sections(is_published);
CREATE INDEX IF NOT EXISTS idx_homepage_sections_media ON homepage_sections(media_library_id);
