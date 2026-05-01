-- VASHTRAM E-commerce Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- CATEGORIES TABLE (hierarchical support)
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  parent_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add missing columns if table already exists
DO $$
BEGIN
  -- Add parent_id if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'categories' AND column_name = 'parent_id'
  ) THEN
    ALTER TABLE categories ADD COLUMN parent_id UUID REFERENCES categories(id) ON DELETE CASCADE;
  END IF;
  
  -- Add image_url if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'categories' AND column_name = 'image_url'
  ) THEN
    ALTER TABLE categories ADD COLUMN image_url TEXT;
  END IF;
END $$;

-- PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL,
  compare_price NUMERIC,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  stock INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add missing columns if table already exists
DO $$
BEGIN
  -- Add title if missing (for legacy compatibility)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'title'
  ) THEN
    ALTER TABLE products ADD COLUMN title TEXT NOT NULL DEFAULT 'Untitled Product';
  END IF;
  
  -- Add slug if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'slug'
  ) THEN
    ALTER TABLE products ADD COLUMN slug TEXT UNIQUE NOT NULL DEFAULT gen_random_uuid()::text;
  END IF;
  
  -- Add compare_price if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'compare_price'
  ) THEN
    ALTER TABLE products ADD COLUMN compare_price NUMERIC;
  END IF;
  
  -- Add is_featured if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'is_featured'
  ) THEN
    ALTER TABLE products ADD COLUMN is_featured BOOLEAN DEFAULT false;
  END IF;
  
  -- Add images array if missing (for legacy compatibility)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'images'
  ) THEN
    ALTER TABLE products ADD COLUMN images TEXT[] DEFAULT '{}';
  END IF;
  
  -- Add discount_price if missing (for legacy compatibility)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'discount_price'
  ) THEN
    ALTER TABLE products ADD COLUMN discount_price NUMERIC;
  END IF;
END $$;

-- PRODUCT IMAGES TABLE (multiple images support)
CREATE TABLE IF NOT EXISTS product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PRODUCT VARIANTS TABLE (size, color etc.)
CREATE TABLE IF NOT EXISTS product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  size TEXT,
  color TEXT,
  stock INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- TAGS TABLE (for trending, sale etc.)
CREATE TABLE IF NOT EXISTS tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PRODUCT TAGS TABLE (many-to-many)
CREATE TABLE IF NOT EXISTS product_tags (
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, tag_id)
);

-- ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'shipped', 'delivered', 'cancelled')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
  shipping_address JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL
);

-- WISHLIST TABLE
CREATE TABLE IF NOT EXISTS wishlist (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- CART TABLE (for persistent cart)
CREATE TABLE IF NOT EXISTS cart (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_user ON wishlist(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_user ON cart(user_id);

-- STORAGE BUCKET SETUP
-- Create the images bucket (using storage.create_bucket function)
DO $$
BEGIN
  -- Check if bucket exists, if not create it
  IF NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'images') THEN
    INSERT INTO storage.buckets (id, name, owner, created_at, updated_at, public, avif_autodetection, file_size_limit, allowed_mime_types)
    VALUES (
      'images',
      'images',
      NULL,
      NOW(),
      NOW(),
      true,
      false,
      5242880,
      ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
    );
  END IF;
END $$;

-- Make bucket public
UPDATE storage.buckets SET public = true WHERE id = 'images';

-- RLS policies for storage bucket
-- First, drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Public can view images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete images" ON storage.objects;

-- Create policies
CREATE POLICY "Public can view images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'images');

CREATE POLICY "Authenticated users can upload images"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'images' AND
    (COALESCE((SELECT role FROM public.users WHERE id = auth.uid()), 'user') IN ('admin', 'user'))
  );

CREATE POLICY "Admins can delete images"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'images' AND
    (COALESCE((SELECT role FROM public.users WHERE id = auth.uid()), 'user') = 'admin')
  );

-- INSERT CATEGORIES WITH HIERARCHICAL STRUCTURE
-- Clear existing categories to avoid duplicate key errors
-- Uncomment the line below if you want to reset categories
-- TRUNCATE TABLE categories CASCADE;

-- Insert main categories first
INSERT INTO categories (name, slug, parent_id) VALUES
  ('Men', 'men', null),
  ('Women', 'women', null),
  ('Kids', 'kids', null),
  ('Footwear', 'footwear', null),
  ('Accessories', 'accessories', null),
  ('Premium / Luxury', 'premium-luxury', null),
  ('Trending', 'trending', null),
  ('Offers', 'offers', null)
ON CONFLICT (slug) DO NOTHING;

-- Insert subcategories
INSERT INTO categories (name, slug, parent_id) VALUES
  -- Men Subcategories
  ('T-Shirts', 'men-tshirts', (SELECT id FROM categories WHERE slug='men')),
  ('Shirts', 'men-shirts', (SELECT id FROM categories WHERE slug='men')),
  ('Jeans', 'men-jeans', (SELECT id FROM categories WHERE slug='men')),
  ('Trousers', 'men-trousers', (SELECT id FROM categories WHERE slug='men')),
  ('Jackets', 'men-jackets', (SELECT id FROM categories WHERE slug='men')),
  ('Ethnic Wear', 'men-ethnic', (SELECT id FROM categories WHERE slug='men')),
  ('Activewear', 'men-activewear', (SELECT id FROM categories WHERE slug='men')),
  
  -- Women Subcategories
  ('Tops', 'women-tops', (SELECT id FROM categories WHERE slug='women')),
  ('Dresses', 'women-dresses', (SELECT id FROM categories WHERE slug='women')),
  ('Sarees', 'women-sarees', (SELECT id FROM categories WHERE slug='women')),
  ('Kurtis', 'women-kurtis', (SELECT id FROM categories WHERE slug='women')),
  ('Jeans & Pants', 'women-jeans', (SELECT id FROM categories WHERE slug='women')),
  ('Ethnic Wear', 'women-ethnic', (SELECT id FROM categories WHERE slug='women')),
  ('Activewear', 'women-activewear', (SELECT id FROM categories WHERE slug='women')),
  
  -- Kids Subcategories
  ('Boys Clothing', 'kids-boys', (SELECT id FROM categories WHERE slug='kids')),
  ('Girls Clothing', 'kids-girls', (SELECT id FROM categories WHERE slug='kids')),
  ('Infant Wear', 'kids-infant', (SELECT id FROM categories WHERE slug='kids')),
  
  -- Footwear Subcategories
  ('Sneakers', 'footwear-sneakers', (SELECT id FROM categories WHERE slug='footwear')),
  ('Casual Shoes', 'footwear-casual', (SELECT id FROM categories WHERE slug='footwear')),
  ('Formal Shoes', 'footwear-formal', (SELECT id FROM categories WHERE slug='footwear')),
  ('Sandals', 'footwear-sandals', (SELECT id FROM categories WHERE slug='footwear')),
  ('Heels', 'footwear-heels', (SELECT id FROM categories WHERE slug='footwear')),
  
  -- Accessories Subcategories
  ('Bags', 'accessories-bags', (SELECT id FROM categories WHERE slug='accessories')),
  ('Watches', 'accessories-watches', (SELECT id FROM categories WHERE slug='accessories')),
  ('Sunglasses', 'accessories-sunglasses', (SELECT id FROM categories WHERE slug='accessories')),
  ('Belts', 'accessories-belts', (SELECT id FROM categories WHERE slug='accessories')),
  ('Wallets', 'accessories-wallets', (SELECT id FROM categories WHERE slug='accessories')),
  ('Jewelry', 'accessories-jewelry', (SELECT id FROM categories WHERE slug='accessories')),
  
  -- Premium / Luxury Subcategories
  ('Designer Wear', 'premium-designer', (SELECT id FROM categories WHERE slug='premium-luxury')),
  ('Limited Edition', 'premium-limited', (SELECT id FROM categories WHERE slug='premium-luxury')),
  ('Exclusive Collection', 'premium-exclusive', (SELECT id FROM categories WHERE slug='premium-luxury')),
  
  -- Trending Subcategories
  ('New Arrivals', 'trending-new', (SELECT id FROM categories WHERE slug='trending')),
  ('Best Sellers', 'trending-bestsellers', (SELECT id FROM categories WHERE slug='trending')),
  ('Seasonal Picks', 'trending-seasonal', (SELECT id FROM categories WHERE slug='trending')),
  
  -- Offers Subcategories
  ('Sale', 'offers-sale', (SELECT id FROM categories WHERE slug='offers')),
  ('Under ₹999', 'offers-under999', (SELECT id FROM categories WHERE slug='offers')),
  ('Combo Deals', 'offers-combo', (SELECT id FROM categories WHERE slug='offers'))
ON CONFLICT (slug) DO NOTHING;

-- Handle column migration for products table
DO $$
BEGIN
  -- If 'name' column exists (old schema), migrate it to 'title'
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'name'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'title'
  ) THEN
    -- Rename name to title
    ALTER TABLE products RENAME COLUMN name TO title;
  END IF;
  
  -- Add title if still missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'title'
  ) THEN
    ALTER TABLE products ADD COLUMN title TEXT NOT NULL DEFAULT 'Product';
  END IF;
  
  -- Drop the old 'name' column if it still exists (we use 'title' now)
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'name'
  ) THEN
    ALTER TABLE products DROP COLUMN name;
  END IF;
END $$;

-- Add other missing columns to products table if they don't exist
DO $$
BEGIN
  -- Add slug if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'slug'
  ) THEN
    ALTER TABLE products ADD COLUMN slug TEXT UNIQUE NOT NULL DEFAULT gen_random_uuid()::text;
  END IF;
  
  -- Add compare_price if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'compare_price'
  ) THEN
    ALTER TABLE products ADD COLUMN compare_price NUMERIC;
  END IF;
  
  -- Add is_featured if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'is_featured'
  ) THEN
    ALTER TABLE products ADD COLUMN is_featured BOOLEAN DEFAULT false;
  END IF;
END $$;

-- INSERT SAMPLE PRODUCT DATA
INSERT INTO products (title, slug, description, price, compare_price, category_id, stock, is_active, is_featured)
VALUES
  ('Black Premium T-Shirt', 'black-premium-tshirt', 'Luxury cotton t-shirt with premium finish', 999, 1499, (SELECT id FROM categories WHERE slug='men-tshirts'), 50, true, true),
  ('White Formal Shirt', 'white-formal-shirt', 'Classic white formal shirt for men', 1299, 1999, (SELECT id FROM categories WHERE slug='men-shirts'), 30, true, false),
  ('Blue Denim Jeans', 'blue-denim-jeans', 'Premium quality blue denim jeans', 1499, 2499, (SELECT id FROM categories WHERE slug='men-jeans'), 40, true, true),
  ('Designer Saree', 'designer-saree', 'Beautiful designer saree with intricate work', 4999, 7999, (SELECT id FROM categories WHERE slug='women-sarees'), 20, true, true),
  ('Casual Sneakers', 'casual-sneakers', 'Comfortable casual sneakers for everyday wear', 1999, 2999, (SELECT id FROM categories WHERE slug='footwear-sneakers'), 60, true, false),
  ('Luxury Watch', 'luxury-watch', 'Premium watch with elegant design', 8999, 14999, (SELECT id FROM categories WHERE slug='accessories-watches'), 15, true, true)
ON CONFLICT (slug) DO NOTHING;

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_tags ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES

-- Drop existing policies first to avoid conflicts
DROP POLICY IF EXISTS "Users can read own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;
DROP POLICY IF EXISTS "Users can insert own data" ON users;
DROP POLICY IF EXISTS "Public can view categories" ON categories;
DROP POLICY IF EXISTS "Admins can manage categories" ON categories;
DROP POLICY IF EXISTS "Public can view products" ON products;
DROP POLICY IF EXISTS "Admins can manage products" ON products;
DROP POLICY IF EXISTS "Users can read own orders" ON orders;
DROP POLICY IF EXISTS "Users can create orders" ON orders;
DROP POLICY IF EXISTS "Admins can update orders" ON orders;
DROP POLICY IF EXISTS "Users can read own order items" ON order_items;
DROP POLICY IF EXISTS "Users can create order items" ON order_items;
DROP POLICY IF EXISTS "Users can manage own wishlist" ON wishlist;
DROP POLICY IF EXISTS "Users can manage own cart" ON cart;
DROP POLICY IF EXISTS "Public can view product images" ON product_images;
DROP POLICY IF EXISTS "Admins can manage product images" ON product_images;
DROP POLICY IF EXISTS "Public can view product variants" ON product_variants;
DROP POLICY IF EXISTS "Admins can manage product variants" ON product_variants;
DROP POLICY IF EXISTS "Public can view tags" ON tags;
DROP POLICY IF EXISTS "Admins can manage tags" ON tags;
DROP POLICY IF EXISTS "Public can view product tags" ON product_tags;
DROP POLICY IF EXISTS "Admins can manage product tags" ON product_tags;

-- Users: Users can read their own data, admins can read all
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (auth.uid() = id OR COALESCE((SELECT role FROM users WHERE id = auth.uid()), 'user') = 'admin');

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Allow users to insert their own record on signup
CREATE POLICY "Users can insert own data" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Categories: Public can view, Admins can manage
CREATE POLICY "Public can view categories" ON categories
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage categories" ON categories
  FOR ALL USING (COALESCE((SELECT role FROM users WHERE id = auth.uid()), 'user') = 'admin');

-- Products: Public can view, Admins can manage
CREATE POLICY "Public can view products" ON products
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage products" ON products
  FOR ALL USING (COALESCE((SELECT role FROM users WHERE id = auth.uid()), 'user') = 'admin');

-- Orders: Users can read their own orders, admin can read all
CREATE POLICY "Users can read own orders" ON orders
  FOR SELECT USING (user_id = auth.uid() OR COALESCE((SELECT role FROM users WHERE id = auth.uid()), 'user') = 'admin');

CREATE POLICY "Users can create orders" ON orders
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can update orders" ON orders
  FOR UPDATE USING (COALESCE((SELECT role FROM users WHERE id = auth.uid()), 'user') = 'admin');

-- Order Items: Same as orders
CREATE POLICY "Users can read own order items" ON order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
    OR COALESCE((SELECT role FROM users WHERE id = auth.uid()), 'user') = 'admin'
  );

CREATE POLICY "Users can create order items" ON order_items
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
  );

-- Wishlist: Users manage their own
CREATE POLICY "Users can manage own wishlist" ON wishlist
  FOR ALL USING (user_id = auth.uid());

-- Cart: Users manage their own
CREATE POLICY "Users can manage own cart" ON cart
  FOR ALL USING (user_id = auth.uid());

-- Product Images: Public can view, Admins can manage
CREATE POLICY "Public can view product images" ON product_images
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage product images" ON product_images
  FOR ALL USING (COALESCE((SELECT role FROM users WHERE id = auth.uid()), 'user') = 'admin');

-- Product Variants: Public can view, Admins can manage
CREATE POLICY "Public can view product variants" ON product_variants
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage product variants" ON product_variants
  FOR ALL USING (COALESCE((SELECT role FROM users WHERE id = auth.uid()), 'user') = 'admin');

-- Tags: Public can view, Admins can manage
CREATE POLICY "Public can view tags" ON tags
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage tags" ON tags
  FOR ALL USING (COALESCE((SELECT role FROM users WHERE id = auth.uid()), 'user') = 'admin');

-- Product Tags: Public can view, Admins can manage
CREATE POLICY "Public can view product tags" ON product_tags
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage product tags" ON product_tags
  FOR ALL USING (COALESCE((SELECT role FROM users WHERE id = auth.uid()), 'user') = 'admin');

-- Create default admin user (run this after creating a user via Supabase Auth)
-- UPDATE users SET role = 'admin' WHERE email = 'admin@vashtram.com';

-- Make specific user admin (replace with your email)
UPDATE users SET role = 'admin' WHERE email = 'kagency786@gmail.com';
