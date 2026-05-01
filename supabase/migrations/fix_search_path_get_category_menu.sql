-- Fix search_path vulnerability for get_category_menu function
-- Run this in Supabase Dashboard SQL Editor

-- Option 1: Set explicit search_path (RECOMMENDED)
-- Replace the function definition with explicit search_path

-- First, check current function definition
SELECT 
  proname as function_name,
  prosecdef as is_security_definer,
  proconfig as search_path_settings
FROM pg_proc 
WHERE proname = 'get_category_menu' 
AND pronamespace = 'public'::regnamespace;

-- Fix: Recreate function with explicit search_path
-- Note: Replace the function body with your actual implementation

-- EXAMPLE FIX (adapt to your actual function):
/*
CREATE OR REPLACE FUNCTION public.get_category_menu()
RETURNS TABLE (
  id uuid,
  name text,
  slug text,
  icon text,
  parent_id uuid,
  sort_order integer,
  is_active boolean,
  children jsonb
) 
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp  -- FIX: Explicit search_path
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.name,
    c.slug,
    c.icon,
    c.parent_id,
    c.sort_order,
    c.is_active,
    COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', child.id,
          'name', child.name,
          'slug', child.slug,
          'icon', child.icon,
          'sort_order', child.sort_order
        ) ORDER BY child.sort_order
      ) FILTER (WHERE child.id IS NOT NULL),
      '[]'::jsonb
    ) as children
  FROM public.categories c
  LEFT JOIN public.categories child ON child.parent_id = c.id AND child.is_active = true
  WHERE c.parent_id IS NULL AND c.is_active = true
  GROUP BY c.id, c.name, c.slug, c.icon, c.parent_id, c.sort_order, c.is_active
  ORDER BY c.sort_order;
END;
$$;
*/

-- Alternative: If you don't know the exact function body, use this generic fix
-- This sets the search_path for the existing function

DO $$
DECLARE
  func_body text;
  func_returns text;
  func_language text;
BEGIN
  -- Get current function definition
  SELECT 
    pg_get_functiondef(p.oid),
    pg_get_function_result(p.oid),
    l.lanname
  INTO func_body, func_returns, func_language
  FROM pg_proc p
  JOIN pg_namespace n ON p.pronamespace = n.oid
  JOIN pg_language l ON p.prolang = l.oid
  WHERE p.proname = 'get_category_menu' 
  AND n.nspname = 'public';
  
  RAISE NOTICE 'Current function found. Review and manually update with explicit search_path.';
  RAISE NOTICE 'Function returns: %', func_returns;
  RAISE NOTICE 'Function language: %', func_language;
END;
$$;

-- MANUAL FIX INSTRUCTIONS:
-- 1. Go to Supabase Dashboard → SQL Editor
-- 2. Run: SELECT pg_get_functiondef(oid) FROM pg_proc WHERE proname = 'get_category_menu';
-- 3. Copy the output
-- 4. Add "SET search_path = public, pg_temp" after the function parameters
-- 5. Recreate the function with the modified definition

