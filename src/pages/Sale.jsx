import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Tag, Percent, ShoppingBag, Heart } from 'lucide-react'
import { supabase } from '../lib/supabase'

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.6, ease: [0.4, 0, 0.2, 1] }
  }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] }
  }
}

// Glass Card Component
const GlassCard = ({ children, className = '' }) => (
  <div className={`backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-2xl ${className}`}>
    {children}
  </div>
)

export default function Sale() {
  const [saleProducts, setSaleProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchSaleProducts()
  }, [])

  const fetchSaleProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .gt('discount_percent', 0)
        .eq('is_active', true)
        .order('discount_percent', { ascending: false })

      if (error) {
        console.error('Error fetching sale products:', error)
        return
      }

      setSaleProducts(data || [])
    } catch (err) {
      console.error('Unexpected error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <section className="relative py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.div 
              variants={fadeInUp}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-red-500/20 border border-red-500/30 mb-6"
            >
              <Tag className="w-4 h-4 text-red-400" />
              <span className="text-red-400 text-sm font-medium tracking-wider">LIMITED TIME OFFERS</span>
            </motion.div>
            
            <motion.h1 
              variants={fadeInUp}
              className="text-5xl md:text-6xl lg:text-7xl font-display font-bold text-white mb-6"
            >
              Sale <span className="text-red-400">Collection</span>
            </motion.h1>
            
            <motion.p 
              variants={fadeInUp}
              className="text-white/70 text-lg max-w-2xl mx-auto"
            >
              Up to 50% off on premium fashion pieces. Grab your favorites before they are gone!
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Sale Stats */}
      <section className="py-12 px-6 border-y border-white/10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {[
              { value: '50%', label: 'Max Discount' },
              { value: '200+', label: 'Items on Sale' },
              { value: '48h', label: 'Flash Sale' },
              { value: 'Free', label: 'Shipping' },
            ].map((stat, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="text-center"
              >
                <div className="text-3xl md:text-4xl font-bold text-red-400 mb-2">{stat.value}</div>
                <div className="text-white/60 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <GlassCard key={i} className="aspect-square animate-pulse bg-white/5" />
              ))}
            </div>
          ) : saleProducts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20"
            >
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-white/5 flex items-center justify-center">
                <Percent className="w-12 h-12 text-white/40" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-4">No Sale Items Available</h2>
              <p className="text-white/60 mb-8">Check back later for amazing deals!</p>
              <Link
                to="/products"
                className="inline-flex items-center px-6 py-3 bg-gold/20 text-gold rounded-full hover:bg-gold hover:text-black transition-all duration-300"
              >
                <ShoppingBag className="w-5 h-5 mr-2" />
                Browse All Products
              </Link>
            </motion.div>
          ) : (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={staggerContainer}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            >
              {saleProducts.map((product) => (
                <motion.div
                  key={product.id}
                  variants={scaleIn}
                  whileHover={{ y: -10 }}
                  className="group"
                >
                  <Link to={`/product/${product.id}`}>
                    <GlassCard className="overflow-hidden">
                      <div className="relative aspect-square overflow-hidden">
                        <img
                          src={product.image_url || 'https://via.placeholder.com/400'}
                          alt={product.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        {product.discount_percent > 0 && (
                          <div className="absolute top-3 left-3 px-3 py-1 bg-red-500 text-white text-xs font-semibold rounded-full">
                            -{product.discount_percent}% OFF
                          </div>
                        )}
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Heart className="w-5 h-5 text-white" />
                        </motion.button>
                      </div>
                      
                      <div className="p-4">
                        <h3 className="text-white font-semibold mb-1 truncate">{product.name}</h3>
                        <p className="text-white/60 text-sm mb-3 line-clamp-1">{product.category}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="text-red-400 font-bold">₹{product.price}</span>
                            {product.original_price > product.price && (
                              <span className="text-white/40 line-through text-sm">₹{product.original_price}</span>
                            )}
                          </div>
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center group-hover:bg-gold group-hover:text-black transition-colors"
                          >
                            <ShoppingBag className="w-4 h-4" />
                          </motion.div>
                        </div>
                      </div>
                    </GlassCard>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 border-t border-white/10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
              Do not Miss Out on These Deals!
            </h2>
            <p className="text-white/60 mb-8 max-w-xl mx-auto">
              Our sale items sell out fast. Browse our full collection to find your perfect style.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-gold to-gold-light text-black font-semibold rounded-full hover:shadow-lg hover:shadow-gold/30 transition-all duration-300"
            >
              <span>Shop All Products</span>
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
