-- Create homepage media storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('homepage-media', 'homepage-media', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for homepage media
-- Allow admins to upload
CREATE POLICY "Admins can upload homepage media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'homepage-media' AND
  (
    -- Check if user is admin via RPC or similar
    auth.uid() IN (
      SELECT clerk_user_id FROM admins WHERE is_active = TRUE
    )
  )
);

-- Allow admins to read all media
CREATE POLICY "Admins can read homepage media"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'homepage-media' AND
  (
    auth.uid() IN (
      SELECT clerk_user_id FROM admins WHERE is_active = TRUE
    )
  )
);

-- Allow public to read media (for homepage display)
CREATE POLICY "Public can read homepage media"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'homepage-media');

-- Allow admins to update media
CREATE POLICY "Admins can update homepage media"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'homepage-media' AND
  (
    auth.uid() IN (
      SELECT clerk_user_id FROM admins WHERE is_active = TRUE
    )
  )
);

-- Allow admins to delete media
CREATE POLICY "Admins can delete homepage media"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'homepage-media' AND
  (
    auth.uid() IN (
      SELECT clerk_user_id FROM admins WHERE is_active = TRUE
    )
  )
);
