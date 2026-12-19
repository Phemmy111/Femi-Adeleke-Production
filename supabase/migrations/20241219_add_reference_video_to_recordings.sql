-- Add reference_video_clip_id to voice_recording_takes
-- This stores the specific video clip the actor was watching while recording
-- So admins can see the exact same video for sync checking

ALTER TABLE voice_recording_takes
ADD COLUMN IF NOT EXISTS reference_video_clip_id UUID REFERENCES voice_video_clips(id) ON DELETE SET NULL;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_voice_recording_takes_reference_video_clip_id ON voice_recording_takes(reference_video_clip_id);
