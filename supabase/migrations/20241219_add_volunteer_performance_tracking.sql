-- Add volunteer performance tracking tables

-- Volunteer achievements table
CREATE TABLE IF NOT EXISTS voice_volunteer_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id UUID NOT NULL REFERENCES voice_profiles(id) ON DELETE CASCADE,
  achievement_type VARCHAR(50) NOT NULL,
  achievement_name VARCHAR(100) NOT NULL,
  achievement_description TEXT,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Volunteer performance stats table
CREATE TABLE IF NOT EXISTS voice_volunteer_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id UUID NOT NULL REFERENCES voice_profiles(id) ON DELETE CASCADE,
  total_recordings INTEGER DEFAULT 0,
  approved_recordings INTEGER DEFAULT 0,
  rejected_recordings INTEGER DEFAULT 0,
  approval_rate DECIMAL(5, 2) DEFAULT 0,
  total_recording_duration INTEGER DEFAULT 0,
  average_quality_score DECIMAL(5, 2),
  last_activity TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(volunteer_id)
);

-- Volunteer ratings table
CREATE TABLE IF NOT EXISTS voice_volunteer_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id UUID NOT NULL REFERENCES voice_profiles(id) ON DELETE CASCADE,
  rated_by UUID NOT NULL REFERENCES voice_profiles(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  feedback TEXT,
  rating_type VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_volunteer_achievements_volunteer ON voice_volunteer_achievements(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_volunteer_achievements_type ON voice_volunteer_achievements(achievement_type);
CREATE INDEX IF NOT EXISTS idx_volunteer_stats_volunteer ON voice_volunteer_stats(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_volunteer_ratings_volunteer ON voice_volunteer_ratings(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_volunteer_ratings_rated_by ON voice_volunteer_ratings(rated_by);
