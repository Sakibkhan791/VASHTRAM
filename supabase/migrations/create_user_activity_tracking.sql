-- Create user activity tracking table for admin visibility
-- Run this in Supabase Dashboard SQL Editor

-- Table to track all user activities
CREATE TABLE IF NOT EXISTS user_activities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  user_email TEXT,
  activity_type TEXT NOT NULL, -- 'profile_update', 'complaint_submitted', 'order_placed', 'login', etc.
  activity_title TEXT NOT NULL,
  activity_description TEXT,
  metadata JSONB DEFAULT '{}', -- Additional data like changed fields, order amount, etc.
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE user_activities ENABLE ROW LEVEL SECURITY;

-- Policy: Admins can read all activities
CREATE POLICY "Allow admins to read all activities"
ON user_activities
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = auth.uid() 
    AND users.role = 'admin'
  )
);

-- Policy: Admins can insert activities (for system logging)
CREATE POLICY "Allow admins to insert activities"
ON user_activities
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = auth.uid() 
    AND users.role = 'admin'
  )
);

-- Policy: Users can read their own activities
CREATE POLICY "Allow users to read own activities"
ON user_activities
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Function to automatically log profile updates
CREATE OR REPLACE FUNCTION log_profile_update()
RETURNS TRIGGER AS $$
DECLARE
  changes TEXT := '';
BEGIN
  -- Track what changed
  IF NEW.name IS DISTINCT FROM OLD.name THEN
    changes := changes || 'Name: ' || COALESCE(OLD.name, 'NULL') || ' → ' || COALESCE(NEW.name, 'NULL') || '; ';
  END IF;
  
  IF NEW.phone IS DISTINCT FROM OLD.phone THEN
    changes := changes || 'Phone: ' || COALESCE(OLD.phone, 'NULL') || ' → ' || COALESCE(NEW.phone, 'NULL') || '; ';
  END IF;
  
  IF NEW.avatar_url IS DISTINCT FROM OLD.avatar_url THEN
    changes := changes || 'Avatar updated; ';
  END IF;
  
  -- Insert activity log
  IF changes <> '' THEN
    INSERT INTO user_activities (
      user_id,
      user_email,
      activity_type,
      activity_title,
      activity_description,
      metadata
    ) VALUES (
      NEW.id,
      NEW.email,
      'profile_update',
      'Profile Updated',
      'User updated their profile: ' || changes,
      jsonb_build_object(
        'old_name', OLD.name,
        'new_name', NEW.name,
        'old_phone', OLD.phone,
        'new_phone', NEW.phone,
        'avatar_changed', NEW.avatar_url IS DISTINCT FROM OLD.avatar_url
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on profiles table
DROP TRIGGER IF EXISTS log_profile_update_trigger ON profiles;
CREATE TRIGGER log_profile_update_trigger
  AFTER UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION log_profile_update();

-- Function to log user logins
CREATE OR REPLACE FUNCTION log_user_login()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_activities (
    user_id,
    user_email,
    activity_type,
    activity_title,
    activity_description
  ) VALUES (
    NEW.id,
    NEW.email,
    'login',
    'User Login',
    'User logged into the system'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Note: To track logins, you would need to call this function from your auth hook

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_activities_user_id ON user_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activities_type ON user_activities(activity_type);
CREATE INDEX IF NOT EXISTS idx_user_activities_created_at ON user_activities(created_at DESC);
