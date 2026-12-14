-- Make video_clip_id nullable in voice_dialogue_lines to allow script import before video clips are added
-- Also make production_id and episode_id nullable for more flexibility
-- Also remove NOT NULL constraint from start_timestamp and end_timestamp since they're not available during script import

ALTER TABLE voice_dialogue_lines
  ALTER COLUMN video_clip_id DROP NOT NULL,
  ALTER COLUMN production_id DROP NOT NULL,
  ALTER COLUMN episode_id DROP NOT NULL,
  ALTER COLUMN start_timestamp DROP NOT NULL,
  ALTER COLUMN end_timestamp DROP NOT NULL;
