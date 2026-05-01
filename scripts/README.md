# VASHTRAM Product Generator

Automatically generate 530 realistic products for your ecommerce store!

## 📦 Product Distribution

| Category | Products | Subcategories |
|----------|----------|---------------|
| **Men** | 120 | T-Shirts (30), Shirts (30), Jeans (30), Ethnic Wear (30) |
| **Women** | 250 | Dresses (62), Tops (63), Kurtis (62), Sarees (63) |
| **Accessories** | 85 | Watches (21), Bags (22), Sunglasses (21), Belts (21) |
| **Footwear** | 75 | Sneakers (19), Formal Shoes (19), Sandals (19), Boots (18) |
| **TOTAL** | **530** | |

## 🚀 Quick Start - Option 1: SQL Method (Fastest)

### Step 1: Open Supabase SQL Editor
1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Select your VASHTRAM project
3. Click "SQL Editor" in the left sidebar

### Step 2: Run the SQL
1. Copy the entire contents of:
   ```
   supabase/migrations/generate_sample_products.sql
   ```
2. Paste into SQL Editor
3. Click "Run"

### Step 3: Verify
```sql
-- Check product counts
SELECT c.name, COUNT(p.id) as products
FROM categories c
LEFT JOIN products p ON p.category_id = c.id
GROUP BY c.name;
```

✅ **Done!** All 530 products are now in your database.

---

## 🚀 Option 2: Node.js Script Method

### Step 1: Install Dependencies
```bash
cd VASHTRAM
npm install
```

### Step 2: Set Environment Variables
Create `.env` file in project root:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_SERVICE_KEY=your_service_role_key
```

> **Note:** Use the **Service Role Key** (not anon key) for admin access. Get it from:
> Supabase Dashboard → Project Settings → API → service_role key

### Step 3: Preview Products (without inserting)
```bash
npm run generate-products-preview
```
This shows what will be generated without inserting.

### Step 4: Generate & Insert Products
```bash
npm run generate-products
```

---

## 📊 Product Features

Each generated product includes:

- ✅ **Unique ID** (UUID)
- ✅ **Title** (Brand-like names: "Urban Classic T-Shirt 1")
- ✅ **Description** (Ecommerce-style attractive text)
- ✅ **Price** (Realistic INR pricing per category)
- ✅ **Discount Price** (10-30% off)
- ✅ **Stock** (10-100 units)
- ✅ **Rating** (3.5-5.0 stars)
- ✅ **Tags** (New, Trending, Best Seller)
- ✅ **Unique Image** (Unsplash with category keywords)
- ✅ **Featured** (15% randomly marked)
- ✅ **Category Mapping** (Correct UUIDs)
- ✅ **Timestamps** (Created in last 30 days)

---

## 💰 Pricing Structure

### Men
- T-Shirts: ₹399 - ₹999
- Shirts: ₹699 - ₹1499
- Jeans: ₹999 - ₹2499
- Ethnic Wear: ₹1499 - ₹3999

### Women
- Dresses: ₹799 - ₹2999
- Tops: ₹399 - ₹1299
- Kurtis: ₹699 - ₹1999
- Sarees: ₹999 - ₹4999

### Accessories
- Watches: ₹999 - ₹4999
- Bags: ₹799 - ₹2999
- Sunglasses: ₹499 - ₹1999
- Belts: ₹299 - ₹999

### Footwear
- Sneakers: ₹999 - ₹3999
- Formal: ₹1499 - ₹4999
- Sandals: ₹499 - ₹1999
- Boots: ₹1999 - ₹5999

---

## 🖼️ Image URLs

Images are sourced from Unsplash with category-specific keywords:

```
Men T-Shirts:  https://source.unsplash.com/600x800/?men,tshirt&sig=...
Women Dresses: https://source.unsplash.com/600x800/?women,dress&sig=...
Watches:       https://source.unsplash.com/600x800/?watch&sig=...
Sneakers:      https://source.unsplash.com/600x800/?sneakers&sig=...
```

Each product has a **unique signature** to ensure different images.

---

## 🔄 Clearing & Regenerating

### Clear All Products
```sql
-- In Supabase SQL Editor
DELETE FROM products WHERE id IS NOT NULL;
```

Then re-run the generator.

### Keep Existing Products
The SQL checks for existing categories and won't create duplicates.

---

## 🧪 Verify Products in Frontend

After generation:

1. Start your dev server:
   ```bash
   npm run dev
   ```

2. Visit:
   - `/products` - See all products
   - `/products?category=men` - Filter by men
   - `/admin/products` - Admin view

3. Products should appear **instantly** with:
   - Real images
   - Correct prices
   - Working filters
   - No page reload needed

---

## 🐛 Troubleshooting

### "Cannot find category"
Make sure you have categories created first:
```sql
SELECT * FROM categories;
```

If empty, create them:
```sql
INSERT INTO categories (name, slug) VALUES 
  ('Men', 'men'),
  ('Women', 'women'),
  ('Accessories', 'accessories'),
  ('Footwear', 'footwear');
```

### "Permission denied" (SQL method)
Use the **Service Role Key** in your connection, or run from Supabase Dashboard SQL Editor.

### "No images loading"
Unsplash images may take time to load initially. Refresh the page if needed.

---

## 📁 Files

- `scripts/generateProducts.js` - Node.js generator
- `supabase/migrations/generate_sample_products.sql` - SQL generator
- `scripts/README.md` - This file

---

## ✅ Post-Generation Checklist

- [ ] Products visible on homepage
- [ ] Category filters working
- [ ] Images loading correctly
- [ ] Prices displaying with discounts
- [ ] Admin panel showing all products
- [ ] Search functionality working
- [ ] Product detail pages loading

---

**🎉 Your VASHTRAM store is now fully populated with 530 products!**
