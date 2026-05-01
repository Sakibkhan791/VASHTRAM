-- Sync profile changes to users table for admin visibility
-- Run this in Supabase Dashboard SQL Editor

-- Create function to sync profile updates to users table
CREATE OR REPLACE FUNCTION sync_profile_to_users()
RETURNS TRIGGER AS $$
BEGIN
  -- Update users table when profile is updated
  UPDATE users 
  SET 
    name = COALESCE(NEW.name, users.name),
    phone = COALESCE(NEW.phone, users.phone),
    avatar_url = COALESCE(NEW.avatar_url, users.avatar_url),
    updated_at = NEW.updated_at
  WHERE id = NEW.id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to sync on profile update
DROP TRIGGER IF EXISTS sync_profile_to_users_trigger ON profiles;
CREATE TRIGGER sync_profile_to_users_trigger
  AFTER UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION sync_profile_to_users();

-- Also sync on insert (for new profiles)
DROP TRIGGER IF EXISTS sync_profile_insert_to_users_trigger ON profiles;
CREATE TRIGGER sync_profile_insert_to_users_trigger
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION sync_profile_to_users();

-- Ensure users table has the necessary columns
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Sync existing profiles to users (one-time fix)
UPDATE users 
SET 
  name = COALESCE(profiles.name, users.name),
  phone = profiles.phone,
  avatar_url = profiles.avatar_url,
  updated_at = profiles.updated_at
FROM profiles 
WHERE users.id = profiles.id;
