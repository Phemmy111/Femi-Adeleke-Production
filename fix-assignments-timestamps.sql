-- Add created_at column to voice_character_assignments table
ALTER TABLE voice_character_assignments ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- Add updated_at column as well for good measure
ALTER TABLE voice_character_assignments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
