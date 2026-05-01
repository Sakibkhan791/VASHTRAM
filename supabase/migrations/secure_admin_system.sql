-- =============================================================================
-- SECURE ADMIN SYSTEM - Only kagency786@gmail.com can be admin
-- This migration enforces admin security at the DATABASE level
-- =============================================================================

-- Admin email constant (used throughout)
DO $$
BEGIN
  -- Create a configuration table for admin settings if not exists
  CREATE TABLE IF NOT EXISTS public.app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Insert hardcoded admin email
  INSERT INTO public.app_settings (key, value)
  VALUES ('admin_email', 'kagency786@gmail.com')
  ON CONFLICT (key) DO UPDATE 
  SET value = 'kagency786@gmail.com', updated_at = NOW();
END $$;

-- =============================================================================
-- 1. ENSURE RLS IS ENABLED ON USERS TABLE
-- =============================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Force RLS for all users (including table owners)
ALTER TABLE public.users FORCE ROW LEVEL SECURITY;

-- =============================================================================
-- 2. DROP EXISTING POLICIES TO START CLEAN
-- =============================================================================
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Public can view users" ON public.users;
DROP POLICY IF EXISTS "Allow users to update own profile" ON public.users;
DROP POLICY IF EXISTS "Allow admin to manage all users" ON public.users;
DROP POLICY IF EXISTS "Users can read own data" ON public.users;
DROP POLICY IF EXISTS "Users can update own data" ON public.users;
DROP POLICY IF EXISTS "Admin can manage all users" ON public.users;
DROP POLICY IF EXISTS "Only admin can update roles" ON public.users;
DROP POLICY IF EXISTS "Prevent role changes by non-admin" ON public.users;

-- =============================================================================
-- 3. CREATE SECURE POLICIES
-- =============================================================================

-- Policy: Users can only view their own profile (not other users)
CREATE POLICY "Users can only view own profile"
  ON public.users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Policy: Users can only update their own basic info (NOT role)
CREATE POLICY "Users can update own basic info"
  ON public.users
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id AND
    -- Ensure role cannot be changed via this policy
    role = (SELECT role FROM public.users WHERE id = auth.uid())
  );

-- Policy: Only admin email can view ALL users
CREATE POLICY "Admin can view all users"
  ON public.users
  FOR SELECT
  TO authenticated
  USING (
    auth.email() = 'kagency786@gmail.com'
  );

-- Policy: Only admin email can update ANY user (including roles)
CREATE POLICY "Admin can manage all users"
  ON public.users
  FOR ALL
  TO authenticated
  USING (
    auth.email() = 'kagency786@gmail.com'
  )
  WITH CHECK (
    auth.email() = 'kagency786@gmail.com'
  );

-- =============================================================================
-- 4. CREATE TRIGGER TO ENFORCE ADMIN EMAIL RULE
-- This trigger runs BEFORE any insert/update and enforces:
-- - Only kagency786@gmail.com can have role = 'admin'
-- - All other users are forced to role = 'user'
-- =============================================================================

-- Drop existing trigger if any
DROP TRIGGER IF EXISTS enforce_admin_email_rule ON public.users;
DROP FUNCTION IF EXISTS public.enforce_admin_role();

-- Create the security function
CREATE OR REPLACE FUNCTION public.enforce_admin_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  admin_email TEXT := 'kagency786@gmail.com';
BEGIN
  -- RULE 1: If email is admin_email, force role to 'admin'
  IF NEW.email = admin_email THEN
    NEW.role := 'admin';
  ELSE
    -- RULE 2: For all other emails, force role to 'user' (even if someone tries to set 'admin')
    NEW.role := 'user';
  END IF;
  
  -- Update the updated_at timestamp
  NEW.updated_at := NOW();
  
  RETURN NEW;
END;
$$;

-- Create the trigger that runs BEFORE insert or update
CREATE TRIGGER enforce_admin_email_rule
  BEFORE INSERT OR UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_admin_role();

-- =============================================================================
-- 5. CREATE FUNCTION FOR AUTH TRIGGER TO HANDLE NEW USERS
-- This ensures new users created via auth also follow the admin rule
-- =============================================================================

-- Update the existing handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  admin_email TEXT := 'kagency786@gmail.com';
  user_role TEXT;
BEGIN
  -- Determine role based on email
  IF NEW.email = admin_email THEN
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
    user_role,  -- This is now controlled by the email check
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    phone = EXCLUDED.phone,
    role = user_role,  -- Re-check role on conflict too
    updated_at = NOW();
  
  RETURN NEW;
END;
$$;

-- Ensure auth trigger exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Also add update trigger for auth users
DROP TRIGGER IF EXISTS on_auth_user_updated ON auth.users;
CREATE TRIGGER on_auth_user_updated
  AFTER UPDATE ON auth.users
  FOR EACH ROW 
  WHEN (OLD.email IS DISTINCT FROM NEW.email OR OLD.raw_user_meta_data IS DISTINCT FROM NEW.raw_user_meta_data)
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- 6. SECURE ALL ADMIN-RELATED TABLES
-- Add RLS policies to protect admin-only data
-- =============================================================================

-- Complaints table - only admin can view all
DROP POLICY IF EXISTS "Admin can view all complaints" ON public.complaints;
CREATE POLICY "Admin can view all complaints"
  ON public.complaints
  FOR ALL
  TO authenticated
  USING (auth.email() = 'kagency786@gmail.com');

-- Contact messages table - only admin can view
DROP POLICY IF EXISTS "Admin can view all contacts" ON public.contact_messages;
CREATE POLICY "Admin can view all contacts"
  ON public.contact_messages
  FOR ALL
  TO authenticated
  USING (auth.email() = 'kagency786@gmail.com');

-- Site settings - only admin can modify
DROP POLICY IF EXISTS "Admin can manage site settings" ON public.site_settings;
CREATE POLICY "Admin can manage site settings"
  ON public.site_settings
  FOR ALL
  TO authenticated
  USING (auth.email() = 'kagency786@gmail.com');

-- Orders - admin can view all, users can only view own
DROP POLICY IF EXISTS "Admin can view all orders" ON public.orders;
CREATE POLICY "Admin can view all orders"
  ON public.orders
  FOR ALL
  TO authenticated
  USING (auth.email() = 'kagency786@gmail.com');

-- =============================================================================
-- 7. CREATE AUDIT LOG TABLE FOR SECURITY MONITORING
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.security_audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type TEXT NOT NULL,
  user_id UUID,
  user_email TEXT,
  details JSONB,
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on audit log
ALTER TABLE public.security_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_audit_log FORCE ROW LEVEL SECURITY;

-- Only admin can view audit logs
CREATE POLICY "Only admin can view audit logs"
  ON public.security_audit_log
  FOR ALL
  TO authenticated
  USING (auth.email() = 'kagency786@gmail.com');

-- Function to log security events
CREATE OR REPLACE FUNCTION public.log_security_event(
  event_type TEXT,
  details JSONB DEFAULT '{}'
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.security_audit_log (event_type, user_id, user_email, details)
  VALUES (
    event_type,
    auth.uid(),
    auth.email(),
    details
  );
END;
$$;

-- =============================================================================
-- 8. CLEANUP: REMOVE ANY EXISTING NON-ADMIN USERS WITH ADMIN ROLE
-- This ensures no one else has admin access
-- =============================================================================

UPDATE public.users 
SET role = 'user'
WHERE email != 'kagency786@gmail.com' AND role = 'admin';

-- =============================================================================
-- 9. FINAL SECURITY CHECKS
-- =============================================================================

-- Revoke dangerous permissions
REVOKE ALL ON public.users FROM anon;
REVOKE ALL ON public.users FROM authenticated;

-- Grant only necessary permissions
GRANT SELECT, INSERT, UPDATE ON public.users TO authenticated;

-- Prevent role column from being directly modified by anyone except admin
-- (enforced by the trigger, but also by policy)

COMMENT ON TABLE public.users IS 'Users table with strict admin security. Only kagency786@gmail.com can be admin.';
COMMENT ON COLUMN public.users.role IS 'Role is enforced by database trigger. Only kagency786@gmail.com gets admin role.';

-- Log that security migration was applied
SELECT public.log_security_event('security_migration_applied', 
  jsonb_build_object('migration', 'secure_admin_system', 'timestamp', NOW())
);
