-- Fix Admins Table Permissions
-- Run this in Supabase SQL Editor

-- Enable RLS bypass for service role on admins table
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Service role can manage admins" ON admins;

-- Create policy that allows service role to bypass RLS
CREATE POLICY "Service role can manage admins" ON admins
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Alternatively, grant explicit permissions
GRANT ALL ON TABLE admins TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
