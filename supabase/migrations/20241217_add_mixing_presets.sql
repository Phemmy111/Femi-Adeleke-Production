-- Mixing Presets Table
CREATE TABLE IF NOT EXISTS voice_mixing_presets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  fx_params JSONB NOT NULL,
  fx_enabled JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE voice_mixing_presets ENABLE ROW LEVEL SECURITY;

-- Policy: Allow all authenticated users to read presets
CREATE POLICY "Allow read access to all authenticated users"
  ON voice_mixing_presets FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Allow all authenticated users to create presets
CREATE POLICY "Allow insert access to all authenticated users"
  ON voice_mixing_presets FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Allow all authenticated users to update presets
CREATE POLICY "Allow update access to all authenticated users"
  ON voice_mixing_presets FOR UPDATE
  TO authenticated
  USING (true);

-- Policy: Allow all authenticated users to delete presets
CREATE POLICY "Allow delete access to all authenticated users"
  ON voice_mixing_presets FOR DELETE
  TO authenticated
  USING (true);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_voice_mixing_presets_created_at ON voice_mixing_presets(created_at DESC);
