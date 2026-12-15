-- Media Sliders Schema
-- FEMI ADELEKE PRODUCTION

-- Media Sliders Configuration
CREATE TABLE IF NOT EXISTS media_sliders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  target_page VARCHAR(255) NOT NULL, -- 'homepage', 'about', 'productions', etc.
  transition_type VARCHAR(50) DEFAULT 'fade', -- 'fade', 'slide', 'zoom', 'blur', etc.
  slide_duration INTEGER DEFAULT 5000, -- in milliseconds
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Media Slider Items
CREATE TABLE IF NOT EXISTS media_slider_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slider_id UUID NOT NULL REFERENCES media_sliders(id) ON DELETE CASCADE,
  media_type VARCHAR(50) NOT NULL, -- 'image' or 'video'
  file_path VARCHAR(1024) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  order_index INTEGER NOT NULL,
  alt_text TEXT,
  display_settings JSONB, -- Additional settings per item
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_media_sliders_target ON media_sliders(target_page);
CREATE INDEX IF NOT EXISTS idx_media_sliders_active ON media_sliders(is_active);
CREATE INDEX IF NOT EXISTS idx_media_slider_items_slider ON media_slider_items(slider_id);
CREATE INDEX IF NOT EXISTS idx_media_slider_items_order ON media_slider_items(slider_id, order_index);
