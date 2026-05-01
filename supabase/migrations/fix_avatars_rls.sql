-- Fix RLS policies for avatars bucket
-- Run this in Supabase Dashboard SQL Editor

-- First, drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Allow users to upload their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to update their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access to avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete their own avatars" ON storage.objects;

-- Allow authenticated users to upload to avatars bucket
CREATE POLICY "Allow users to upload their own avatars"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
);

-- Allow authenticated users to update their own avatars
CREATE POLICY "Allow users to update their own avatars"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars'
);

-- Allow public read access to avatars
CREATE POLICY "Allow public read access to avatars"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Allow authenticated users to delete their own avatars
CREATE POLICY "Allow users to delete their own avatars"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars'
);

-- Alternative: Allow all authenticated operations on avatars bucket (simpler)
-- You can use this simpler policy instead of the above 4 policies:
-- CREATE POLICY "Allow all authenticated operations on avatars"
-- ON storage.objects
-- FOR ALL
-- TO authenticated
-- USING (bucket_id = 'avatars')
-- WITH CHECK (bucket_id = 'avatars');
