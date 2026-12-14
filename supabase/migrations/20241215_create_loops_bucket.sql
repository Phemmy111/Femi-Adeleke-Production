-- Create storage bucket for audio loops
INSERT INTO storage.buckets (id, name, public)
VALUES ('voice-loops', 'voice-loops', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public access to loops bucket
CREATE POLICY IF NOT EXISTS "Public Access Loops"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'voice-loops');

CREATE POLICY IF NOT EXISTS "Authenticated Upload Loops"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'voice-loops');

CREATE POLICY IF NOT EXISTS "Authenticated Delete Loops"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'voice-loops');
