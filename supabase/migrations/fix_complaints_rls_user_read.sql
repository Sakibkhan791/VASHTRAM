-- Fix RLS policies for complaints table to allow users to read their own complaints
-- Run this in Supabase Dashboard SQL Editor

-- First, check if complaints table exists and has RLS enabled
ALTER TABLE IF EXISTS complaints ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Allow users to read own complaints" ON complaints;
DROP POLICY IF EXISTS "Allow public to create complaints" ON complaints;
DROP POLICY IF EXISTS "Allow admins to read all complaints" ON complaints;
DROP POLICY IF EXISTS "Allow admins to update complaints" ON complaints;

-- Policy 1: Allow anyone to submit complaints (public insert)
CREATE POLICY "Allow public to create complaints"
ON complaints
FOR INSERT
TO public
WITH CHECK (true);

-- Policy 2: Allow users to read their own complaints (by matching email)
CREATE POLICY "Allow users to read own complaints"
ON complaints
FOR SELECT
TO authenticated
USING (email = auth.jwt() ->> 'email');

-- Policy 3: Allow admins to read all complaints
CREATE POLICY "Allow admins to read all complaints"
ON complaints
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = auth.uid() 
    AND users.role = 'admin'
  )
);

-- Policy 4: Allow admins to update complaint status
CREATE POLICY "Allow admins to update complaints"
ON complaints
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = auth.uid() 
    AND users.role = 'admin'
  )
);

-- Alternative simpler approach - allow all authenticated users to read complaints
-- (if the above doesn't work, use this one instead)
-- DROP POLICY IF EXISTS "Allow authenticated read complaints" ON complaints;
-- CREATE POLICY "Allow authenticated read complaints"
-- ON complaints
-- FOR SELECT
-- TO authenticated
-- USING (true);
