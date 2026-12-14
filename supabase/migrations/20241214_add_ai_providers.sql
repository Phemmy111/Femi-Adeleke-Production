-- AI Providers table for managing AI model configurations and API keys
CREATE TABLE IF NOT EXISTS voice_ai_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  internal_name TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  provider_type TEXT NOT NULL CHECK (provider_type IN ('self_hosted', 'groq', 'openrouter', 'openai', 'google_gemini', 'custom')),
  base_url TEXT,
  api_key TEXT NOT NULL,
  model TEXT NOT NULL,
  priority INTEGER NOT NULL DEFAULT 1,
  request_timeout_ms INTEGER DEFAULT 30000,
  is_active BOOLEAN DEFAULT true,
  is_fallback_provider BOOLEAN DEFAULT false,
  is_vision_fallback BOOLEAN DEFAULT false,
  health_status TEXT DEFAULT 'unknown' CHECK (health_status IN ('healthy', 'unhealthy', 'unknown')),
  last_health_check TIMESTAMP WITH TIME ZONE,
  last_latency_ms INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for active providers ordered by priority
CREATE INDEX idx_voice_ai_providers_active_priority ON voice_ai_providers(is_active, priority) WHERE is_active = true;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-update updated_at
CREATE TRIGGER update_voice_ai_providers_updated_at BEFORE UPDATE ON voice_ai_providers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
