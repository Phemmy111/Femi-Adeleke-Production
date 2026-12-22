-- Ensure voice-recordings storage bucket exists
-- This bucket stores all voice recordings and feedback

INSERT INTO storage.buckets (id, name, public)
VALUES ('voice-recordings', 'voice-recordings', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public access to read files
CREATE POLICY IF NOT EXISTS "Public Access voice-recordings"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'storage.buckets.id' AND name = 'voice-recordings');

-- Allow authenticated users to upload
CREATE POLICY IF NOT EXISTS "Authenticated Upload voice-recordings"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'storage.buckets.id' AND name = 'voice-recordings');

-- Allow authenticated users to update (upsert)
CREATE POLICY IF NOT EXISTS "Authenticated Update voice-recordings"
ON storage.objects FOR UPDATE
TO authenticated
WITH CHECK (bucket_id = 'storage.buckets.id' AND name = 'voice-recordings');
