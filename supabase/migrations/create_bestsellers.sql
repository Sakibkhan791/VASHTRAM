-- Create bestsellers table for admin-managed bestseller products
CREATE TABLE IF NOT EXISTS public.bestsellers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_id)
);

-- Enable RLS
ALTER TABLE public.bestsellers ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public to read active bestsellers
CREATE POLICY "Allow public to read bestsellers"
ON public.bestsellers FOR SELECT
TO public
USING (is_active = true);

-- Policy: Allow admins to manage bestsellers
CREATE POLICY "Allow admins to manage bestsellers"
ON public.bestsellers FOR ALL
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

-- Create function to auto-update updated_at
CREATE OR REPLACE FUNCTION update_bestsellers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS update_bestsellers_timestamp ON public.bestsellers;
CREATE TRIGGER update_bestsellers_timestamp
  BEFORE UPDATE ON public.bestsellers
  FOR EACH ROW EXECUTE FUNCTION update_bestsellers_updated_at();

-- Create view to get bestseller products with details
CREATE OR REPLACE VIEW public.bestseller_products AS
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

