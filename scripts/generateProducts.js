import { createClient } from '@supabase/supabase-js'
import { v4 as uuidv4 } from 'uuid'

// Supabase credentials
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'your-supabase-url'
const supabaseKey = process.env.VITE_SUPABASE_SERVICE_KEY || 'your-service-key'

const supabase = createClient(supabaseUrl, supabaseKey)

// Category structure with product counts
const categories = {
  men: {
    total: 120,
    subcategories: {
      'T-Shirts': { count: 30, priceMin: 399, priceMax: 999, keywords: ['men,tshirt', 'men,casual,tshirt', 'fashion,tshirt,male'] },
      'Shirts': { count: 30, priceMin: 699, priceMax: 1499, keywords: ['men,shirt,formal', 'men,casual,shirt', 'men,dress,shirt'] },
      'Jeans': { count: 30, priceMin: 999, priceMax: 2499, keywords: ['men,jeans', 'denim,jeans,male', 'fashion,jeans,men'] },
      'Ethnic Wear': { count: 30, priceMin: 1499, priceMax: 3999, keywords: ['men,kurta', 'men,ethnic,wear', 'indian,traditional,men'] }
    }
  },
  women: {
    total: 250,
    subcategories: {
      'Dresses': { count: 62, priceMin: 799, priceMax: 2999, keywords: ['women,dress', 'fashion,dress,female', 'party,dress,women'] },
      'Tops': { count: 63, priceMin: 399, priceMax: 1299, keywords: ['women,top', 'fashion,top,female', 'casual,top,women'] },
      'Kurtis': { count: 62, priceMin: 699, priceMax: 1999, keywords: ['women,kurti', 'indian,kurti', 'ethnic,kurti'] },
      'Sarees': { count: 63, priceMin: 999, priceMax: 4999, keywords: ['saree', 'indian,saree', 'traditional,saree'] }
    }
  },
  accessories: {
    total: 85,
    subcategories: {
      'Watches': { count: 21, priceMin: 999, priceMax: 4999, keywords: ['watch', 'wristwatch', 'fashion,watch'] },
      'Bags': { count: 22, priceMin: 799, priceMax: 2999, keywords: ['handbag', 'fashion,bag', 'purse'] },
      'Sunglasses': { count: 21, priceMin: 499, priceMax: 1999, keywords: ['sunglasses', 'fashion,sunglasses', 'shades'] },
      'Belts': { count: 21, priceMin: 299, priceMax: 999, keywords: ['belt', 'leather,belt', 'fashion,belt'] }
    }
  },
  footwear: {
    total: 75,
    subcategories: {
      'Sneakers': { count: 19, priceMin: 999, priceMax: 3999, keywords: ['sneakers', 'shoes,sneakers', 'casual,sneakers'] },
      'Formal Shoes': { count: 19, priceMin: 1499, priceMax: 4999, keywords: ['formal,shoes', 'black,shoes', 'leather,shoes'] },
      'Sandals': { count: 19, priceMin: 499, priceMax: 1999, keywords: ['sandals', 'fashion,sandals', 'summer,sandals'] },
      'Boots': { count: 18, priceMin: 1999, priceMax: 5999, keywords: ['boots', 'leather,boots', 'fashion,boots'] }
    }
  }
}

// Brand name generators
const brandPrefixes = ['Urban', 'Classic', 'Premium', 'Elite', 'Royal', 'Modern', 'Trendy', 'Luxury', 'Style', 'Fashion', 'Elegant', 'Chic', 'Vogue', 'Glamour', 'Essence']
const brandSuffixes = ['Collection', 'Line', 'Series', 'Edition', 'Studio', 'House', 'Store', 'Hub', 'Zone', 'World', 'Mart', 'Point', 'Corner', 'Shop', 'Store']

// Adjectives for products
const adjectives = ['Elegant', 'Stylish', 'Premium', 'Classic', 'Modern', 'Trendy', 'Designer', 'Luxury', 'Comfortable', 'Versatile', 'Sleek', 'Contemporary', 'Sophisticated', 'Chic', 'Fashionable', 'Dapper', 'Refined', 'Exquisite', 'Voguish', 'Polished']

// Title generators
const generateTitle = (category, subcategory, index) => {
  const prefix = brandPrefixes[Math.floor(Math.random() * brandPrefixes.length)]
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)]
  const suffix = brandSuffixes[Math.floor(Math.random() * brandSuffixes.length)]
  
  const titlePatterns = [
    `${prefix} ${adj} ${subcategory}`,
    `${adj} ${subcategory} ${suffix}`,
    `${prefix} ${subcategory} ${index + 1}`,
    `${adj} ${subcategory} - ${prefix} Edition`,
    `${subcategory} ${suffix} ${index + 1}`,
    `${prefix} ${subcategory} Pro`,
    `${adj} ${subcategory} Collection`,
    `${subcategory} by ${prefix}`
  ]
  
  return titlePatterns[Math.floor(Math.random() * titlePatterns.length)]
}

// Description generators
const generateDescription = (category, subcategory, title) => {
  const descPatterns = [
    `Experience ultimate comfort and style with this ${title.toLowerCase()}. Crafted with premium materials for a perfect fit that lasts all day.`,
    `Elevate your wardrobe with this stunning ${title.toLowerCase()}. Designed for the modern fashion enthusiast who values quality and elegance.`,
    `Make a statement with this ${title.toLowerCase()}. Featuring contemporary design and superior craftsmanship for the discerning buyer.`,
    `Discover the perfect blend of style and comfort with ${title}. Ideal for any occasion, this piece is a must-have addition to your collection.`,
    `Step out in confidence with this ${title.toLowerCase()}. Meticulously designed to complement your unique style and personality.`,
    `Upgrade your fashion game with this premium ${title.toLowerCase()}. Built to impress and designed to perfection for everyday wear.`,
    `Unleash your style potential with ${title}. This exquisite piece combines modern aesthetics with timeless elegance.`,
    `Indulge in luxury with this ${title.toLowerCase()}. Perfect for those who appreciate fine craftsmanship and attention to detail.`
  ]
  
  return descPatterns[Math.floor(Math.random() * descPatterns.length)]
}

// Generate random price within range
const generatePrice = (min, max) => {
  const price = Math.floor(Math.random() * (max - min + 1)) + min
  // Round to nearest 10 or 50
  return Math.round(price / 10) * 10
}

// Generate discount price (10-30% off)
const generateDiscountPrice = (price) => {
  const discountPercent = Math.floor(Math.random() * 21) + 10 // 10-30%
  return Math.round(price * (1 - discountPercent / 100) / 10) * 10
}

// Generate stock
const generateStock = () => Math.floor(Math.random() * 91) + 10 // 10-100

// Generate rating
const generateRating = () => (Math.random() * 1.5 + 3.5).toFixed(1) // 3.5-5.0

// Generate tags
const generateTags = () => {
  const allTags = ['New', 'Hot', 'Best Seller', 'Trending', 'Premium', 'Limited Edition', 'Popular', 'Exclusive']
  const numTags = Math.floor(Math.random() * 2) + 1 // 1-2 tags
  const tags = []
  
  // 10-15% chance of Best Seller
  if (Math.random() < 0.13) tags.push('Best Seller')
  
  // 20% chance of Trending
  if (Math.random() < 0.20) tags.push('Trending')
  
  // Always add New
  tags.push('New')
  
  return tags
}

// Generate unique Unsplash image URL
const generateImageUrl = (keywords, index) => {
  const keyword = keywords[Math.floor(Math.random() * keywords.length)]
  // Add randomization to ensure unique images
  const width = 600
  const height = 800
  const randomParam = `${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`
  return `https://source.unsplash.com/${width}x${height}/?${keyword}&sig=${randomParam}`
}

// Generate single product
const generateProduct = (categoryName, subcategoryName, subcategoryData, index, categoryId, subcategoryId) => {
  const title = generateTitle(categoryName, subcategoryName, index)
  const description = generateDescription(categoryName, subcategoryName, title)
  const price = generatePrice(subcategoryData.priceMin, subcategoryData.priceMax)
  const discountPrice = generateDiscountPrice(price)
  const stock = generateStock()
  const rating = generateRating()
  const tags = generateTags()
  const imageUrl = generateImageUrl(subcategoryData.keywords, index)
  
  return {
    id: uuidv4(),
    title,
    description,
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + index,
    price,
    discount_price: discountPrice,
    category_id: categoryId,
    subcategory_id: subcategoryId,
    images: [imageUrl],
    image_url: imageUrl,
    stock,
    rating,
    tags,
    is_active: true,
    is_featured: Math.random() < 0.15, // 15% featured
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
}

// Fetch category IDs from database
const fetchCategoryIds = async () => {
  const { data: categories, error } = await supabase
    .from('categories')
    .select('id, name, slug')
  
  if (error) {
    console.error('Error fetching categories:', error)
    return null
  }
  
  const categoryMap = {}
  categories.forEach(cat => {
    categoryMap[cat.slug] = cat.id
    categoryMap[cat.name.toLowerCase()] = cat.id
  })
  
  return categoryMap
}

// Main generation function
const generateAllProducts = async () => {
  console.log('🚀 Starting product generation...\n')
  
  // Fetch category IDs
  const categoryIds = await fetchCategoryIds()
  if (!categoryIds) {
    console.error('❌ Failed to fetch category IDs')
    return
  }
  
  console.log('📋 Category IDs fetched:', categoryIds)
  
  const allProducts = []
  let totalGenerated = 0
  
  // Generate products for each category
  for (const [categoryName, categoryData] of Object.entries(categories)) {
    console.log(`\n📦 Generating ${categoryData.total} products for ${categoryName.toUpperCase()}...`)
    
    const categoryId = categoryIds[categoryName] || categoryIds[categoryName.toLowerCase()]
    if (!categoryId) {
      console.error(`❌ Category ID not found for ${categoryName}`)
      continue
    }
    
    let subcategoryIndex = 0
    for (const [subcategoryName, subcategoryData] of Object.entries(categoryData.subcategories)) {
      console.log(`  └─ ${subcategoryName}: ${subcategoryData.count} products`)
      
      for (let i = 0; i < subcategoryData.count; i++) {
        const product = generateProduct(
          categoryName,
          subcategoryName,
          subcategoryData,
          subcategoryIndex++,
          categoryId,
          null // subcategory_id - can be added if you have subcategories table
        )
        allProducts.push(product)
        totalGenerated++
      }
    }
  }
  
  console.log(`\n✅ Generated ${totalGenerated} products`)
  console.log('📊 Summary:')
  console.log(`   Men: ${categories.men.total}`)
  console.log(`   Women: ${categories.women.total}`)
  console.log(`   Accessories: ${categories.accessories.total}`)
  console.log(`   Footwear: ${categories.footwear.total}`)
  
  return allProducts
}

// Batch insert products into Supabase
const insertProducts = async (products, batchSize = 50) => {
  console.log(`\n💾 Inserting ${products.length} products into Supabase...`)
  
  let inserted = 0
  let failed = 0
  const errors = []
  
  for (let i = 0; i < products.length; i += batchSize) {
    const batch = products.slice(i, i + batchSize)
    
    try {
      const { data, error } = await supabase
        .from('products')
        .insert(batch)
        .select()
      
      if (error) {
        console.error(`❌ Batch ${Math.floor(i / batchSize) + 1} failed:`, error.message)
        failed += batch.length
        errors.push(error)
      } else {
        inserted += data.length
        process.stdout.write(`\r   Progress: ${inserted}/${products.length} products inserted`)
      }
    } catch (err) {
      console.error(`❌ Batch ${Math.floor(i / batchSize) + 1} error:`, err.message)
      failed += batch.length
      errors.push(err)
    }
    
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  
  console.log(`\n\n✅ Insertion complete!`)
  console.log(`   Inserted: ${inserted}`)
  console.log(`   Failed: ${failed}`)
  
  if (errors.length > 0) {
    console.log(`\n⚠️  ${errors.length} errors occurred`)
  }
  
  return { inserted, failed }
}

// Clear existing products (optional)
const clearExistingProducts = async () => {
  console.log('🧹 Clearing existing products...')
  const { error } = await supabase
    .from('products')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000') // Delete all
  
  if (error) {
    console.error('❌ Error clearing products:', error)
    return false
  }
  
  console.log('✅ Existing products cleared')
  return true
}

// Main execution
const main = async () => {
  try {
    console.log('╔════════════════════════════════════════════════════════╗')
    console.log('║     VASHTRAM PRODUCT GENERATOR                         ║')
    console.log('║     Auto-generating 530 unique products                ║')
    console.log('╚════════════════════════════════════════════════════════╝\n')
    
    // Optional: Clear existing products
    // await clearExistingProducts()
    
    // Generate all products
    const products = await generateAllProducts()
    
    if (products.length === 0) {
      console.error('❌ No products generated')
      return
    }
    
    // Show sample products
    console.log('\n📦 Sample products:')
    products.slice(0, 3).forEach((p, i) => {
      console.log(`   ${i + 1}. ${p.title}`)
      console.log(`      Price: ₹${p.price} → ₹${p.discount_price} | Rating: ${p.rating}⭐ | Stock: ${p.stock}`)
      console.log(`      Tags: ${p.tags.join(', ')}`)
    })
    
    // Confirm before insert
    console.log('\n⚡ Ready to insert into Supabase')
    console.log('   Run with: node generateProducts.js --insert')
    
    // Check for --insert flag
    if (process.argv.includes('--insert')) {
      const { inserted, failed } = await insertProducts(products)
      console.log(`\n🎉 Done! ${inserted} products added to your store.`)
    } else {
      console.log('\n💡 To insert products, run:')
      console.log('   node scripts/generateProducts.js --insert')
    }
    
  } catch (error) {
    console.error('❌ Fatal error:', error)
    process.exit(1)
  }
}

// Export for use as module
export { generateAllProducts, insertProducts }

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}
