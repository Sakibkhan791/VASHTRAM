import { useEffect, useState, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { ArrowRight, ShoppingBag, AlertCircle, Sparkles, Truck, Shield, Heart, Star, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { logSupabaseError } from '../lib/supabaseHelpers'
import Shirt3D from '../components/Shirt3D'

// Animation Variants
const fadeInUp = {
  hidden: { opacity: 0, y: 60 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.8, ease: [0.4, 0, 0.2, 1] }
  }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2
    }
  }
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: [0.4, 0, 0.2, 1] }
  }
}

// Particle Background Component
const ParticleBackground = () => {
  const canvasRef = useRef(null)
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    let animationId
    let particles = []
    
    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)
    
    // Create particles
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.5,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        opacity: Math.random() * 0.5 + 0.2
      })
    }
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      particles.forEach(particle => {
        particle.x += particle.speedX
        particle.y += particle.speedY
        
        if (particle.x < 0 || particle.x > canvas.width) particle.speedX *= -1
        if (particle.y < 0 || particle.y > canvas.height) particle.speedY *= -1
        
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(212, 175, 55, ${particle.opacity})`
        ctx.fill()
      })
      
      // Draw connections
      particles.forEach((p1, i) => {
        particles.slice(i + 1).forEach(p2 => {
          const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y)
          if (dist < 100) {
            ctx.beginPath()
            ctx.moveTo(p1.x, p1.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.strokeStyle = `rgba(212, 175, 55, ${0.1 * (1 - dist / 100)})`
            ctx.stroke()
          }
        })
      })
      
      animationId = requestAnimationFrame(animate)
    }
    
    animate()
    
    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationId)
    }
  }, [])
  
  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ opacity: 0.6 }}
    />
  )
}

// Floating Glow Orb
const GlowOrb = ({ className }) => (
  <motion.div
    className={`absolute rounded-full blur-3xl pointer-events-none ${className}`}
    animate={{
      x: [0, 30, 0],
      y: [0, -20, 0],
      scale: [1, 1.1, 1],
    }}
    transition={{
      duration: 8,
      repeat: Infinity,
      ease: "easeInOut"
    }}
  />
)

// Glass Card Component
const GlassCard = ({ children, className = '' }) => (
  <div className={`backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-2xl ${className}`}>
    {children}
  </div>
)

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [trendingProducts, setTrendingProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const mousePosition = useRef({ x: 0, y: 0 })
  const containerRef = useRef(null)
  
  const { scrollYProgress } = useScroll()
  const heroY = useTransform(scrollYProgress, [0, 0.5], [0, 150])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0])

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

  const handleMouseMove = useCallback((e) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      mousePosition.current = {
        x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
        y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
      }
    }
  }, [])

  return (
    <div ref={containerRef} onMouseMove={handleMouseMove} className="min-h-screen bg-black overflow-x-hidden">
      {/* HERO SECTION */}
      <motion.section 
        className="relative min-h-screen flex items-center overflow-hidden"
        style={{ y: heroY, opacity: heroOpacity }}
      >
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-zinc-900 to-black" />
        <ParticleBackground />
        <GlowOrb className="w-[600px] h-[600px] bg-gold/20 -top-32 -left-32" />
        <GlowOrb className="w-[500px] h-[500px] bg-gold/15 bottom-0 right-0" />
        
        {/* Content Grid */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text Content */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="space-y-8"
            >
              <motion.div variants={fadeInUp} className="space-y-4">
                <motion.div 
                  className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-gold/10 border border-gold/30"
                  whileHover={{ scale: 1.05 }}
                >
                  <Sparkles className="w-4 h-4 text-gold" />
                  <span className="text-gold text-sm font-medium tracking-wider">PREMIUM COLLECTION 2024</span>
                </motion.div>
                
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold text-white leading-tight">
                  Elevate Your{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold to-gold-light">
                    Style
                  </span>
                </h1>
                
                <p className="text-lg md:text-xl text-white/70 max-w-xl leading-relaxed">
                  Premium Fashion for Modern You. Discover our curated collection of luxury fashion pieces.
                </p>
              </motion.div>

              <motion.div variants={fadeInUp} className="flex flex-wrap gap-4">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(212, 175, 55, 0.4)' }}
                  whileTap={{ scale: 0.95 }}
                  className="group px-8 py-4 bg-gradient-to-r from-gold to-gold-light text-black font-semibold rounded-full flex items-center space-x-2 shadow-lg shadow-gold/20"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>Shop Now</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.1)' }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 border border-white/30 text-white font-semibold rounded-full backdrop-blur-sm flex items-center space-x-2"
                >
                  <span>Explore Collection</span>
                </motion.button>
              </motion.div>

              {/* Stats */}
              <motion.div variants={fadeInUp} className="flex gap-8 pt-8 border-t border-white/10">
                {[
                  { value: '50K+', label: 'Happy Customers' },
                  { value: '1000+', label: 'Premium Products' },
                  { value: '4.9', label: 'Rating' },
                ].map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl md:text-3xl font-bold text-gold">{stat.value}</div>
                    <div className="text-sm text-white/60">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right: 3D Shirt */}
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="relative h-[400px] md:h-[500px] lg:h-[600px]"
            >
              <GlassCard className="absolute inset-0 overflow-hidden">
                <Shirt3D mousePosition={mousePosition} />
              </GlassCard>
              
              {/* Floating Badge */}
              <motion.div
                className="absolute -bottom-4 -left-4 md:bottom-8 md:left-0"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <GlassCard className="px-6 py-4 flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
                    <Star className="w-6 h-6 text-gold" />
                  </div>
                  <div>
                    <div className="text-white font-semibold">Premium Quality</div>
                    <div className="text-white/60 text-sm">Handcrafted Designs</div>
                  </div>
                </GlassCard>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
            <motion.div className="w-1.5 h-3 bg-gold rounded-full" />
          </div>
        </motion.div>
      </motion.section>

      {/* FEATURED CATEGORIES */}
      <section className="relative py-24 px-6 lg:px-12">
        <GlowOrb className="w-[400px] h-[400px] bg-gold/10 top-0 left-1/4" />
        
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
              Shop by <span className="text-gold">Category</span>
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-white/60 text-lg max-w-2xl mx-auto">
              Explore our carefully curated collections for every style
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-8"
          >
            {[
              { name: 'Men', image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&q=80', count: '250+' },
              { name: 'Women', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=80', count: '350+' },
              { name: 'Kids', image: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=600&q=80', count: '150+' },
            ].map((category, index) => (
              <motion.div
                key={index}
                variants={scaleIn}
                whileHover={{ y: -10 }}
                className="group cursor-pointer"
              >
                <GlassCard className="overflow-hidden h-80 relative">
                  <div className="absolute inset-0">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                  </div>
                  
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-2xl font-bold text-white mb-2">{category.name}</h3>
                    <div className="flex items-center justify-between">
                      <span className="text-white/70">{category.count} Products</span>
                      <motion.div
                        className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center group-hover:bg-gold/40 transition-colors"
                        whileHover={{ scale: 1.1 }}
                      >
                        <ArrowRight className="w-5 h-5 text-gold" />
                      </motion.div>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      <section className="relative py-24 px-6 lg:px-12 bg-gradient-to-b from-transparent via-zinc-950 to-black">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="flex justify-between items-end mb-16"
          >
            <div>
              <motion.h2 variants={fadeInUp} className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
                Trending <span className="text-gold">Now</span>
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-white/60 text-lg">
                Discover what's hot this season
              </motion.p>
            </div>
            
            <motion.button
              variants={fadeInUp}
              whileHover={{ x: 5 }}
              className="hidden md:flex items-center space-x-2 text-gold hover:text-gold-light transition-colors"
            >
              <span>View All</span>
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {trendingProducts.length > 0 ? trendingProducts.map((product, index) => (
              <motion.div
                key={product.id}
                variants={scaleIn}
                whileHover={{ y: -10 }}
                className="group"
              >
                <GlassCard className="overflow-hidden">
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={product.image_url || 'https://via.placeholder.com/400'}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    {product.discount_percent > 0 && (
                      <div className="absolute top-3 left-3 px-3 py-1 bg-red-500 text-white text-xs font-semibold rounded-full">
                        -{product.discount_percent}%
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
                        <span className="text-gold font-bold">₹{product.price}</span>
                        {product.original_price > product.price && (
                          <span className="text-white/40 line-through text-sm">₹{product.original_price}</span>
                        )}
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center group-hover:bg-gold group-hover:text-black transition-colors"
                      >
                        <ShoppingBag className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            )) : (
              // Placeholder products if no data
              [1, 2, 3, 4].map((i) => (
                <motion.div key={i} variants={scaleIn}>
                  <GlassCard className="aspect-square animate-pulse bg-white/5" />
                </motion.div>
              ))
            )}
          </motion.div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="relative py-24 px-6 lg:px-12 overflow-hidden">
        <GlowOrb className="w-[500px] h-[500px] bg-gold/10 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
        
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
              Why <span className="text-gold">Choose Us</span>
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-white/60 text-lg max-w-2xl mx-auto">
              Experience premium shopping with unmatched quality and service
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-8"
          >
            {[
              { 
                icon: Shield, 
                title: 'Premium Quality', 
                description: 'Every product is crafted with attention to detail using the finest materials.' 
              },
              { 
                icon: Truck, 
                title: 'Fast Delivery', 
                description: 'Free express shipping on all orders. Get your items within 2-3 business days.' 
              },
              { 
                icon: Heart, 
                title: 'Easy Returns', 
                description: 'Not satisfied? Return within 30 days for a full refund, no questions asked.' 
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                whileHover={{ y: -5, scale: 1.02 }}
                className="group"
              >
                <GlassCard className="p-8 h-full text-center relative overflow-hidden">
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-br from-gold/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                  
                  <div className="relative z-10">
                    <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gold/10 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                      <feature.icon className="w-8 h-8 text-gold" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                    <p className="text-white/60 leading-relaxed">{feature.description}</p>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* NEWSLETTER CTA */}
      <section className="relative py-24 px-6 lg:px-12">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <GlassCard className="p-8 md:p-12 text-center relative overflow-hidden">
              <GlowOrb className="w-[300px] h-[300px] bg-gold/20 -top-32 -right-32" />
              
              <div className="relative z-10">
                <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
                  Join the <span className="text-gold">VASHTRAM</span> Family
                </h2>
                <p className="text-white/60 mb-8 max-w-xl mx-auto">
                  Subscribe to get exclusive offers, early access to new collections, and styling tips.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="flex-1 px-6 py-4 bg-white/5 border border-white/20 rounded-full text-white placeholder-white/40 focus:outline-none focus:border-gold transition-colors"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(212, 175, 55, 0.4)' }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-gradient-to-r from-gold to-gold-light text-black font-semibold rounded-full"
                  >
                    Subscribe
                  </motion.button>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
