-- Ensure fx_enabled column exists in voice_mixing_presets
ALTER TABLE voice_mixing_presets 
ADD COLUMN IF NOT EXISTS fx_enabled JSONB NOT NULL DEFAULT '{}'::jsonb;
