import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, Filter, Grid3X3, LayoutList, ArrowUpDown } from 'lucide-react';
import { useCategory } from '../hooks/useCategories';
import { useProducts } from '../hooks/useProducts';
import ProductCard from '../components/ProductCard';
import { useState } from 'react';

export default function CategoryPage() {
  const { slug } = useParams();
  const { category, loading: categoryLoading } = useCategory(slug);
  const { products, loading: productsLoading } = useProducts({ category: slug });
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('featured');

  // Generate breadcrumb
  const breadcrumb = [
    { name: 'Home', path: '/' },
    { name: 'Categories', path: '/categories' },
    { name: category?.name || slug, path: `/category/${slug}` }
  ];

  const sortedProducts = [...(products || [])].sort((a, b) => {
    switch (sortBy) {
      case 'price-low': return a.price - b.price;
      case 'price-high': return b.price - a.price;
      case 'newest': return new Date(b.created_at) - new Date(a.created_at);
      default: return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
    }
  });

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      {/* SEO Meta Tags - Dynamic */}
      <title>{category?.meta_title || `${category?.name || 'Category'} - VASHTRAM`}</title>
      <meta name="description" content={category?.meta_description || `Shop ${category?.name || 'products'} at VASHTRAM`} />

      {/* Hero Banner */}
      <div className="relative h-[300px] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-black/40 z-10" />
        {category?.banner_image || category?.image_url ? (
          <img 
            src={category?.banner_image || category?.image_url} 
            alt={category?.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-gold/20 to-black" />
        )}
        
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="text-center">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-display font-bold text-white mb-4"
            >
              {category?.name || 'Category'}
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-white/70 max-w-2xl mx-auto"
            >
              {category?.description || `Explore our ${category?.name || 'products'} collection`}
            </motion.p>
            
            {/* Stats */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center justify-center space-x-8 mt-6"
            >
              <div className="text-center">
                <p className="text-2xl font-bold text-gold">{products?.length || 0}+</p>
                <p className="text-white/50 text-sm">Products</p>
              </div>
              <div className="w-px h-10 bg-gold/30" />
              <div className="text-center">
                <p className="text-2xl font-bold text-gold">{category?.children?.length || 0}</p>
                <p className="text-white/50 text-sm">Subcategories</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-white/50 mb-6">
          {breadcrumb.map((item, index) => (
            <div key={item.path} className="flex items-center space-x-2">
              {index > 0 && <ChevronRight size={14} />}
              <Link 
                to={item.path}
                className={`hover:text-gold transition-colors ${
                  index === breadcrumb.length - 1 ? 'text-gold' : ''
                }`}
              >
                {item.name}
              </Link>
            </div>
          ))}
        </nav>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - Subcategories */}
          <aside className="lg:w-64 flex-shrink-0">
            {/* Subcategories */}
            {category?.children && category.children.length > 0 && (
              <div className="bg-white/5 rounded-xl p-4 mb-6">
                <h3 className="text-gold font-semibold mb-4 flex items-center space-x-2">
                  <Filter size={16} />
                  <span>Subcategories</span>
                </h3>
                <ul className="space-y-2">
                  {category.children.map((child) => (
                    <li key={child.id}>
                      <Link
                        to={`/category/${child.slug}`}
                        className="flex items-center justify-between text-white/70 hover:text-gold 
                                 transition-colors py-2 px-3 rounded-lg hover:bg-white/5"
                      >
                        <span>{child.name}</span>
                        <ChevronRight size={14} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Filters */}
            <div className="bg-white/5 rounded-xl p-4">
              <h3 className="text-gold font-semibold mb-4">Filters</h3>
              
              {/* Price Range */}
              <div className="mb-4">
                <label className="text-white/70 text-sm">Price Range</label>
                <div className="flex items-center space-x-2 mt-2">
                  <input 
                    type="number" 
                    placeholder="Min"
                    className="w-20 bg-black/50 border border-gold/20 rounded px-2 py-1 text-sm text-white"
                  />
                  <span className="text-white/50">-</span>
                  <input 
                    type="number" 
                    placeholder="Max"
                    className="w-20 bg-black/50 border border-gold/20 rounded px-2 py-1 text-sm text-white"
                  />
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="text-white/70 text-sm flex items-center space-x-1">
                  <ArrowUpDown size={14} />
                  <span>Sort By</span>
                </label>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full mt-2 bg-black/50 border border-gold/20 rounded px-3 py-2 text-sm text-white"
                >
                  <option value="featured">Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="newest">Newest First</option>
                </select>
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-white/60">
                Showing <span className="text-gold font-semibold">{sortedProducts.length}</span> products
              </p>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'grid' ? 'bg-gold/20 text-gold' : 'text-white/50 hover:text-white'
                  }`}
                >
                  <Grid3X3 size={20} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'list' ? 'bg-gold/20 text-gold' : 'text-white/50 hover:text-white'
                  }`}
                >
                  <LayoutList size={20} />
                </button>
              </div>
            </div>

            {/* Products */}
            {productsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-80 bg-white/5 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : sortedProducts.length > 0 ? (
              <div className={`grid gap-6 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' 
                  : 'grid-cols-1'
              }`}>
                {sortedProducts.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <ProductCard product={product} viewMode={viewMode} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-white/50 text-lg">No products found in this category</p>
                <Link 
                  to="/products"
                  className="mt-4 inline-block text-gold hover:text-gold-light"
                >
                  Browse all products →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
