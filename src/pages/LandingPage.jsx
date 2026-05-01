import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Star, Heart, Instagram, Twitter, Facebook, Linkedin, Mail, Phone, MapPin, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function LandingPage() {
  const [isLoaded, setIsLoaded] = useState(false)
  const [siteSettings, setSiteSettings] = useState({
    contact_email: 'hello@vashtram.com',
    contact_phone: '+91 98765 43210',
    contact_address: 'Mumbai, India',
    facebook_url: '',
    instagram_url: '',
    twitter_url: '',
    linkedin_url: ''
  })
  const { scrollY } = useScroll()
  const heroOpacity = useTransform(scrollY, [0, 500], [1, 0])
  const heroScale = useTransform(scrollY, [0, 500], [1, 1.1])

  useEffect(() => {
    setIsLoaded(true)
    fetchSiteSettings()
    fetchBestSellers()
  }, [])

  const fetchBestSellers = async () => {
    try {
      const { data, error } = await supabase
        .from('bestseller_products')
        .select('*')
        .order('sort_order', { ascending: true })

      if (error) {
        console.error('Error fetching bestsellers:', error)
        return
      }

      setBestSellers(data || [])
    } catch (err) {
      console.error('Unexpected error:', err)
    }
  }

  const fetchSiteSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .single()

      if (error) {
        console.error('Error fetching site settings:', error)
        return
      }

      if (data) {
        setSiteSettings(data)
      }
    } catch (err) {
      console.error('Unexpected error:', err)
    }
  }

  const categories = [
    { name: 'Men', gradient: 'from-blue-900/30 to-black', slug: 'men', count: 120 },
    { name: 'Women', gradient: 'from-pink-900/30 to-black', slug: 'women', count: 250 },
    { name: 'Accessories', gradient: 'from-purple-900/30 to-black', slug: 'accessories', count: 85 },
    { name: 'Footwear', gradient: 'from-amber-900/30 to-black', slug: 'footwear', count: 65 },
  ]

  const [bestSellers, setBestSellers] = useState([])

  const testimonials = [
    { name: 'Priya Sharma', role: 'Fashion Editor', text: 'VASHTRAM has redefined luxury fashion in India. The quality is exceptional and the designs are timeless.', initials: 'PS' },
    { name: 'Rahul Mehta', role: 'Designer', text: 'The attention to detail in every piece is remarkable. VASHTRAM is my go-to for premium clothing.', initials: 'RM' },
    { name: 'Ananya Patel', role: 'Model', text: 'Elegant, sophisticated, and absolutely stunning. VASHTRAM brings international luxury to your doorstep.', initials: 'AP' },
  ]

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <motion.section 
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative h-screen overflow-hidden"
      >
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-black via-black-light to-black">
          <div className="absolute inset-0 bg-gradient-to-b from-gold/5 via-transparent to-gold/5" />
        </div>

        {/* Animated Gradient Orbs */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/20 rounded-full blur-3xl"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2]
          }}
          transition={{ duration: 10, repeat: Infinity, delay: 2 }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gold/15 rounded-full blur-3xl"
        />

        {/* Hero Content */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={isLoaded ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="text-center max-w-5xl"
          >
            {/* Small Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isLoaded ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1, delay: 0.2 }}
              className="inline-flex items-center space-x-2 px-6 py-2 bg-gold/10 border border-gold/30 rounded-full mb-8"
            >
              <Star className="text-gold" size={16} fill="currentColor" />
              <span className="text-gold text-sm tracking-[0.3em] uppercase font-medium">New Collection 2024</span>
              <Star className="text-gold" size={16} fill="currentColor" />
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={isLoaded ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1.2, delay: 0.4 }}
              className="text-6xl md:text-8xl lg:text-9xl font-display font-bold text-white mb-6 leading-tight"
            >
              <span className="block">Redefining</span>
              <span className="block gold-gradient-text">Luxury Fashion</span>
            </motion.h1>

            {/* Subtext */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={isLoaded ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1, delay: 0.6 }}
              className="text-lg md:text-xl text-white/80 font-light tracking-wide max-w-2xl mx-auto mb-12 leading-relaxed"
            >
              Discover our exclusive collection of premium clothing designed for the modern connoisseur. 
              Where elegance meets contemporary style.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={isLoaded ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1, delay: 0.8 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/products">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(212, 175, 55, 0.3)' }}
                  whileTap={{ scale: 0.98 }}
                  className="group px-10 py-4 bg-gold text-black font-semibold rounded-full flex items-center space-x-3 transition-all duration-300 shadow-2xl shadow-gold/20"
                >
                  <span className="tracking-wide">Shop Collection</span>
                  <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                </motion.button>
              </Link>
              <Link to="/home">
                <motion.button
                  whileHover={{ scale: 1.05, backgroundColor: 'rgba(212, 175, 55, 0.1)' }}
                  whileTap={{ scale: 0.98 }}
                  className="px-10 py-4 border-2 border-gold/50 text-gold font-semibold rounded-full transition-all duration-300 hover:border-gold hover:bg-gold/10"
                >
                  Explore More
                </motion.button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Scroll Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isLoaded ? { opacity: 1 } : {}}
            transition={{ duration: 1, delay: 1.5 }}
            className="absolute bottom-12 left-1/2 transform -translate-x-1/2"
          >
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="w-6 h-10 border-2 border-gold/40 rounded-full flex justify-center"
            >
              <motion.div
                animate={{ y: [0, 16, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-1 h-3 bg-gold/60 rounded-full mt-2"
              />
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* Featured Categories Section */}
      <section className="py-24 px-6 bg-black">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
              Shop by <span className="gold-gradient-text">Category</span>
            </h2>
            <p className="text-white/60 text-lg">Explore our curated collections</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <motion.div
                key={category.slug}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Link to={`/category/${category.slug}`}>
                  <motion.div
                    whileHover={{ y: -10 }}
                    className={`relative h-96 rounded-2xl overflow-hidden group cursor-pointer bg-gradient-to-br ${category.gradient}`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <h3 className="text-2xl font-display font-bold text-white mb-2">{category.name}</h3>
                      <p className="text-white/60 text-sm mb-3">{category.count} Products</p>
                      <div className="flex items-center text-gold font-medium">
                        <span>Shop Now</span>
                        <ChevronRight size={18} className="ml-2 group-hover:translate-x-2 transition-transform" />
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="py-24 px-6 bg-black-light">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
              Best <span className="gold-gradient-text">Sellers</span>
            </h2>
            <p className="text-white/60 text-lg">Our most loved pieces</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {bestSellers.length === 0 ? (
              <div className="col-span-full text-center py-12 text-white/40">
                <p>No bestsellers available</p>
              </div>
            ) : (
              bestSellers.map((product, index) => (
              <motion.div
                key={product.bestseller_id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Link to={`/product/${product.id}`}>
                  <motion.div
                    whileHover={{ y: -8 }}
                    className="group bg-gradient-to-br from-gold/20 to-black rounded-2xl overflow-hidden cursor-pointer"
                  >
                    <div className="h-full bg-gradient-to-br from-gold/20 to-black rounded-2xl p-1">
                      <div className="relative aspect-[3/4] flex items-center justify-center">
                        {product.image_url ? (
                          <img 
                            src={product.image_url} 
                            alt={product.name}
                            className="w-full h-full object-cover rounded-xl"
                          />
                        ) : (
                          <div className="text-6xl font-display font-bold text-white/20">{product.name.charAt(0)}</div>
                        )}
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="absolute top-4 right-4 p-3 bg-white/10 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Heart className="text-white" size={20} />
                        </motion.button>
                      </div>
                      <div className="p-5 bg-black/50 rounded-b-xl">
                        <p className="text-gold text-sm mb-1">{product.category_name || 'VASHTRAM'}</p>
                        <h3 className="text-white font-display font-medium text-lg mb-3 line-clamp-2">{product.name}</h3>
                        <p className="text-white font-bold text-xl">₹{product.price?.toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            )))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-center mt-12"
          >
            <Link to="/products">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                className="px-8 py-3 border-2 border-gold text-gold font-semibold rounded-full hover:bg-gold hover:text-black transition-all duration-300"
              >
                View All Products
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Brand Story Section */}
      <section className="py-24 px-6 bg-black relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
                The <span className="gold-gradient-text">VASHTRAM</span> Story
              </h2>
              <p className="text-white/70 text-lg leading-relaxed mb-6">
                Founded in 2024, VASHTRAM emerged from a passion for timeless elegance and contemporary fashion. 
                We believe that luxury should be accessible, sustainable, and uncompromising in quality.
              </p>
              <p className="text-white/70 text-lg leading-relaxed mb-8">
                Each piece in our collection is thoughtfully designed, crafted with premium materials, 
                and inspired by the rich tapestry of Indian heritage blended with modern aesthetics.
              </p>
              <div className="flex items-center space-x-8">
                <div>
                  <p className="text-4xl font-display font-bold text-gold">500+</p>
                  <p className="text-white/60">Products</p>
                </div>
                <div className="w-px h-12 bg-gold/30" />
                <div>
                  <p className="text-4xl font-display font-bold text-gold">50K+</p>
                  <p className="text-white/60">Customers</p>
                </div>
                <div className="w-px h-12 bg-gold/30" />
                <div>
                  <p className="text-4xl font-display font-bold text-gold">4.9</p>
                  <p className="text-white/60">Rating</p>
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative h-96 bg-gradient-to-br from-gold/20 to-black rounded-2xl flex items-center justify-center"
            >
              <div className="text-center">
                <div className="text-8xl font-display font-bold gold-gradient-text mb-4">V</div>
                <p className="text-white/60 text-lg">Since 2024</p>
              </div>
              <div className="absolute -bottom-6 -left-6 w-48 h-48 border-2 border-gold/30 rounded-2xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 px-6 bg-black-light">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
              What Our <span className="gold-gradient-text">Clients</span> Say
            </h2>
            <p className="text-white/60 text-lg">Trusted by fashion enthusiasts</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-black-lighter rounded-2xl p-8 border border-gold/10"
              >
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="text-gold" size={16} fill="currentColor" />
                  ))}
                </div>
                <p className="text-white/80 text-lg leading-relaxed mb-6">"{testimonial.text}"</p>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold/30 to-black flex items-center justify-center">
                    <span className="text-gold font-display font-bold">{testimonial.initials}</span>
                  </div>
                  <div>
                    <p className="text-white font-medium">{testimonial.name}</p>
                    <p className="text-white/50 text-sm">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black py-16 px-6 border-t border-gold/10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div>
              <Link to="/" className="flex items-center space-x-3 mb-6">
                <span className="text-2xl font-display font-bold gold-gradient-text tracking-wider">
                  {siteSettings.website_name || 'VASHTRAM'}
                </span>
              </Link>
              <p className="text-white/60 mb-6 leading-relaxed">
                {siteSettings.tagline || 'Premium Fashion for Modern You. Discover our curated collection of luxury fashion pieces.'}
              </p>
              <div className="flex space-x-4">
                {siteSettings.facebook_url && (
                  <a 
                    href={siteSettings.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold hover:bg-gold hover:text-black transition-all duration-300"
                  >
                    <Facebook size={20} />
                  </a>
                )}
                {siteSettings.instagram_url && (
                  <a 
                    href={siteSettings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold hover:bg-gold hover:text-black transition-all duration-300"
                  >
                    <Instagram size={20} />
                  </a>
                )}
                {siteSettings.twitter_url && (
                  <a 
                    href={siteSettings.twitter_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold hover:bg-gold hover:text-black transition-all duration-300"
                  >
                    <Twitter size={20} />
                  </a>
                )}
                {siteSettings.linkedin_url && (
                  <a 
                    href={siteSettings.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold hover:bg-gold hover:text-black transition-all duration-300"
                  >
                    <Linkedin size={20} />
                  </a>
                )}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-3">
                <li><Link to="/products" className="text-white/60 hover:text-gold transition-colors">Shop All</Link></li>
                <li><Link to="/category/men" className="text-white/60 hover:text-gold transition-colors">Men</Link></li>
                <li><Link to="/category/women" className="text-white/60 hover:text-gold transition-colors">Women</Link></li>
                <li><Link to="/category/accessories" className="text-white/60 hover:text-gold transition-colors">Accessories</Link></li>
                <li><Link to="/sale" className="text-white/60 hover:text-gold transition-colors">Sale</Link></li>
              </ul>
            </div>

            {/* Customer Service */}
            <div>
              <h4 className="text-white font-semibold mb-4">Customer Service</h4>
              <ul className="space-y-3">
                <li><Link to="/contact" className="text-white/60 hover:text-gold transition-colors">Contact Us</Link></li>
                <li><Link to="/shipping" className="text-white/60 hover:text-gold transition-colors">Shipping Info</Link></li>
                <li><Link to="/returns" className="text-white/60 hover:text-gold transition-colors">Returns & Exchanges</Link></li>
                <li><Link to="/size-guide" className="text-white/60 hover:text-gold transition-colors">Size Guide</Link></li>
                <li><Link to="/faq" className="text-white/60 hover:text-gold transition-colors">FAQ</Link></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-white font-semibold mb-4">Contact</h4>
              <ul className="space-y-3">
                <li className="flex items-center space-x-3 text-white/60">
                  <Mail size={18} className="text-gold" />
                  <a href={`mailto:${siteSettings.contact_email}`} className="hover:text-gold transition-colors">
                    {siteSettings.contact_email}
                  </a>
                </li>
                <li className="flex items-center space-x-3 text-white/60">
                  <Phone size={18} className="text-gold" />
                  <a href={`tel:${siteSettings.contact_phone}`} className="hover:text-gold transition-colors">
                    {siteSettings.contact_phone}
                  </a>
                </li>
                <li className="flex items-center space-x-3 text-white/60">
                  <MapPin size={18} className="text-gold" />
                  <span>{siteSettings.contact_address}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gold/10 pt-8 flex flex-col md:flex-row items-center justify-between">
            <p className="text-white/40 text-sm">© 2024 VASHTRAM. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link to="#" className="text-white/40 text-sm hover:text-gold transition-colors">Privacy Policy</Link>
              <Link to="#" className="text-white/40 text-sm hover:text-gold transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
