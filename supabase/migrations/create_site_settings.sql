-- Create site_settings table for editable contact details and site info
-- Run this in Supabase Dashboard SQL Editor

-- Create table
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  contact_email TEXT DEFAULT 'hello@vashtram.com',
  contact_phone TEXT DEFAULT '+91 98765 43210',
  contact_address TEXT DEFAULT 'Mumbai, India',
  facebook_url TEXT DEFAULT '',
  instagram_url TEXT DEFAULT '',
  twitter_url TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  website_name TEXT DEFAULT 'VASHTRAM',
  tagline TEXT DEFAULT 'Premium Fashion for Modern You',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anyone to read settings
CREATE POLICY "Allow public to read site settings"
ON public.site_settings FOR SELECT
TO public
USING (true);

-- Policy: Allow admins to update settings
CREATE POLICY "Allow admins to update site settings"
ON public.site_settings FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE users.id = auth.uid() 
    AND users.role = 'admin'
  )
);

-- Insert default values
INSERT INTO public.site_settings (id, contact_email, contact_phone, contact_address)
VALUES (1, 'hello@vashtram.com', '+91 98765 43210', 'Mumbai, India')
ON CONFLICT (id) DO NOTHING;

-- Create function to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS update_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER update_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

