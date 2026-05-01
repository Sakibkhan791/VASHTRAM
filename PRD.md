1. PRODUCT OVERVIEW

Project Name: VASHTRAM
Type: Luxury Fashion E-commerce
Theme: Black + Gold (Premium, Minimal, Clean)
Goal: High-end smooth UI + powerful admin control
Stack:

Backend: Supabase (Auth + DB + Storage + Edge Functions)
Frontend: React + Vite + Tailwind
State: Context API / Zustand
Animations: Framer Motion
⚙️ 2. BACKEND (FIRST PRIORITY)
🔐 AUTH SYSTEM (Supabase Auth)
Roles:
admin
user
Features:
Email/Password Login
Google Login (optional)
JWT based session
Role-based access
🗄️ DATABASE SCHEMA (Supabase)
🧾 USERS TABLE
id (uuid)
name
email
role (admin/user)
created_at
🛍️ PRODUCTS TABLE
id
title
description
price
discount_price
category_id
images (array)
stock
is_active
created_at
📂 CATEGORIES TABLE
id
name
slug
created_at
🧾 ORDERS TABLE
id
user_id
total_amount
status (pending, shipped, delivered)
payment_status
created_at
🛒 ORDER_ITEMS
id
order_id
product_id
quantity
price
❤️ WISHLIST
id
user_id
product_id
🛒 CART
id
user_id
product_id
quantity
🔥 API FUNCTIONS (Supabase Edge Functions)
USER SIDE:
Get Products
Filter/Search
Add to Cart
Place Order
Add Wishlist
ADMIN SIDE:
Create Product
Edit/Delete Product
Manage Orders
Manage Users
Manage Categories
🔐 RLS (IMPORTANT)
Users only access their data
Admin can access everything
🎯 3. ADMIN PANEL (FULL CONTROL SYSTEM)
👑 Admin Dashboard Features
📊 Dashboard:
Total Orders
Total Revenue
Users Count
Recent Orders
🛍️ Product Management:
Add / Edit / Delete
Upload multiple images
Stock control
Toggle Active/Inactive
📦 Orders:
View all orders
Change status
Track payments
👥 Users:
View users
Block / Delete user
📂 Categories:
Add/Edit/Delete categories
⚙️ Settings:
Website name
Theme toggle (optional future)
🎨 4. FRONTEND UI/UX (NO OVERLAP, CLEAN)
🧱 GLOBAL UI RULES
Use consistent spacing (padding 24px+)
No element overlap
Responsive grid system
Smooth transitions only (no flicker)
Use overflow-hidden carefully
🎬 LANDING PAGE (MOST IMPORTANT)
🔥 HERO SECTION
Full screen black background
Center text:
VASHTRAM
✨ Animation:
Fade + Scale + Glow
Gold gradient text
Smooth entry (1.5s ease)
CTA Buttons:
Shop Now (gold outline)
Explore Collection
Scroll Effect:
Parallax or fade-in sections
🛍️ HOME PAGE
Featured Products (grid)
Categories section
Trending products
Smooth hover animations
🛒 PRODUCT PAGE
Large image preview
Zoom on hover
Add to cart
Wishlist button
Clean spacing
🧾 CART PAGE
Product list
Quantity update
Total price
Checkout button
💳 CHECKOUT PAGE
Address form
Payment (dummy or Razorpay optional)
Order summary
👤 USER DASHBOARD
Orders history
Wishlist
Profile edit
🎛️ 5. UI DESIGN SYSTEM
🎨 COLORS:
Black: #000000
Gold: #D4AF37
White: #FFFFFF
🔤 FONTS:
Headings: Playfair Display
Body: Inter / Poppins
🧩 COMPONENTS
Navbar (fixed, no overlap)
Footer
Product Cards
Buttons (rounded + gold hover)
Modals (centered, smooth)
🚫 6. ANTI-BUG SYSTEM
❌ NO:
Overlapping elements
Flickering UI
Layout shifts
✅ MUST:
Proper z-index layering
Flex/Grid only (no random absolute)
Responsive tested
🧠 7. WINDSURF MASTER PROMPT

Use this directly in Windsurf:

Build a full-stack luxury eCommerce website named VASHTRAM.

Step 1: Backend (Supabase first)
- Setup Supabase Auth with roles (admin, user)
- Create tables: users, products, categories, orders, order_items, wishlist, cart
- Enable RLS (admin full access, user limited)
- Create API functions for CRUD operations

Step 2: Admin Panel
- Dashboard with analytics
- Product CRUD
- Order management
- User management
- Category management

Step 3: Frontend (React + Tailwind)
- Black + Gold luxury theme
- Fully responsive, no overlap
- Smooth animations using Framer Motion

Landing Page:
- Fullscreen hero
- Big animated “VASHTRAM” text (center)
- Gold glow + smooth fade animation
- CTA buttons

Pages:
- Home
- Product listing
- Product details
- Cart
- Checkout
- User dashboard

UI Rules:
- No overlapping elements
- Clean spacing
- Smooth transitions (no flicker)
- Use grid/flex layouts only

Extra:
- Admin controls everything
- Fast loading
- Premium look like luxury brand website