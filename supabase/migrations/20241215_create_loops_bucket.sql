-- Create storage bucket for audio loops
INSERT INTO storage.buckets (id, name, public)
VALUES ('voice-loops', 'voice-loops', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public access to loops bucket
DROP POLICY IF EXISTS "Public Access Loops" ON storage.objects;
CREATE POLICY "Public Access Loops"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'voice-loops');

DROP POLICY IF EXISTS "Authenticated Upload Loops" ON storage.objects;
CREATE POLICY "Authenticated Upload Loops"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'voice-loops');

DROP POLICY IF EXISTS "Authenticated Delete Loops" ON storage.objects;
CREATE POLICY "Authenticated Delete Loops"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'voice-loops');
