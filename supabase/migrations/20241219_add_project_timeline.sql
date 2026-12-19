-- Add project timeline and milestones tables

-- Project milestones table
CREATE TABLE IF NOT EXISTS voice_project_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  production_id UUID NOT NULL REFERENCES voice_productions(id) ON DELETE CASCADE,
  milestone_name VARCHAR(200) NOT NULL,
  milestone_description TEXT,
  target_date DATE NOT NULL,
  completed_date DATE,
  status VARCHAR(50) DEFAULT 'pending', -- pending, in_progress, completed, overdue
  priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, critical
  assigned_to UUID REFERENCES voice_profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Project timeline events table
CREATE TABLE IF NOT EXISTS voice_timeline_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  production_id UUID NOT NULL REFERENCES voice_productions(id) ON DELETE CASCADE,
  episode_id UUID REFERENCES voice_episodes(id) ON DELETE CASCADE,
  event_type VARCHAR(50) NOT NULL, -- recording, mixing, review, export, delivery
  event_name VARCHAR(200) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(50) DEFAULT 'scheduled', -- scheduled, in_progress, completed, delayed
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_project_milestones_production ON voice_project_milestones(production_id);
CREATE INDEX IF NOT EXISTS idx_project_milestones_status ON voice_project_milestones(status);
CREATE INDEX IF NOT EXISTS idx_project_milestones_target_date ON voice_project_milestones(target_date);
CREATE INDEX IF NOT EXISTS idx_timeline_events_production ON voice_timeline_events(production_id);
CREATE INDEX IF NOT EXISTS idx_timeline_events_episode ON voice_timeline_events(episode_id);
CREATE INDEX IF NOT EXISTS idx_timeline_events_dates ON voice_timeline_events(start_date, end_date);
