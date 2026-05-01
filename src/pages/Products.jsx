import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Filter, ChevronDown, Heart, ShoppingBag } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useCartStore } from '../stores/cartStore'

export default function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '')
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  const [sortBy, setSortBy] = useState('newest')
  const addItem = useCartStore(state => state.addItem)

  useEffect(() => {
    fetchData()
  }, [selectedCategory, sortBy])

  const fetchData = async () => {
    try {
      setLoading(true)
      
      let query = supabase
        .from('products')
        .select('*')
        .eq('is_active', true)

      if (selectedCategory) {
        const { data: catData } = await supabase
          .from('categories')
          .select('id')
          .eq('slug', selectedCategory)
          .maybeSingle()
        
        if (catData) {
          query = query.eq('category_id', catData.id)
        }
      }

      if (sortBy === 'price-low') {
        query = query.order('price', { ascending: true })
      } else if (sortBy === 'price-high') {
        query = query.order('price', { ascending: false })
      } else {
        query = query.order('created_at', { ascending: false })
      }

      const { data: productsData } = await query
      const { data: categoriesData } = await supabase.from('categories').select('*')

      setProducts(productsData || [])
      setCategories(categoriesData || [])
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleCategoryChange = (slug) => {
    setSelectedCategory(slug)
    if (slug) {
      setSearchParams({ category: slug })
    } else {
      setSearchParams({})
    }
  }

  return (
    <div className="min-h-screen bg-black pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
            Our Collection
          </h1>
          <p className="text-white/60">Discover luxury fashion pieces curated for you</p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:w-64 flex-shrink-0"
          >
            <div className="bg-white/5 rounded-lg p-6 border border-gold/10">
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40" size={18} />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => {
                    const query = e.target.value
                    setSearchQuery(query)
                    const params = new URLSearchParams(searchParams)
                    if (query) {
                      params.set('search', query)
                    } else {
                      params.delete('search')
                    }
                    setSearchParams(params)
                  }}
                  className="w-full bg-black border border-gold/20 rounded-lg pl-10 pr-4 py-2 text-white placeholder-white/40 focus:border-gold focus:outline-none transition-colors"
                />
              </div>

              <div className="mb-6">
                <h4 className="text-gold font-semibold mb-4 flex items-center">
                  <Filter size={18} className="mr-2" />
                  Categories
                </h4>
                <div className="space-y-2">
                  <button
                    onClick={() => handleCategoryChange('')}
                    className={`w-full text-left px-3 py-2 rounded transition-colors ${
                      selectedCategory === '' ? 'bg-gold/20 text-gold' : 'text-white/70 hover:text-white'
                    }`}
                  >
                    All Products
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => handleCategoryChange(category.slug)}
                      className={`w-full text-left px-3 py-2 rounded transition-colors ${
                        selectedCategory === category.slug ? 'bg-gold/20 text-gold' : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-gold font-semibold mb-4">Sort By</h4>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full bg-black border border-gold/20 rounded-lg px-3 py-2 text-white focus:border-gold focus:outline-none"
                >
                  <option value="newest">Newest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          </motion.div>

          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white/5 rounded-lg h-96 animate-pulse" />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-white/60 text-lg">No products found</p>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filteredProducts.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <ProductCard product={product} onAddToCart={() => addItem(product)} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function ProductCard({ product, onAddToCart }) {
  const [isHovered, setIsHovered] = useState(false)
  const imageUrl = product.images?.[0] || 'https://via.placeholder.com/400x500'

  return (
    <div
      className="group bg-white/5 rounded-lg overflow-hidden border border-gold/10 hover:border-gold/30 transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/product/${product.id}`}>
        <div className="aspect-[4/5] relative overflow-hidden">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {product.discount_price && (
            <div className="absolute top-4 left-4 bg-gold text-black px-3 py-1 text-sm font-semibold rounded">
              Sale
            </div>
          )}
        </div>
      </Link>
      <div className="p-4">
        <Link to={`/product/${product.id}`}>
          <h4 className="text-white font-medium truncate hover:text-gold transition-colors">
            {product.name}
          </h4>
        </Link>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center space-x-2">
            <span className="text-gold font-semibold">
              ₹{product.discount_price || product.price}
            </span>
            {product.discount_price && (
              <span className="text-white/40 line-through text-sm">
                ₹{product.price}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button className="p-2 text-white/60 hover:text-gold transition-colors">
              <Heart size={18} />
            </button>
            <button
              onClick={onAddToCart}
              className="p-2 bg-gold text-black rounded hover:bg-gold-light transition-colors"
            >
              <ShoppingBag size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
