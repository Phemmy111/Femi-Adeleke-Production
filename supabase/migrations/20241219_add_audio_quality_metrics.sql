-- Add audio quality metrics to voice_recording_takes
-- This stores audio quality analysis results for each recording

ALTER TABLE voice_recording_takes
ADD COLUMN IF NOT EXISTS audio_quality_score DECIMAL(5, 2),
ADD COLUMN IF NOT EXISTS audio_snr_db DECIMAL(10, 2),
ADD COLUMN IF NOT EXISTS audio_clipping_detected BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS audio_clipping_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS audio_noise_level DECIMAL(10, 2),
ADD COLUMN IF NOT EXISTS audio_quality_flags JSONB;

-- Add index for quality filtering
CREATE INDEX IF NOT EXISTS idx_voice_recording_takes_quality_score ON voice_recording_takes(audio_quality_score);
