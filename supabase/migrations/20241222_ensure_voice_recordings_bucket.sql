-- Ensure voice-recordings storage bucket exists
-- This bucket stores all voice recordings and feedback

INSERT INTO storage.buckets (id, name, public)
VALUES ('voice-recordings', 'voice-recordings', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public Access voice-recordings" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Upload voice-recordings" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Update voice-recordings" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Full Access voice-recordings" ON storage.objects;
DROP POLICY IF EXISTS "Public Read voice-recordings" ON storage.objects;

-- Grant ALL privileges on the bucket to authenticated users
-- This is a simple approach that bypasses complex RLS for storage
CREATE POLICY "Authenticated Full Access voice-recordings"
ON storage.objects
TO authenticated
FOR ALL
USING (bucket_id = (SELECT id FROM storage.buckets WHERE name = 'voice-recordings'))
WITH CHECK (bucket_id = (SELECT id FROM storage.buckets WHERE name = 'voice-recordings'));

-- Grant public read access
CREATE POLICY "Public Read voice-recordings"
ON storage.objects
TO public
FOR SELECT
USING (bucket_id = (SELECT id FROM storage.buckets WHERE name = 'voice-recordings'));
