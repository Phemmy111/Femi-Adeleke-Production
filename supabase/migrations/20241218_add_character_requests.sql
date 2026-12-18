-- Add character assignment requests table
CREATE TABLE IF NOT EXISTS voice_character_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  character_id UUID NOT NULL REFERENCES voice_characters(id) ON DELETE CASCADE,
  volunteer_id UUID NOT NULL REFERENCES voice_profiles(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected
  request_message TEXT,
  requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by_admin_id VARCHAR(255),
  admin_review_comments TEXT,
  UNIQUE(character_id, volunteer_id)
);

-- Add is_available_for_application to characters
ALTER TABLE voice_characters 
ADD COLUMN IF NOT EXISTS is_available_for_application BOOLEAN DEFAULT FALSE;

-- Add status to character_assignments
ALTER TABLE voice_character_assignments 
ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active'; -- active, revoked

-- Enable RLS
ALTER TABLE voice_character_requests ENABLE ROW LEVEL SECURITY;

-- Policies for character requests
CREATE POLICY "Volunteers can view their own requests" 
  ON voice_character_requests FOR SELECT 
  TO authenticated 
  USING (volunteer_id IN (SELECT id FROM voice_profiles WHERE clerk_user_id = auth.uid()));

CREATE POLICY "Volunteers can create requests" 
  ON voice_character_requests FOR INSERT 
  TO authenticated 
  WITH CHECK (volunteer_id IN (SELECT id FROM voice_profiles WHERE clerk_user_id = auth.uid()));

CREATE POLICY "Admins can manage all requests" 
  ON voice_character_requests FOR ALL 
  TO authenticated 
  USING (EXISTS (SELECT 1 FROM voice_profiles WHERE clerk_user_id = auth.uid() AND clerk_user_id IN (SELECT clerk_user_id FROM voice_profiles WHERE clerk_user_id = 'femiadeleke2020@gmail.com')));

-- Indexes
CREATE INDEX IF NOT EXISTS idx_voice_character_requests_character_id ON voice_character_requests(character_id);
CREATE INDEX IF NOT EXISTS idx_voice_character_requests_volunteer_id ON voice_character_requests(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_voice_character_requests_status ON voice_character_requests(status);
