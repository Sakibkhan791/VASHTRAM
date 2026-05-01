import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag, User, Menu, X, Search, Heart, ArrowRight, ChevronDown } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import { useCartStore } from '../stores/cartStore'
import { signOut, supabase } from '../lib/supabase'
import MegaMenu from './MegaMenu'

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isSupportOpen, setIsSupportOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const { user, role, logout, isAdmin } = useAuthStore()
  const cartCount = useCartStore(state => state.getCount())
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/' || location.pathname === '/home'

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      
      // Show/hide based on scroll direction
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        // Scrolling down - hide navbar
        setIsVisible(false)
      } else {
        // Scrolling up - show navbar
        setIsVisible(true)
      }
      
      // Add background when scrolled (threshold higher for home page)
      const scrollThreshold = isHome ? 200 : 50
      setIsScrolled(currentScrollY > scrollThreshold)
      setLastScrollY(currentScrollY)
    }
    
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false)
      }
    }
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('keydown', handleEsc)
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [lastScrollY])

  const handleLogout = async () => {
    await signOut()
    logout()
    navigate('/')
  }

  const handleSearch = async (query) => {
    setSearchQuery(query)
    if (!query.trim()) {
      setSearchResults([])
      return
    }
    setIsSearching(true)
    try {
      const { data } = await supabase
        .from('products')
        .select('id, name, images, price, discount_price')
        .ilike('name', `%${query}%`)
        .eq('is_active', true)
        .limit(5)
      setSearchResults(data || [])
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setIsSearching(false)
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`)
      setIsSearchOpen(false)
      setSearchQuery('')
      setSearchResults([])
    }
  }

  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`)
    setIsSearchOpen(false)
    setSearchQuery('')
    setSearchResults([])
  }

  const navLinks = [
    { path: '/home', label: 'Home' },
    { path: '/about', label: 'About' },
    { path: '/products', label: 'Collection' },
  ]

  const supportLinks = [
    { path: '/contact', label: 'Contact Us' },
    { path: '/shipping', label: 'Shipping Info' },
    { path: '/returns', label: 'Returns & Exchanges' },
    { path: '/size-guide', label: 'Size Guide' },
    { path: '/faq', label: 'FAQ' },
  ]

  const isActive = (path) => location.pathname === path
  
  const [showWelcome, setShowWelcome] = useState(true)
  const [showLogo, setShowLogo] = useState(false)
  
  useEffect(() => {
    if (isHome) {
      setShowWelcome(true)
      setShowLogo(false)
      const timer = setTimeout(() => {
        setShowWelcome(false)
        setShowLogo(true)
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [isHome])

  return (
    <motion.nav
      initial={{ y: 0 }}
      animate={{ 
        y: isVisible ? 0 : -100,
      }}
      transition={{ 
        duration: 0.4, 
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled || !isHome ? 'bg-black/95 backdrop-blur-md border-b border-gold/20 py-4' : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center">
            <div className="relative h-8 flex items-center">
              {isHome ? (
                <div className="flex items-center">
                  <AnimatePresence mode="wait">
                    {showWelcome ? (
                      <motion.span
                        key="welcome"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.4 }}
                        className="text-lg font-display font-bold gold-gradient-text tracking-wide"
                      >
                        Welcome to
                      </motion.span>
                    ) : (
                      <motion.span
                        key="logo"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
                        className="text-2xl font-display font-bold gold-gradient-text tracking-wider"
                      >
                        VASHTRAM
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <motion.span
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="text-2xl font-display font-bold gold-gradient-text tracking-wider"
                  whileHover={{ scale: 1.05 }}
                >
                  VASHTRAM
                </motion.span>
              )}
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-10">
            {navLinks.map((link) => (
              <motion.div
                key={link.path}
                whileHover={{ y: -2 }}
              >
                <Link
                  to={link.path}
                  className={`text-sm font-medium tracking-wide transition-colors duration-300 relative ${
                    isActive(link.path) ? 'text-gold' : 'text-white/80 hover:text-gold'
                  }`}
                >
                  {link.label}
                  {isActive(link.path) && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute -bottom-2 left-0 right-0 h-0.5 bg-gold"
                      initial={false}
                    />
                  )}
                </Link>
              </motion.div>
            ))}
            
            {/* Support Dropdown */}
            <div className="relative">
              <motion.button
                whileHover={{ y: -2 }}
                onClick={() => setIsSupportOpen(!isSupportOpen)}
                className="text-sm font-medium tracking-wide transition-colors duration-300 relative flex items-center text-white/80 hover:text-gold"
              >
                Support
                <ChevronDown 
                  size={16} 
                  className={`ml-1 transition-transform duration-300 ${isSupportOpen ? 'rotate-180' : ''}`} 
                />
              </motion.button>
              
              <AnimatePresence>
                {isSupportOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 mt-2 w-56 bg-black border border-gold/30 rounded-lg shadow-xl overflow-hidden"
                  >
                    {supportLinks.map((link) => (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setIsSupportOpen(false)}
                        className="block px-4 py-3 text-sm text-white/80 hover:text-gold hover:bg-gold/10 transition-colors border-b border-gold/10 last:border-b-0"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <MegaMenu />
          </div>

          <div className="flex items-center space-x-4">
            <motion.button
              whileHover={{ scale: 1.1, rotate: 10 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsSearchOpen(true)}
              className="p-2 text-white/80 hover:text-gold transition-colors"
            >
              <Search size={20} />
            </motion.button>
            
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Link to="/cart" className="p-2 text-white/80 hover:text-gold transition-colors relative">
                <ShoppingBag size={20} />
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-gold text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </Link>
            </motion.div>

            {user ? (
              <div className="relative group">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="p-2 text-white/80 hover:text-gold transition-colors"
                >
                  <User size={20} />
                </motion.button>
                <div className="absolute right-0 top-full mt-2 w-48 bg-black border border-gold/30 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                  <div className="py-2">
                    <Link to="/dashboard" className="block px-4 py-2 text-sm text-white/80 hover:text-gold hover:bg-gold/10 transition-colors">
                      Dashboard
                    </Link>
                    {isAdmin() && (
                      <Link to="/admin" className="block px-4 py-2 text-sm text-gold font-semibold hover:text-gold hover:bg-gold/10 transition-colors border-l-2 border-gold">
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-white/80 hover:text-gold hover:bg-gold/10 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Link to="/login" className="p-2 text-white/80 hover:text-gold transition-colors">
                  <User size={20} />
                </Link>
              </motion.div>
            )}

            <button
              className="md:hidden p-2 text-white/80 hover:text-gold transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-black border-t border-gold/20"
          >
            <div className="px-6 py-4 space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`block text-lg font-medium ${
                    isActive(link.path) ? 'text-gold' : 'text-white/80'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              
              {/* Mobile Admin Link - Only for admin */}
              {isAdmin() && (
                <div className="pt-4 border-t border-gold/20">
                  <p className="text-gold text-sm font-semibold mb-3">Admin</p>
                  <Link
                    to="/admin"
                    className="block text-base font-medium text-gold py-2 border-l-2 border-gold pl-3"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Admin Panel
                  </Link>
                </div>
              )}
              
              {/* Mobile Support Links */}
              <div className="pt-4 border-t border-gold/20">
                <p className="text-gold text-sm font-semibold mb-3">Support</p>
                {supportLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="block text-base font-medium text-white/80 py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              
              {!user && (
                <>
                  <Link
                    to="/login"
                    className="block text-lg font-medium text-white/80"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="block text-lg font-medium text-white/80"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Modal */}
      <AnimatePresence>
        {isSearchOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
              onClick={() => setIsSearchOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="fixed top-24 left-1/2 transform -translate-x-1/2 w-full max-w-2xl mx-4 z-50"
            >
              <div className="bg-black border border-gold/30 rounded-lg shadow-2xl overflow-hidden">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold" size={20} />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="w-full bg-transparent border-none pl-12 pr-12 py-4 text-white text-lg placeholder-white/40 focus:outline-none"
                    autoFocus
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => { setSearchQuery(''); setSearchResults([]) }}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white"
                    >
                      <X size={18} />
                    </button>
                  )}
                </form>

                {/* Search Results */}
                {searchResults.length > 0 && (
                  <div className="border-t border-gold/20 max-h-80 overflow-y-auto">
                    {searchResults.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => handleProductClick(product.id)}
                        className="w-full flex items-center space-x-4 p-4 hover:bg-white/5 transition-colors border-b border-gold/10 last:border-b-0"
                      >
                        <div className="w-12 h-12 rounded bg-white/10 flex-shrink-0 overflow-hidden">
                          {product.images?.[0] ? (
                            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-white/20">
                              <Search size={16} />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 text-left">
                          <p className="text-white font-medium truncate">{product.name}</p>
                          <p className="text-gold text-sm">₹{product.discount_price || product.price}</p>
                        </div>
                        <ArrowRight className="text-white/40" size={16} />
                      </button>
                    ))}
                  </div>
                )}

                {isSearching && (
                  <div className="p-4 text-center text-white/40">
                    <div className="inline-block w-5 h-5 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
                  </div>
                )}

                {searchQuery && !isSearching && searchResults.length === 0 && (
                  <div className="p-4 text-center text-white/40">
                    No products found
                  </div>
                )}

                <div className="p-3 bg-white/5 border-t border-gold/20 flex items-center justify-between text-xs text-white/40">
                  <span>Press Enter to search all products</span>
                  <span>ESC to close</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
