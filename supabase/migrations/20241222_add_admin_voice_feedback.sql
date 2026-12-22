-- Add admin voice feedback to voice_recording_takes
-- This stores audio feedback recorded by admins for actor corrections

ALTER TABLE voice_recording_takes
ADD COLUMN IF NOT EXISTS admin_voice_feedback_url VARCHAR(1024);
