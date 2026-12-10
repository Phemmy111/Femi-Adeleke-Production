-- Add status column to voice_profiles table
ALTER TABLE voice_profiles ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';

-- Create check constraint for valid status values
ALTER TABLE voice_profiles ADD CONSTRAINT check_status 
  CHECK (status IN ('pending', 'approved', 'rejected'));

-- Update existing profiles to approved (if any exist)
UPDATE voice_profiles SET status = 'approved' WHERE status IS NULL;
