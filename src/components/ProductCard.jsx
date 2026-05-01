import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart } from 'lucide-react';

export default function ProductCard({ product, viewMode = 'grid' }) {
  const image = product.images?.[0] || product.image_url || 'https://via.placeholder.com/300';
  const price = product.discount_price || product.price;
  const originalPrice = product.compare_price || product.price;
  const hasDiscount = originalPrice > price;

  if (viewMode === 'list') {
    return (
      <motion.div
        whileHover={{ y: -2 }}
        className="flex gap-4 p-4 bg-white/5 rounded-xl border border-gold/10 hover:border-gold/30 transition-colors"
      >
        <Link to={`/product/${product.id}`} className="w-32 h-32 flex-shrink-0">
          <img src={image} alt={product.name} className="w-full h-full object-cover rounded-lg" />
        </Link>
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <Link to={`/product/${product.id}`}>
              <h3 className="text-white font-medium hover:text-gold transition-colors">{product.name}</h3>
            </Link>
            <p className="text-white/50 text-sm line-clamp-2 mt-1">{product.description}</p>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-gold font-bold text-lg">₹{price}</span>
              {hasDiscount && (
                <span className="text-white/40 line-through text-sm">₹{originalPrice}</span>
              )}
            </div>
            <div className="flex gap-2">
              <button className="p-2 text-white/60 hover:text-red-500 transition-colors">
                <Heart size={18} />
              </button>
              <button className="p-2 bg-gold text-black rounded-lg hover:bg-gold/90 transition-colors">
                <ShoppingBag size={18} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="group bg-gradient-to-b from-[#1A1A1A] to-[#0F0F0F] rounded-xl overflow-hidden border border-gold/10 hover:border-gold/30 transition-all duration-300"
    >
      {/* Image */}
      <Link to={`/product/${product.id}`} className="relative block aspect-[3/4] overflow-hidden">
        <img 
          src={image} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {hasDiscount && (
          <span className="absolute top-3 left-3 px-2 py-1 bg-red-500 text-white text-xs font-bold rounded">
            {Math.round((1 - price / originalPrice) * 100)}% OFF
          </span>
        )}
        {product.is_featured && (
          <span className="absolute top-3 right-3 px-2 py-1 bg-gold text-black text-xs font-bold rounded">
            FEATURED
          </span>
        )}
        
        {/* Quick Actions */}
        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-black/80 to-transparent">
          <div className="flex gap-2">
            <button className="flex-1 py-2 bg-gold text-black text-sm font-medium rounded-lg hover:bg-gold/90 transition-colors">
              Add to Cart
            </button>
            <button className="p-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors">
              <Heart size={18} />
            </button>
          </div>
        </div>
      </Link>

      {/* Info */}
      <div className="p-4">
        <Link to={`/product/${product.id}`}>
          <h3 className="text-white font-medium truncate hover:text-gold transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-gold font-bold">₹{price}</span>
          {hasDiscount && (
            <span className="text-white/40 line-through text-sm">₹{originalPrice}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
