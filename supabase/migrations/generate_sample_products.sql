-- =============================================================================
-- VASHTRAM PRODUCT GENERATOR SQL
-- Generates 530 sample products across all categories
-- Run this in Supabase SQL Editor
-- =============================================================================

-- Create a function to generate sample products
CREATE OR REPLACE FUNCTION generate_sample_products()
RETURNS TABLE(
  category_name TEXT,
  products_generated INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  men_id UUID;
  women_id UUID;
  accessories_id UUID;
  footwear_id UUID;
  product_count INTEGER := 0;
  category_count INTEGER := 0;
  price_min INTEGER;
  price_max INTEGER;
  base_price INTEGER;
  discount_price INTEGER;
  stock_val INTEGER;
  rating_val DECIMAL;
  product_title TEXT;
  product_desc TEXT;
  image_keywords TEXT[];
  selected_keyword TEXT;
  is_featured_val BOOLEAN;
  tags_val TEXT[];
BEGIN
  -- Get category IDs
  SELECT id INTO men_id FROM categories WHERE slug = 'men' OR name ILIKE 'men' LIMIT 1;
  SELECT id INTO women_id FROM categories WHERE slug = 'women' OR name ILIKE 'women' LIMIT 1;
  SELECT id INTO accessories_id FROM categories WHERE slug = 'accessories' OR name ILIKE 'accessories' LIMIT 1;
  SELECT id INTO footwear_id FROM categories WHERE slug = 'footwear' OR name ILIKE 'footwear' OR slug = 'shoes' OR name ILIKE 'shoes' LIMIT 1;
  
  -- If categories don't exist, create them
  IF men_id IS NULL THEN
    INSERT INTO categories (name, slug, description) VALUES ('Men', 'men', 'Men fashion collection');
    SELECT id INTO men_id FROM categories WHERE slug = 'men';
  END IF;
  
  IF women_id IS NULL THEN
    INSERT INTO categories (name, slug, description) VALUES ('Women', 'women', 'Women fashion collection');
    SELECT id INTO women_id FROM categories WHERE slug = 'women';
  END IF;
  
  IF accessories_id IS NULL THEN
    INSERT INTO categories (name, slug, description) VALUES ('Accessories', 'accessories', 'Fashion accessories');
    SELECT id INTO accessories_id FROM categories WHERE slug = 'accessories';
  END IF;
  
  IF footwear_id IS NULL THEN
    INSERT INTO categories (name, slug, description) VALUES ('Footwear', 'footwear', 'Shoes and footwear');
    SELECT id INTO footwear_id FROM categories WHERE slug = 'footwear';
  END IF;
  
  -- Generate MEN products (120 total)
  category_count := 0;
  
  -- Men T-Shirts (30 products)
  image_keywords := ARRAY['men,tshirt', 'men,casual,clothing', 'fashion,tshirt,male'];
  FOR i IN 1..30 LOOP
    base_price := (floor(random() * 60) + 40) * 10; -- ₹400-999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Urban', 'Classic', 'Premium', 'Modern', 'Trendy'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Elegant', 'Stylish', 'Comfortable', 'Casual'])[1 + floor(random() * 4)] || ' T-Shirt ' || i;
    
    product_desc := 'Experience ultimate comfort with this ' || lower(product_title) || '. Premium cotton fabric for all-day wear.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      men_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=men-tshirt-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  -- Men Shirts (30 products)
  image_keywords := ARRAY['men,shirt,formal', 'men,casual,shirt', 'men,dress,shirt'];
  FOR i IN 1..30 LOOP
    base_price := (floor(random() * 80) + 70) * 10; -- ₹700-1499
    discount_price := floor(base_price * 0.75 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Royal', 'Elite', 'Premium', 'Classic', 'Style'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Formal', 'Casual', 'Designer', 'Slim Fit'])[1 + floor(random() * 4)] || ' Shirt ' || i;
    
    product_desc := 'Elevate your style with this ' || lower(product_title) || '. Perfect for office and casual occasions.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      men_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=men-shirt-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  -- Men Jeans (30 products)
  image_keywords := ARRAY['men,jeans', 'denim,jeans,male', 'fashion,jeans,men'];
  FOR i IN 1..30 LOOP
    base_price := (floor(random() * 150) + 100) * 10; -- ₹1000-2499
    discount_price := floor(base_price * 0.75 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Urban', 'Classic', 'Modern', 'Trendy', 'Premium'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Slim Fit', 'Straight', 'Bootcut', 'Ripped'])[1 + floor(random() * 4)] || ' Jeans ' || i;
    
    product_desc := 'Premium denim ' || lower(product_title) || '. Durable, comfortable, and stylish for everyday wear.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      men_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=men-jeans-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  -- Men Ethnic Wear (30 products)
  image_keywords := ARRAY['men,kurta', 'men,ethnic,wear', 'indian,traditional,men'];
  FOR i IN 1..30 LOOP
    base_price := (floor(random() * 250) + 150) * 10; -- ₹1500-3999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Royal', 'Classic', 'Traditional', 'Ethnic', 'Heritage'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Cotton', 'Silk', 'Linen', 'Designer'])[1 + floor(random() * 4)] || ' Kurta ' || i;
    
    product_desc := 'Traditional elegance with this ' || lower(product_title) || '. Perfect for festivals and special occasions.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      men_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=men-ethnic-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  RETURN QUERY SELECT 'Men'::TEXT, category_count;
  product_count := product_count + category_count;
  
  -- Generate WOMEN products (250 total)
  category_count := 0;
  
  -- Women Dresses (62 products)
  image_keywords := ARRAY['women,dress', 'fashion,dress,female', 'party,dress,women'];
  FOR i IN 1..62 LOOP
    base_price := (floor(random() * 220) + 80) * 10; -- ₹800-2999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Elegant', 'Stylish', 'Chic', 'Graceful', 'Vogue'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Maxi', 'Midi', 'Mini', 'Cocktail', 'Evening'])[1 + floor(random() * 5)] || ' Dress ' || i;
    
    product_desc := 'Make a statement with this ' || lower(product_title) || '. Perfect blend of style and comfort for any occasion.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      women_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=women-dress-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  -- Women Tops (63 products)
  image_keywords := ARRAY['women,top', 'fashion,top,female', 'casual,top,women'];
  FOR i IN 1..63 LOOP
    base_price := (floor(random() * 90) + 40) * 10; -- ₹400-1299
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Trendy', 'Fashion', 'Modern', 'Casual', 'Chic'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Crop', 'Tank', 'Blouse', 'Tunic', 'Off-Shoulder'])[1 + floor(random() * 5)] || ' Top ' || i;
    
    product_desc := 'Versatile ' || lower(product_title) || ' for everyday style. Comfortable fit with premium fabric.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      women_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=women-top-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  -- Women Kurtis (62 products)
  image_keywords := ARRAY['women,kurti', 'indian,kurti', 'ethnic,kurti'];
  FOR i IN 1..62 LOOP
    base_price := (floor(random() * 130) + 70) * 10; -- ₹700-1999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Traditional', 'Ethnic', 'Designer', 'A-Line', 'Anarkali'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Printed', 'Embroidered', 'Cotton', 'Silk'])[1 + floor(random() * 4)] || ' Kurti ' || i;
    
    product_desc := 'Beautiful ' || lower(product_title) || ' for festive occasions. Traditional craftsmanship meets modern design.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      women_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=women-kurti-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  -- Women Sarees (63 products)
  image_keywords := ARRAY['saree', 'indian,saree', 'traditional,saree'];
  FOR i IN 1..63 LOOP
    base_price := (floor(random() * 400) + 100) * 10; -- ₹1000-4999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Banarasi', 'Silk', 'Cotton', 'Designer', 'Handloom'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Wedding', 'Party Wear', 'Festive', 'Traditional'])[1 + floor(random() * 4)] || ' Saree ' || i;
    
    product_desc := 'Exquisite ' || lower(product_title) || ' with intricate designs. Perfect for weddings and celebrations.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      women_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=women-saree-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  RETURN QUERY SELECT 'Women'::TEXT, category_count;
  product_count := product_count + category_count;
  
  -- Generate ACCESSORIES products (85 total)
  category_count := 0;
  
  -- Accessories Watches (21 products)
  image_keywords := ARRAY['watch', 'wristwatch', 'fashion,watch'];
  FOR i IN 1..21 LOOP
    base_price := (floor(random() * 400) + 100) * 10; -- ₹1000-4999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Classic', 'Sport', 'Luxury', 'Digital', 'Analog'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Chronograph', 'Smart', 'Dress', 'Casual'])[1 + floor(random() * 4)] || ' Watch ' || i;
    
    product_desc := 'Premium timepiece: ' || lower(product_title) || '. Precision engineering with elegant design.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      accessories_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=acc-watch-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  -- Accessories Bags (22 products)
  image_keywords := ARRAY['handbag', 'fashion,bag', 'purse'];
  FOR i IN 1..22 LOOP
    base_price := (floor(random() * 220) + 80) * 10; -- ₹800-2999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Stylish', 'Elegant', 'Trendy', 'Classic', 'Modern'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Tote', 'Crossbody', 'Clutch', 'Shoulder', 'Backpack'])[1 + floor(random() * 5)] || ' Bag ' || i;
    
    product_desc := 'Fashion-forward ' || lower(product_title) || '. Spacious and stylish for everyday use.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      accessories_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=acc-bag-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  -- Accessories Sunglasses (21 products)
  image_keywords := ARRAY['sunglasses', 'fashion,sunglasses', 'shades'];
  FOR i IN 1..21 LOOP
    base_price := (floor(random() * 150) + 50) * 10; -- ₹500-1999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['UV', 'Polarized', 'Designer', 'Retro', 'Aviator'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Wayfarer', 'Cat-Eye', 'Round', 'Square'])[1 + floor(random() * 4)] || ' Sunglasses ' || i;
    
    product_desc := 'Protect your eyes in style with ' || lower(product_title) || '. UV protection with premium frames.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      accessories_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=acc-glasses-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  -- Accessories Belts (21 products)
  image_keywords := ARRAY['belt', 'leather,belt', 'fashion,belt'];
  FOR i IN 1..21 LOOP
    base_price := (floor(random() * 70) + 30) * 10; -- ₹300-999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Genuine', 'Premium', 'Classic', 'Modern', 'Fashion'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Leather', 'Canvas', 'Braided', 'Reversible'])[1 + floor(random() * 4)] || ' Belt ' || i;
    
    product_desc := 'Quality ' || lower(product_title) || ' for a polished look. Durable and stylish accessory.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      accessories_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=acc-belt-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  RETURN QUERY SELECT 'Accessories'::TEXT, category_count;
  product_count := product_count + category_count;
  
  -- Generate FOOTWEAR products (75 total)
  category_count := 0;
  
  -- Footwear Sneakers (19 products)
  image_keywords := ARRAY['sneakers', 'shoes,sneakers', 'casual,sneakers'];
  FOR i IN 1..19 LOOP
    base_price := (floor(random() * 300) + 100) * 10; -- ₹1000-3999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Street', 'Running', 'Athletic', 'Casual', 'High-Top'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Comfort', 'Pro', 'Lite', 'Air', 'Flex'])[1 + floor(random() * 5)] || ' Sneakers ' || i;
    
    product_desc := 'Trendy ' || lower(product_title) || ' for active lifestyle. Cushioned comfort with stylish design.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      footwear_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=foot-sneakers-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  -- Footwear Formal Shoes (19 products)
  image_keywords := ARRAY['formal,shoes', 'black,shoes', 'leather,shoes'];
  FOR i IN 1..19 LOOP
    base_price := (floor(random() * 350) + 150) * 10; -- ₹1500-4999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Classic', 'Executive', 'Premium', 'Elegant', 'Luxury'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Oxford', 'Derby', 'Loafer', 'Monk'])[1 + floor(random() * 4)] || ' Shoes ' || i;
    
    product_desc := 'Professional ' || lower(product_title) || ' for formal occasions. Genuine leather with fine craftsmanship.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      footwear_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=foot-formal-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  -- Footwear Sandals (19 products)
  image_keywords := ARRAY['sandals', 'fashion,sandals', 'summer,sandals'];
  FOR i IN 1..19 LOOP
    base_price := (floor(random() * 150) + 50) * 10; -- ₹500-1999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Comfort', 'Summer', 'Ethnic', 'Casual', 'Traditional'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Kolhapuris', 'Chappals', 'Slides', 'Flats'])[1 + floor(random() * 4)] || ' Sandals ' || i;
    
    product_desc := 'Breathable ' || lower(product_title) || ' for hot weather. Traditional design with modern comfort.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      footwear_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=foot-sandals-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  -- Footwear Boots (18 products)
  image_keywords := ARRAY['boots', 'leather,boots', 'fashion,boots'];
  FOR i IN 1..18 LOOP
    base_price := (floor(random() * 400) + 200) * 10; -- ₹2000-5999
    discount_price := floor(base_price * 0.8 / 10) * 10;
    stock_val := floor(random() * 90) + 10;
    rating_val := 3.5 + random() * 1.5;
    selected_keyword := image_keywords[1 + floor(random() * array_length(image_keywords, 1))];
    is_featured_val := random() < 0.15;
    tags_val := CASE WHEN random() < 0.13 THEN ARRAY['Best Seller', 'New'] WHEN random() < 0.20 THEN ARRAY['Trending', 'New'] ELSE ARRAY['New'] END;
    
    product_title := (ARRAY['Rugged', 'Adventure', 'Urban', 'Classic', 'Premium'])[1 + floor(random() * 5)] || ' ' ||
                    (ARRAY['Chelsea', 'Ankle', 'Combat', 'Hiking'])[1 + floor(random() * 4)] || ' Boots ' || i;
    
    product_desc := 'Durable ' || lower(product_title) || ' for all terrains. Premium leather with sturdy construction.';
    
    INSERT INTO products (
      title, slug, description, price, discount_price, category_id,
      images, stock, rating, tags, is_active, is_featured, created_at, updated_at
    ) VALUES (
      product_title,
      lower(regexp_replace(product_title, '[^a-zA-Z0-9]+', '-', 'g')),
      product_desc,
      base_price,
      discount_price,
      footwear_id,
      ARRAY['https://source.unsplash.com/600x800/?' || selected_keyword || '&sig=foot-boots-' || i],
      stock_val,
      rating_val,
      tags_val,
      true,
      is_featured_val,
      NOW() - (floor(random() * 30) || ' days')::INTERVAL,
      NOW()
    );
    category_count := category_count + 1;
  END LOOP;
  
  RETURN QUERY SELECT 'Footwear'::TEXT, category_count;
  product_count := product_count + category_count;
  
  -- Final summary
  RETURN QUERY SELECT 'TOTAL'::TEXT, product_count;
END;
$$;

-- =============================================================================
-- EXECUTE THE GENERATOR
-- =============================================================================

-- First, clear existing products (optional - comment out if you want to keep existing)
-- DELETE FROM products WHERE id IS NOT NULL;

-- Generate the products
SELECT * FROM generate_sample_products();

-- Show summary
SELECT 
  c.name as category,
  COUNT(p.id) as product_count
FROM categories c
LEFT JOIN products p ON p.category_id = c.id
GROUP BY c.name
ORDER BY product_count DESC;

-- Show sample products
SELECT 
  title,
  price,
  discount_price,
  rating,
  stock,
  tags,
  images[1] as image
FROM products
LIMIT 5;

-- =============================================================================
-- CLEANUP (optional - remove the function after use)
-- =============================================================================
-- DROP FUNCTION IF EXISTS generate_sample_products();
