import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronDown, Sparkles, TrendingUp, ShoppingBag } from 'lucide-react';
import { useCategoryMenu } from '../hooks/useCategories';

export default function MegaMenu() {
  const { menuData, loading } = useCategoryMenu();
  const [activeCategory, setActiveCategory] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const timeoutRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
        setActiveCategory(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleMouseEnter = (category) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveCategory(category);
    setIsMenuOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsMenuOpen(false);
      setActiveCategory(null);
    }, 150);
  };

  const handleMenuMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  if (loading) return null;

  return (
    <div 
      ref={menuRef}
      className="relative"
      onMouseLeave={handleMouseLeave}
    >
      {/* Main Navigation */}
      <nav className="hidden lg:flex items-center space-x-1">
        {menuData.map((category) => (
          <div
            key={category.id}
            className="relative"
            onMouseEnter={() => handleMouseEnter(category)}
          >
            <Link
              to={`/category/${category.slug}`}
              className={`
                flex items-center space-x-1 px-4 py-3 text-sm font-medium
                transition-all duration-200 rounded-lg
                ${activeCategory?.id === category.id 
                  ? 'text-gold bg-gold/10' 
                  : 'text-white/80 hover:text-gold hover:bg-white/5'
                }
              `}
            >
              <span>{category.name}</span>
              {category.subcategories?.length > 0 && (
                <ChevronDown 
                  size={14} 
                  className={`transition-transform duration-200 ${
                    activeCategory?.id === category.id ? 'rotate-180' : ''
                  }`}
                />
              )}
              
              {/* Badges */}
              {category.slug === 'sale' && (
                <span className="ml-1 px-1.5 py-0.5 bg-red-500 text-white text-[10px] rounded">
                  SALE
                </span>
              )}
              {category.slug === 'collections' && (
                <Sparkles size={12} className="ml-1 text-gold" />
              )}
            </Link>
          </div>
        ))}
      </nav>

      {/* Mega Menu Dropdown */}
      <AnimatePresence>
        {isMenuOpen && activeCategory && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onMouseEnter={handleMenuMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="absolute top-full left-0 w-[800px] bg-gradient-to-b from-[#1A1A1A] to-[#0F0F0F] 
                       border border-gold/20 rounded-xl shadow-2xl shadow-black/50 z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-gold/10 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {activeCategory.image_url && (
                  <img 
                    src={activeCategory.image_url} 
                    alt={activeCategory.name}
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                )}
                <div>
                  <h3 className="text-gold font-display font-bold text-lg">
                    {activeCategory.name}
                  </h3>
                  <p className="text-white/50 text-xs">
                    Explore {activeCategory.subcategories?.length || 0} categories
                  </p>
                </div>
              </div>
              <Link
                to={`/category/${activeCategory.slug}`}
                className="text-sm text-gold hover:text-gold-light transition-colors flex items-center space-x-1"
              >
                <span>View All</span>
                <TrendingUp size={14} />
              </Link>
            </div>

            {/* Content - 3 Column Layout */}
            <div className="p-6">
              {activeCategory.subcategories && activeCategory.subcategories.length > 0 ? (
                <div className="grid grid-cols-3 gap-6">
                  {activeCategory.subcategories.map((sub) => (
                    <div key={sub.id} className="space-y-3">
                      {/* Subcategory Header */}
                      <Link
                        to={`/category/${sub.slug}`}
                        className="flex items-center space-x-2 group"
                      >
                        {sub.image_url && (
                          <img 
                            src={sub.image_url} 
                            alt={sub.name}
                            className="w-8 h-8 rounded object-cover group-hover:scale-110 transition-transform"
                          />
                        )}
                        <span className="text-white font-medium group-hover:text-gold transition-colors">
                          {sub.name}
                        </span>
                      </Link>

                      {/* Child Categories */}
                      {sub.children && sub.children.length > 0 && (
                        <ul className="space-y-1 pl-10">
                          {sub.children.slice(0, 6).map((child) => (
                            <li key={child.id}>
                              <Link
                                to={`/category/${child.slug}`}
                                className="text-sm text-white/60 hover:text-gold transition-colors
                                         flex items-center space-x-1"
                              >
                                <span className="w-1 h-1 bg-gold/50 rounded-full" />
                                <span>{child.name}</span>
                              </Link>
                            </li>
                          ))}
                          {sub.children.length > 6 && (
                            <li>
                              <Link
                                to={`/category/${sub.slug}`}
                                className="text-xs text-gold hover:text-gold-light transition-colors"
                              >
                                +{sub.children.length - 6} more
                              </Link>
                            </li>
                          )}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <ShoppingBag className="mx-auto text-white/20 mb-2" size={40} />
                  <p className="text-white/50">No subcategories available</p>
                </div>
              )}
            </div>

            {/* Footer Banner */}
            <div className="px-6 py-3 bg-gradient-to-r from-gold/10 to-transparent border-t border-gold/10">
              <div className="flex items-center justify-between">
                <p className="text-sm text-white/60">
                  <span className="text-gold">Free Shipping</span> on orders above ₹999
                </p>
                {activeCategory.slug === 'sale' && (
                  <span className="px-3 py-1 bg-red-500/20 text-red-400 text-sm rounded-full">
                    Up to 70% Off
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
