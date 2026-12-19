-- Add reference_video_url to voice_recording_takes
-- This stores the video URL the actor was watching while recording
-- So admins can see the exact same video for sync checking

ALTER TABLE voice_recording_takes
ADD COLUMN IF NOT EXISTS reference_video_url VARCHAR(1024);

-- Add video_url to voice_scenes if it doesn't exist
ALTER TABLE voice_scenes
ADD COLUMN IF NOT EXISTS video_url VARCHAR(1024);
