-- =====================================================
-- VASHTRAM COMPLETE CATEGORY SYSTEM SCHEMA
-- 3-Level Hierarchy: Parent → Subcategory → Child
-- =====================================================

-- =====================================================
-- TABLES
-- =====================================================

-- Categories Table (3-level hierarchy support)
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  parent_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  level INTEGER DEFAULT 1 CHECK (level IN (1, 2, 3)), -- 1=Parent, 2=Subcategory, 3=Child
  image_url TEXT,
  banner_image TEXT,
  description TEXT,
  meta_title TEXT,
  meta_description TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  product_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Category Tree View (for easy querying)
CREATE OR REPLACE VIEW category_tree AS
WITH RECURSIVE tree AS (
  -- Base case: root categories (level 1)
  SELECT 
    id,
    name,
    slug,
    parent_id,
    level,
    image_url,
    sort_order,
    is_active,
    is_featured,
    1 as depth,
    ARRAY[id]::UUID[] as path,
    name::TEXT as full_path
  FROM categories
  WHERE parent_id IS NULL
  
  UNION ALL
  
  -- Recursive case: children
  SELECT 
    c.id,
    c.name,
    c.slug,
    c.parent_id,
    c.level,
    c.image_url,
    c.sort_order,
    c.is_active,
    c.is_featured,
    t.depth + 1,
    t.path || c.id,
    t.full_path || ' > ' || c.name
  FROM categories c
  INNER JOIN tree t ON c.parent_id = t.id
)
SELECT * FROM tree;

-- Category Relationships Helper
CREATE OR REPLACE VIEW category_hierarchy AS
SELECT 
  c1.id as category_id,
  c1.name as category_name,
  c1.slug as category_slug,
  c1.level,
  c1.parent_id,
  c2.name as parent_name,
  c2.slug as parent_slug,
  c3.id as root_parent_id,
  c3.name as root_parent_name
FROM categories c1
LEFT JOIN categories c2 ON c1.parent_id = c2.id
LEFT JOIN categories c3 ON c2.parent_id = c3.id;

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_categories_parent ON categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_level ON categories(level);
CREATE INDEX IF NOT EXISTS idx_categories_active ON categories(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_featured ON categories(is_featured);
CREATE INDEX IF NOT EXISTS idx_categories_sort ON categories(sort_order);

-- =====================================================
-- RLS POLICIES
-- =====================================================
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Public can view categories" ON categories;
DROP POLICY IF EXISTS "Admins can manage categories" ON categories;

-- Public can view active categories
CREATE POLICY "Public can view categories"
  ON categories
  FOR SELECT
  USING (is_active = true);

-- Admins can manage all categories
CREATE POLICY "Admins can manage categories"
  ON categories
  FOR ALL
  USING (
    COALESCE((SELECT role FROM users WHERE id = auth.uid()), 'user') = 'admin'
  )
  WITH CHECK (
    COALESCE((SELECT role FROM users WHERE id = auth.uid()), 'user') = 'admin'
  );

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Get category with all children
CREATE OR REPLACE FUNCTION get_category_with_children(category_slug TEXT)
RETURNS TABLE (
  id UUID,
  name TEXT,
  slug TEXT,
  parent_id UUID,
  level INTEGER,
  image_url TEXT,
  children JSONB
) AS $$
BEGIN
  RETURN QUERY
  WITH RECURSIVE children_tree AS (
    SELECT c.*, 1 as depth
    FROM categories c
    WHERE c.slug = category_slug
    
    UNION ALL
    
    SELECT c.*, ct.depth + 1
    FROM categories c
    INNER JOIN children_tree ct ON c.parent_id = ct.id
  )
  SELECT 
    ct.id,
    ct.name,
    ct.slug,
    ct.parent_id,
    ct.level,
    ct.image_url,
    (
      SELECT COALESCE(jsonb_agg(jsonb_build_object(
        'id', c.id,
        'name', c.name,
        'slug', c.slug,
        'image_url', c.image_url,
        'level', c.level
      ) ORDER BY c.sort_order), '[]'::jsonb)
      FROM categories c
      WHERE c.parent_id = ct.id AND c.is_active = true
    ) as children
  FROM children_tree ct
  WHERE ct.slug = category_slug;
END;
$$ LANGUAGE plpgsql;

-- Get all root categories with nested children
CREATE OR REPLACE FUNCTION get_category_menu()
RETURNS TABLE (
  id UUID,
  name TEXT,
  slug TEXT,
  image_url TEXT,
  level INTEGER,
  subcategories JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.name,
    c.slug,
    c.image_url,
    c.level,
    (
      SELECT COALESCE(jsonb_agg(jsonb_build_object(
        'id', sub.id,
        'name', sub.name,
        'slug', sub.slug,
        'image_url', sub.image_url,
        'level', sub.level,
        'children', (
          SELECT COALESCE(jsonb_agg(jsonb_build_object(
            'id', child.id,
            'name', child.name,
            'slug', child.slug,
            'image_url', child.image_url
          ) ORDER BY child.sort_order), '[]'::jsonb)
          FROM categories child
          WHERE child.parent_id = sub.id AND child.is_active = true
        )
      ) ORDER BY sub.sort_order), '[]'::jsonb)
      FROM categories sub
      WHERE sub.parent_id = c.id AND sub.is_active = true
    ) as subcategories
  FROM categories c
  WHERE c.parent_id IS NULL AND c.is_active = true
  ORDER BY c.sort_order;
END;
$$ LANGUAGE plpgsql;

-- Update product count for category
CREATE OR REPLACE FUNCTION update_category_product_count()
RETURNS TRIGGER AS $$
BEGIN
  -- Update count for the category
  UPDATE categories 
  SET product_count = (
    SELECT COUNT(*) FROM products 
    WHERE category_id = categories.id AND is_active = true
  )
  WHERE id = NEW.category_id OR id = OLD.category_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Auto-update sort_order on insert
CREATE OR REPLACE FUNCTION set_category_sort_order()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.sort_order IS NULL OR NEW.sort_order = 0 THEN
    SELECT COALESCE(MAX(sort_order), 0) + 1
    INTO NEW.sort_order
    FROM categories
    WHERE parent_id IS NOT DISTINCT FROM NEW.parent_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_category_sort_order
  BEFORE INSERT ON categories
  FOR EACH ROW
  EXECUTE FUNCTION set_category_sort_order();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SEED DATA - COMPLETE CATEGORY HIERARCHY
-- =====================================================

-- Clear existing data (optional - comment out if you want to keep existing)
-- TRUNCATE TABLE categories CASCADE;

-- LEVEL 1: PARENT CATEGORIES
INSERT INTO categories (name, slug, level, image_url, sort_order, is_featured, meta_title, meta_description) VALUES
  ('Men', 'men', 1, 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=400', 1, true, 'Men Fashion - VASHTRAM', 'Premium men clothing, footwear, and accessories at VASHTRAM'),
  ('Women', 'women', 1, 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400', 2, true, 'Women Fashion - VASHTRAM', 'Elegant women clothing, ethnic wear, and accessories'),
  ('Kids', 'kids', 1, 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400', 3, true, 'Kids Fashion - VASHTRAM', 'Trendy kids clothing for boys and girls'),
  ('Unisex', 'unisex', 1, 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=400', 4, false, 'Unisex Fashion - VASHTRAM', 'Gender-neutral fashion for everyone'),
  ('Collections', 'collections', 1, 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400', 5, true, 'Special Collections - VASHTRAM', 'Curated collections for every occasion'),
  ('Sale', 'sale', 1, 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400', 6, true, 'Sale - VASHTRAM', 'Best deals and discounts on premium fashion')
ON CONFLICT (slug) DO NOTHING;

-- LEVEL 2: SUBCATEGORIES FOR MEN
INSERT INTO categories (name, slug, level, parent_id, image_url, sort_order, meta_title) VALUES
  ('Topwear', 'men-topwear', 2, (SELECT id FROM categories WHERE slug='men'), 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', 1, 'Men Topwear - VASHTRAM'),
  ('Bottomwear', 'men-bottomwear', 2, (SELECT id FROM categories WHERE slug='men'), 'https://images.unsplash.com/photo-1542272604-787c38391561?w=400', 2, 'Men Bottomwear - VASHTRAM'),
  ('Ethnic', 'men-ethnic', 2, (SELECT id FROM categories WHERE slug='men'), 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400', 3, 'Men Ethnic Wear - VASHTRAM'),
  ('Winterwear', 'men-winterwear', 2, (SELECT id FROM categories WHERE slug='men'), 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400', 4, 'Men Winter Wear - VASHTRAM'),
  ('Activewear', 'men-activewear', 2, (SELECT id FROM categories WHERE slug='men'), 'https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=400', 5, 'Men Activewear - VASHTRAM'),
  ('Accessories', 'men-accessories', 2, (SELECT id FROM categories WHERE slug='men'), 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400', 6, 'Men Accessories - VASHTRAM'),
  ('Footwear', 'men-footwear', 2, (SELECT id FROM categories WHERE slug='men'), 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', 7, 'Men Footwear - VASHTRAM')
ON CONFLICT (slug) DO NOTHING;

-- LEVEL 3: CHILD CATEGORIES FOR MEN - Topwear
INSERT INTO categories (name, slug, level, parent_id, image_url, sort_order) VALUES
  ('T-Shirts', 'men-tshirts', 3, (SELECT id FROM categories WHERE slug='men-topwear'), 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', 1),
  ('Shirts', 'men-shirts', 3, (SELECT id FROM categories WHERE slug='men-topwear'), 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400', 2),
  ('Polos', 'men-polos', 3, (SELECT id FROM categories WHERE slug='men-topwear'), 'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400', 3),
  ('Sweatshirts', 'men-sweatshirts', 3, (SELECT id FROM categories WHERE slug='men-topwear'), 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=400', 4),
  ('Jackets', 'men-jackets', 3, (SELECT id FROM categories WHERE slug='men-topwear'), 'https://images.unsplash.com/photo-1551028919-ac66c5f801c9?w=400', 5),
  ('Suits & Blazers', 'men-suits', 3, (SELECT id FROM categories WHERE slug='men-topwear'), 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400', 6)
ON CONFLICT (slug) DO NOTHING;

-- LEVEL 3: CHILD CATEGORIES FOR MEN - Bottomwear
INSERT INTO categories (name, slug, level, parent_id, image_url, sort_order) VALUES
  ('Jeans', 'men-jeans', 3, (SELECT id FROM categories WHERE slug='men-bottomwear'), 'https://images.unsplash.com/photo-1542272604-787c38391561?w=400', 1),
  ('Trousers', 'men-trousers', 3, (SELECT id FROM categories WHERE slug='men-bottomwear'), 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400', 2),
  ('Shorts', 'men-shorts', 3, (SELECT id FROM categories WHERE slug='men-bottomwear'), 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=400', 3),
  ('Track Pants', 'men-trackpants', 3, (SELECT id FROM categories WHERE slug='men-bottomwear'), 'https://images.unsplash.com/photo-1517438476312-10d79c077509?w=400', 4),
  ('Cargo Pants', 'men-cargo', 3, (SELECT id FROM categories WHERE slug='men-bottomwear'), 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400', 5)
ON CONFLICT (slug) DO NOTHING;

-- LEVEL 3: CHILD CATEGORIES FOR MEN - Ethnic
INSERT INTO categories (name, slug, level, parent_id, image_url, sort_order) VALUES
  ('Kurtas', 'men-kurtas', 3, (SELECT id FROM categories WHERE slug='men-ethnic'), 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400', 1),
  ('Sherwanis', 'men-sherwanis', 3, (SELECT id FROM categories WHERE slug='men-ethnic'), 'https://images.unsplash.com/photo-1595650922755-2200c9610a9e?w=400', 2),
  ('Nehru Jackets', 'men-nehru-jackets', 3, (SELECT id FROM categories WHERE slug='men-ethnic'), 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400', 3),
  ('Dhotis', 'men-dhotis', 3, (SELECT id FROM categories WHERE slug='men-ethnic'), 'https://images.unsplash.com/photo-1598556776374-0a0bb90a1f4a?w=400', 4)
ON CONFLICT (slug) DO NOTHING;

-- LEVEL 2: SUBCATEGORIES FOR WOMEN
INSERT INTO categories (name, slug, level, parent_id, image_url, sort_order, meta_title) VALUES
  ('Ethnic Wear', 'women-ethnic', 2, (SELECT id FROM categories WHERE slug='women'), 'https://images.unsplash.com/photo-1583391733954-0d3f984fd94c?w=400', 1, 'Women Ethnic Wear - VASHTRAM'),
  ('Western Wear', 'women-western', 2, (SELECT id FROM categories WHERE slug='women'), 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=400', 2, 'Women Western Wear - VASHTRAM'),
  ('Topwear', 'women-topwear', 2, (SELECT id FROM categories WHERE slug='women'), 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400', 3, 'Women Topwear - VASHTRAM'),
  ('Bottomwear', 'women-bottomwear', 2, (SELECT id FROM categories WHERE slug='women'), 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400', 4, 'Women Bottomwear - VASHTRAM'),
  ('Accessories', 'women-accessories', 2, (SELECT id FROM categories WHERE slug='women'), 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=400', 5, 'Women Accessories - VASHTRAM'),
  ('Footwear', 'women-footwear', 2, (SELECT id FROM categories WHERE slug='women'), 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400', 6, 'Women Footwear - VASHTRAM')
ON CONFLICT (slug) DO NOTHING;

-- LEVEL 3: CHILD CATEGORIES FOR WOMEN - Ethnic
INSERT INTO categories (name, slug, level, parent_id, image_url, sort_order) VALUES
  ('Sarees', 'women-sarees', 3, (SELECT id FROM categories WHERE slug='women-ethnic'), 'https://images.unsplash.com/photo-1610030463758-8b8e8a1e1e1e?w=400', 1),
  ('Lehengas', 'women-lehengas', 3, (SELECT id FROM categories WHERE slug='women-ethnic'), 'https://images.unsplash.com/photo-1594913785114-3f9e7c7b9c5c?w=400', 2),
  ('Kurtis', 'women-kurtis', 3, (SELECT id FROM categories WHERE slug='women-ethnic'), 'https://images.unsplash.com/photo-1583391733954-0d3f984fd94c?w=400', 3),
  ('Salwar Suits', 'women-salwar', 3, (SELECT id FROM categories WHERE slug='women-ethnic'), 'https://images.unsplash.com/photo-1594913785224-84c45f2852f0?w=400', 4),
  ('Dupattas', 'women-dupattas', 3, (SELECT id FROM categories WHERE slug='women-ethnic'), 'https://images.unsplash.com/photo-1610030469998-6e68a3e5b6b5?w=400', 5)
ON CONFLICT (slug) DO NOTHING;

-- LEVEL 3: CHILD CATEGORIES FOR WOMEN - Western
INSERT INTO categories (name, slug, level, parent_id, image_url, sort_order) VALUES
  ('Dresses', 'women-dresses', 3, (SELECT id FROM categories WHERE slug='women-western'), 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=400', 1),
  ('Tops & Tees', 'women-tops', 3, (SELECT id FROM categories WHERE slug='women-western'), 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400', 2),
  ('Jeans', 'women-jeans', 3, (SELECT id FROM categories WHERE slug='women-western'), 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400', 3),
  ('Skirts', 'women-skirts', 3, (SELECT id FROM categories WHERE slug='women-western'), 'https://images.unsplash.com/photo-1583496661160-fb3206dd13f4?w=400', 4),
  ('Jumpsuits', 'women-jumpsuits', 3, (SELECT id FROM categories WHERE slug='women-western'), 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400', 5)
ON CONFLICT (slug) DO NOTHING;

-- LEVEL 2: SUBCATEGORIES FOR KIDS
INSERT INTO categories (name, slug, level, parent_id, image_url, sort_order) VALUES
  ('Boys', 'kids-boys', 2, (SELECT id FROM categories WHERE slug='kids'), 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400', 1),
  ('Girls', 'kids-girls', 2, (SELECT id FROM categories WHERE slug='kids'), 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400', 2),
  ('Infant Wear', 'kids-infant', 2, (SELECT id FROM categories WHERE slug='kids'), 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=400', 3),
  ('School Wear', 'kids-school', 2, (SELECT id FROM categories WHERE slug='kids'), 'https://images.unsplash.com/photo-1544716278-ca5e2f9abd8c?w=400', 4)
ON CONFLICT (slug) DO NOTHING;

-- LEVEL 2: SUBCATEGORIES FOR COLLECTIONS
INSERT INTO categories (name, slug, level, parent_id, image_url, sort_order, is_featured) VALUES
  ('Trending', 'collection-trending', 2, (SELECT id FROM categories WHERE slug='collections'), 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400', 1, true),
  ('New Arrivals', 'collection-new', 2, (SELECT id FROM categories WHERE slug='collections'), 'https://images.unsplash.com/photo-1467043237213-65f2da53396f?w=400', 2, true),
  ('Festive', 'collection-festive', 2, (SELECT id FROM categories WHERE slug='collections'), 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400', 3, true),
  ('Wedding', 'collection-wedding', 2, (SELECT id FROM categories WHERE slug='collections'), 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400', 4, true),
  ('Summer', 'collection-summer', 2, (SELECT id FROM categories WHERE slug='collections'), 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400', 5, false),
  ('Winter', 'collection-winter', 2, (SELECT id FROM categories WHERE slug='collections'), 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400', 6, false)
ON CONFLICT (slug) DO NOTHING;

-- LEVEL 2: SUBCATEGORIES FOR SALE
INSERT INTO categories (name, slug, level, parent_id, image_url, sort_order, is_featured) VALUES
  ('Under ₹499', 'sale-under-499', 2, (SELECT id FROM categories WHERE slug='sale'), 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400', 1, true),
  ('Under ₹999', 'sale-under-999', 2, (SELECT id FROM categories WHERE slug='sale'), 'https://images.unsplash.com/photo-1607082349601-94706c7ee3f0?w=400', 2, true),
  ('Clearance', 'sale-clearance', 2, (SELECT id FROM categories WHERE slug='sale'), 'https://images.unsplash.com/photo-1607082350899-7d56f1c2d428?w=400', 3, true),
  ('Buy 1 Get 1', 'sale-bogo', 2, (SELECT id FROM categories WHERE slug='sale'), 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400', 4, false),
  ('Flat 50% Off', 'sale-flat-50', 2, (SELECT id FROM categories WHERE slug='sale'), 'https://images.unsplash.com/photo-1607082349601-94706c7ee3f0?w=400', 5, false)
ON CONFLICT (slug) DO NOTHING;

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- View all categories with hierarchy
-- SELECT * FROM category_hierarchy ORDER BY level, parent_name, category_name;

-- View complete category tree
-- SELECT * FROM category_tree ORDER BY path;

-- Get menu structure
-- SELECT * FROM get_category_menu();
