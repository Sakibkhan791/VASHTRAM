import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, ShoppingBag, AlertCircle, Sparkles, Truck, Shield, Heart } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { logSupabaseError } from '../lib/supabaseHelpers'

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [trendingProducts, setTrendingProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .limit(8)

      if (productsError) {
        logSupabaseError('Home - Fetch Products', productsError)
        setError(productsError.message)
        setIsLoading(false)
        return
      }

      const { data: cats, error: catsError } = await supabase
        .from('categories')
        .select('*')
        .limit(6)

      if (catsError) {
        logSupabaseError('Home - Fetch Categories', catsError)
      }

      setFeaturedProducts(products?.slice(0, 4) || [])
      setTrendingProducts(products?.slice(4, 8) || [])
      setCategories(cats || [])
    } catch (err) {
      console.error('Unexpected error:', err)
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: [0.4, 0, 0.2, 1] }
    }
  }

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: [0.4, 0, 0.2, 1] }
    }
  }

  return (
    <div className="min-h-screen">
      {/* HERO SECTION - Full Screen */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image with Dark Overlay */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920&q=80')] bg-cover bg-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-black/80" />
        </div>
        
        {/* Hero Content */}
        <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="mb-6"
          >
            <span className="inline-block px-4 py-2 glass rounded-full text-gold text-sm tracking-[0.3em] uppercase">
              New Collection 2024
            </span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="text-6xl md:text-8xl lg:text-9xl font-display font-bold text-white mb-6 leading-tight"
          >
            Define Your
            <span className="block gold-gradient-text">Style</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="text-lg md:text-xl text-white/70 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Premium fashion curated for modern India. Discover timeless elegance crafted for those who appreciate the extraordinary.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.7 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/products">
              <button className="btn-primary px-10 py-4 text-lg inline-flex items-center space-x-3">
                <span>Shop Now</span>
                <ArrowRight size={20} />
              </button>
            </Link>
            <Link to="/products">
              <button className="btn-outline px-10 py-4 text-lg">
                Explore Collection
              </button>
            </Link>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <div className="w-6 h-10 border-2 border-gold/30 rounded-full flex justify-center pt-2">
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1 h-3 bg-gold rounded-full"
            />
          </div>
        </motion.div>
      </section>

      {/* Error Display */}
      {error && (
        <section className="py-10 px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/10 border border-red-500/30 rounded-lg p-6"
            >
              <div className="flex items-start space-x-4">
                <AlertCircle className="text-red-400 flex-shrink-0 mt-1" size={24} />
                <div>
                  <h3 className="text-red-400 font-semibold mb-2">Database Connection Error</h3>
                  <p className="text-white/60 text-sm mb-4">{error}</p>
                  <div className="bg-black/50 rounded p-4 text-xs text-white/40 font-mono">
                    <p className="mb-2">💡 Possible causes:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Products table doesn't exist in Supabase</li>
                      <li>RLS (Row Level Security) policies blocking access</li>
                      <li>API key doesn't have read permissions</li>
                    </ul>
                    <p className="mt-3">🔧 Run the SQL schema in your Supabase SQL Editor:</p>
                    <code className="text-gold block mt-1">supabase/schema.sql</code>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* CATEGORY SECTION */}
      <section className="section-premium px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <span className="text-gold text-sm tracking-[0.3em] uppercase mb-4 block">Collections</span>
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-4">
              Shop by Category
            </h2>
            <p className="text-white/60 text-lg max-w-2xl mx-auto">
              Explore our curated collections designed for every occasion
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {categories.slice(0, 6).map((category, index) => (
              <motion.div key={category.id} variants={itemVariants}>
                <Link to={`/products?category=${category.slug}`}>
                  <div className="premium-card aspect-[4/5] relative overflow-hidden group cursor-pointer">
                    <div className="absolute inset-0 bg-gradient-to-br from-gold/20 to-black/60" />
                    <div className="dark-overlay" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-10">
                      <motion.h3
                        className="text-2xl md:text-3xl font-display font-bold text-white mb-2 group-hover:text-gold transition-colors duration-300"
                      >
                        {category.name}
                      </motion.h3>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileHover={{ opacity: 1, y: 0 }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      >
                        <span className="text-gold text-sm tracking-wider uppercase">Explore →</span>
                      </motion.div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* TRUST / BRAND SECTION */}
      <section className="section-premium px-6 lg:px-8 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <span className="text-gold text-sm tracking-[0.3em] uppercase mb-4 block">Why Vashtram</span>
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-4">
              The Vashtram Difference
            </h2>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              {
                icon: Sparkles,
                title: 'Premium Quality',
                description: 'Handpicked materials and expert craftsmanship for lasting elegance'
              },
              {
                icon: Truck,
                title: 'Fast Delivery',
                description: 'Express shipping across India with real-time tracking'
              },
              {
                icon: Shield,
                title: 'Easy Returns',
                description: 'Hassle-free 30-day returns with no questions asked'
              }
            ].map((feature, index) => (
              <motion.div key={index} variants={itemVariants}>
                <div className="premium-card p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gold/10 flex items-center justify-center">
                    <feature.icon className="text-gold" size={32} />
                  </div>
                  <h3 className="text-xl font-display font-semibold text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-white/60 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FEATURED PRODUCTS SECTION */}
      <section className="section-premium px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="flex flex-col md:flex-row md:items-end md:justify-between mb-16 gap-4"
          >
            <div>
              <span className="text-gold text-sm tracking-[0.3em] uppercase mb-4 block">Curated</span>
              <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-2">
                Featured Products
              </h2>
              <p className="text-white/60 text-lg">Handpicked for the discerning</p>
            </div>
            <Link to="/products" className="inline-flex items-center space-x-2 text-gold hover:text-gold-light transition-colors group">
              <span className="text-lg">View All</span>
              <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
            </Link>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {featuredProducts.map((product) => (
              <motion.div key={product.id} variants={itemVariants}>
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* TRENDING SECTION */}
      <section className="section-premium px-6 lg:px-8 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <span className="text-gold text-sm tracking-[0.3em] uppercase mb-4 block">Popular</span>
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-4">
              Trending Now
            </h2>
            <p className="text-white/60 text-lg max-w-2xl mx-auto">
              Most loved by our customers this season
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {trendingProducts.map((product) => (
              <motion.div key={product.id} variants={itemVariants}>
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  )
}

function ProductCard({ product }) {
  const imageUrl = product.images?.[0] || 'https://via.placeholder.com/400x500'
  
  return (
    <Link to={`/product/${product.id}`}>
      <motion.div
        whileHover={{ y: -12 }}
        className="group"
      >
        <div className="premium-card overflow-hidden">
          <div className="aspect-[4/5] relative img-zoom-container">
            <img
              src={imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.discount_price && (
              <div className="absolute top-4 left-4 bg-gold text-black px-3 py-1 text-sm font-semibold rounded-full">
                Sale
              </div>
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <button className="bg-gold text-black px-6 py-3 rounded-full font-semibold transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                Quick View
              </button>
            </div>
          </div>
          <div className="p-6">
            <h4 className="text-white font-medium text-lg mb-2 truncate">{product.name}</h4>
            <div className="flex items-center space-x-3">
              <span className="text-gold font-semibold text-xl">
                ₹{product.discount_price || product.price}
              </span>
              {product.discount_price && (
                <span className="text-white/40 line-through">
                  ₹{product.price}
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  )
}
