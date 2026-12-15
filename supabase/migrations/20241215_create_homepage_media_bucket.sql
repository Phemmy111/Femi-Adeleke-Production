-- Create homepage media storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('homepage-media', 'homepage-media', true)
ON CONFLICT (id) DO NOTHING;

-- Note: We'll use Row Level Security (RLS) policies that can be adjusted later
-- For now, allow authenticated users to upload (admin check will be done in API layer)
CREATE POLICY "Users can upload homepage media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'homepage-media');

-- Allow authenticated users to read all media
CREATE POLICY "Users can read homepage media"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'homepage-media');

-- Allow public to read media (for homepage display)
CREATE POLICY "Public can read homepage media"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'homepage-media');

-- Allow authenticated users to update media
CREATE POLICY "Users can update homepage media"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'homepage-media');

-- Allow authenticated users to delete media
CREATE POLICY "Users can delete homepage media"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'homepage-media');
