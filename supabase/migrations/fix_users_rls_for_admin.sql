-- =============================================================================
-- FIX: Users Table RLS for Admin Access
-- Issue: Admin couldn't view all users due to restrictive RLS policies
-- Fix: Allow admin email to SELECT all users, regular users can only see themselves
-- =============================================================================

-- Enable RLS on users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users FORCE ROW LEVEL SECURITY;

-- Drop existing policies to start clean
DROP POLICY IF EXISTS "Users can only view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own basic info" ON public.users;
DROP POLICY IF EXISTS "Admin can view all users" ON public.users;
DROP POLICY IF EXISTS "Admin can manage all users" ON public.users;
DROP POLICY IF EXISTS "Users can view own data" ON public.users;
DROP POLICY IF EXISTS "Users can update own data" ON public.users;
DROP POLICY IF EXISTS "Public cannot view users" ON public.users;
DROP POLICY IF EXISTS "Allow individual select" ON public.users;
DROP POLICY IF EXISTS "Allow individual update" ON public.users;
DROP POLICY IF EXISTS "Allow admin full access" ON public.users;

-- =============================================================================
-- CREATE PROPER RLS POLICIES
-- =============================================================================

-- Policy 1: Admin can do everything
CREATE POLICY "Admin full access on users"
  ON public.users
  FOR ALL
  TO authenticated
  USING (auth.email() = 'kagency786@gmail.com')
  WITH CHECK (auth.email() = 'kagency786@gmail.com');

-- Policy 2: Users can view their own profile only
CREATE POLICY "Users can view own profile"
  ON public.users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Policy 3: Users can update their own basic info (NOT role)
CREATE POLICY "Users can update own profile"
  ON public.users
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id AND
    -- Prevent role changes by non-admin
    role = (SELECT role FROM public.users WHERE id = auth.uid())
  );

-- Policy 4: Public cannot view users (must be authenticated)
CREATE POLICY "No public access to users"
  ON public.users
  FOR ALL
  TO anon
  USING (false)
  WITH CHECK (false);

-- =============================================================================
-- FIX: Ensure trigger creates users with proper roles
-- Update the handle_new_user trigger to enforce admin email rule
-- =============================================================================

-- Update the trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  user_role TEXT;
BEGIN
  -- Only kagency786@gmail.com gets admin role
  IF NEW.email = 'kagency786@gmail.com' THEN
    user_role := 'admin';
  ELSE
    user_role := 'user';
  END IF;
  
  INSERT INTO public.users (
    id, 
    email, 
    name,
    phone,
    role,
    created_at, 
    updated_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    user_role,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    phone = EXCLUDED.phone,
    -- Only update role if the email is admin email
    role = CASE 
      WHEN NEW.email = 'kagency786@gmail.com' THEN 'admin'
      ELSE 'user'
    END,
    updated_at = NOW();
  
  RETURN NEW;
END;
$$;

-- Ensure trigger is properly attached
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Also add update trigger
DROP TRIGGER IF EXISTS on_auth_user_updated ON auth.users;
CREATE TRIGGER on_auth_user_updated
  AFTER UPDATE ON auth.users
  FOR EACH ROW 
  WHEN (OLD.email IS DISTINCT FROM NEW.email OR OLD.raw_user_meta_data IS DISTINCT FROM NEW.raw_user_meta_data)
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- ENABLE REALTIME FOR USERS TABLE
-- =============================================================================

-- Add users table to realtime publication
BEGIN;
  -- Check if the table is already in the publication
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'users'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.users;
  END IF;
END;

-- =============================================================================
-- GRANT PROPER PERMISSIONS
-- =============================================================================

-- Revoke all from public
REVOKE ALL ON public.users FROM anon;

-- Grant necessary permissions to authenticated users
GRANT SELECT, UPDATE ON public.users TO authenticated;

-- =============================================================================
-- VERIFY: Check if all users in auth.users exist in public.users
-- Run this to find missing users:
-- 
-- SELECT au.id, au.email 
-- FROM auth.users au 
-- LEFT JOIN public.users pu ON au.id = pu.id 
-- WHERE pu.id IS NULL;
-- =============================================================================

COMMENT ON TABLE public.users IS 'Users table with strict admin security. Only kagency786@gmail.com can manage all users.';

-- Log the migration
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'security_audit_log') THEN
    INSERT INTO public.security_audit_log (event_type, details)
    VALUES ('rls_policy_updated', jsonb_build_object('table', 'users', 'reason', 'admin_access_fix', 'timestamp', NOW()));
  END IF;
END $$;
