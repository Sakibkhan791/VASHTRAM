-- =============================================================================
-- FIX: Security Definer View - bestseller_products
-- Issue: View was using SECURITY DEFINER (runs with view owner's permissions)
-- Fix: Change to SECURITY INVOKER (runs with querying user's permissions)
-- =============================================================================

-- Step 1: Recreate the view with SECURITY INVOKER
-- This ensures the view respects the querying user's RLS policies
CREATE OR REPLACE VIEW public.bestseller_products
WITH (security_invoker = true)  -- FIXED: Use invoker's permissions, not definer's
AS
SELECT 
  b.id as bestseller_id,
  b.sort_order,
  b.is_active,
  b.created_at,
  p.id as product_id,
  p.name,
  p.price,
  p.image_url,
  p.category_id,
  c.name as category_name,
  c.slug as category_slug
FROM public.bestsellers b
JOIN public.products p ON b.product_id = p.id
LEFT JOIN public.categories c ON p.category_id = c.id
WHERE b.is_active = true AND p.is_active = true
ORDER BY b.sort_order ASC;

-- Step 2: Enable RLS on the underlying tables (if not already enabled)
ALTER TABLE IF EXISTS public.bestsellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.categories ENABLE ROW LEVEL SECURITY;

-- Step 3: Create RLS policies for the bestsellers table
-- Allow public to view active bestsellers
DROP POLICY IF EXISTS "Public can view active bestsellers" ON public.bestsellers;
CREATE POLICY "Public can view active bestsellers"
  ON public.bestsellers
  FOR SELECT
  TO public
  USING (is_active = true);

-- Allow admin to manage bestsellers (using hardcoded admin email)
DROP POLICY IF EXISTS "Admin can manage bestsellers" ON public.bestsellers;
CREATE POLICY "Admin can manage bestsellers"
  ON public.bestsellers
  FOR ALL
  TO authenticated
  USING (auth.email() = 'kagency786@gmail.com')
  WITH CHECK (auth.email() = 'kagency786@gmail.com');

-- Step 4: Grant appropriate permissions
-- Public can read the view
GRANT SELECT ON public.bestseller_products TO anon;
GRANT SELECT ON public.bestseller_products TO authenticated;

-- Step 5: Add comment explaining the security model
COMMENT ON VIEW public.bestseller_products IS 
'Bestseller products view with SECURITY INVOKER. 
Respects RLS policies of querying user. 
Public can view active products, admin can manage underlying tables.';

-- =============================================================================
-- VERIFICATION QUERY (run this to confirm the fix):
-- SELECT relname, reloptions FROM pg_class WHERE relname = 'bestseller_products';
-- Should show: {security_invoker=true}
-- =============================================================================
