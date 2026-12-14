-- Create storage bucket for voice recordings
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('voice-recordings', 'voice-recordings', true, 104857600, ARRAY['audio/webm', 'audio/ogg', 'audio/mp3', 'audio/wav'])
ON CONFLICT (id) DO NOTHING;

-- Grant public read access to the bucket
CREATE POLICY "Public read access to voice recordings" ON storage.objects
  FOR SELECT USING (bucket_id = 'voice-recordings');

-- Grant authenticated users upload access to the bucket
CREATE POLICY "Authenticated users can upload voice recordings" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'voice-recordings'
    AND auth.role() = 'authenticated'
  );

-- Grant admins delete access to the bucket
CREATE POLICY "Admins can delete voice recordings" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'voice-recordings'
    AND EXISTS (
      SELECT 1 FROM admins
      WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
    )
  );
