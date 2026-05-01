-- ============================================
-- FIX RLS FOR COMPLAINTS TABLE
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. Create table if not exists
CREATE TABLE IF NOT EXISTS complaints (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'resolved')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Enable Row Level Security
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

-- 3. Drop all existing policies to avoid conflicts
DROP POLICY IF EXISTS "Allow public insert on complaints" ON complaints;
DROP POLICY IF EXISTS "Allow authenticated insert on complaints" ON complaints;
DROP POLICY IF EXISTS "Allow admin select on complaints" ON complaints;
DROP POLICY IF EXISTS "Allow admin update on complaints" ON complaints;
DROP POLICY IF EXISTS "anon_insert_complaints" ON complaints;
DROP POLICY IF EXISTS "auth_insert_complaints" ON complaints;
DROP POLICY IF EXISTS "admin_all_complaints" ON complaints;
DROP POLICY IF EXISTS "Enable insert for anonymous users" ON complaints;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON complaints;
DROP POLICY IF EXISTS "Enable select for admin users" ON complaints;
DROP POLICY IF EXISTS "Enable update for admin users" ON complaints;
DROP POLICY IF EXISTS "Allow public insert" ON complaints;
DROP POLICY IF EXISTS "Allow admin read" ON complaints;
DROP POLICY IF EXISTS "Allow admin update" ON complaints;

-- 4. Create policy: Allow anonymous users to INSERT (for public contact form)
-- This is the KEY FIX - using 'anon' role instead of 'public'
CREATE POLICY "allow_anon_insert"
ON complaints FOR INSERT
TO anon
WITH CHECK (true);

-- 5. Create policy: Allow authenticated users to INSERT
CREATE POLICY "allow_auth_insert"
ON complaints FOR INSERT
TO authenticated
WITH CHECK (true);

-- 6. Create policy: Allow anyone to SELECT (for testing - you can restrict this later)
-- Using anon + authenticated for read access
CREATE POLICY "allow_anon_select"
ON complaints FOR SELECT
TO anon
USING (true);

CREATE POLICY "allow_auth_select"
ON complaints FOR SELECT
TO authenticated
USING (true);

-- 7. Create policy: Allow admin to UPDATE
CREATE POLICY "allow_admin_update"
ON complaints FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- 8. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON complaints(created_at DESC);

-- ============================================
-- VERIFICATION QUERIES (optional - run to check)
-- ============================================
-- Check if table exists:
-- SELECT * FROM information_schema.tables WHERE table_name = 'complaints';

-- Check all policies:
-- SELECT * FROM pg_policies WHERE tablename = 'complaints';

-- Check RLS status:
-- SELECT relname, relrowsecurity FROM pg_class WHERE relname = 'complaints';
