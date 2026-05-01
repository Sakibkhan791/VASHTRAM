import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, ShoppingBag, ArrowLeft, Plus, Minus, Check } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useCartStore } from '../stores/cartStore'
import { useAuthStore } from '../stores/authStore'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const addItem = useCartStore(state => state.addItem)
  
  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [isInWishlist, setIsInWishlist] = useState(false)
  const [showAddedMessage, setShowAddedMessage] = useState(false)

  useEffect(() => {
    fetchProduct()
  }, [id])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      
      const { data: productData, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .eq('is_active', true)
        .maybeSingle()
      
      if (productError) {
        console.error('Error fetching product:', productError)
      }

      if (productData) {
        setProduct(productData)
        
        const { data: related } = await supabase
          .from('products')
          .select('*')
          .eq('category_id', productData.category_id)
          .neq('id', id)
          .eq('is_active', true)
          .limit(4)
        
        setRelatedProducts(related || [])

        if (user) {
          const { data: wishlistData } = await supabase
            .from('wishlist')
            .select('*')
            .eq('user_id', user.id)
            .eq('product_id', id)
            .maybeSingle()
          
          setIsInWishlist(!!wishlistData)
        }
      }
    } catch (error) {
      console.error('Error fetching product:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    addItem(product, quantity)
    setShowAddedMessage(true)
    setTimeout(() => setShowAddedMessage(false), 2000)
  }

  const handleWishlistToggle = async () => {
    if (!user) {
      navigate('/login')
      return
    }

    try {
      if (isInWishlist) {
        await supabase
          .from('wishlist')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', id)
      } else {
        await supabase
          .from('wishlist')
          .insert({ user_id: user.id, product_id: id })
      }
      setIsInWishlist(!isInWishlist)
    } catch (error) {
      console.error('Error updating wishlist:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black pt-24 flex items-center justify-center">
        <div className="text-gold text-xl">Loading...</div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-black pt-24 flex items-center justify-center">
        <div className="text-white/60 text-xl">Product not found</div>
      </div>
    )
  }

  const images = product.images?.length > 0 ? product.images : ['https://via.placeholder.com/600x800']
  const price = product.discount_price || product.price
  const hasDiscount = product.discount_price && product.discount_price < product.price

  return (
    <div className="min-h-screen bg-black pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-white/60 hover:text-gold transition-colors mb-8"
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </motion.button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="aspect-[4/5] rounded-lg overflow-hidden bg-white/5 border border-gold/10">
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex space-x-4 mt-4">
                {images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImage === index ? 'border-gold' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
              {product.name}
            </h1>
            
            <div className="flex items-center space-x-4 mb-6">
              <span className="text-3xl font-bold text-gold">₹{price}</span>
              {hasDiscount && (
                <>
                  <span className="text-xl text-white/40 line-through">₹{product.price}</span>
                  <span className="bg-gold/20 text-gold px-3 py-1 rounded text-sm">
                    {Math.round((1 - product.discount_price / product.price) * 100)}% OFF
                  </span>
                </>
              )}
            </div>

            <p className="text-white/70 text-lg leading-relaxed mb-8">
              {product.description}
            </p>

            <div className="flex items-center space-x-4 mb-8">
              <span className="text-white/60">Quantity:</span>
              <div className="flex items-center space-x-3 bg-white/5 rounded-lg p-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 text-white/60 hover:text-gold transition-colors"
                >
                  <Minus size={18} />
                </button>
                <span className="text-white font-semibold w-8 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="p-2 text-white/60 hover:text-gold transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
              <span className="text-white/40 text-sm">
                {product.stock} available
              </span>
            </div>

            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddToCart}
                className="flex-1 btn-primary flex items-center justify-center space-x-2 py-4"
              >
                {showAddedMessage ? (
                  <>
                    <Check size={20} />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={20} />
                    <span>Add to Cart</span>
                  </>
                )}
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleWishlistToggle}
                className={`px-8 py-4 border rounded-lg flex items-center justify-center space-x-2 transition-all duration-300 ${
                  isInWishlist 
                    ? 'border-red-500 text-red-500' 
                    : 'border-gold text-gold hover:bg-gold hover:text-black'
                }`}
              >
                <Heart size={20} fill={isInWishlist ? 'currentColor' : 'none'} />
                <span>{isInWishlist ? 'In Wishlist' : 'Add to Wishlist'}</span>
              </motion.button>
            </div>
          </motion.div>
        </div>

        {relatedProducts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-20"
          >
            <h3 className="text-3xl font-display font-bold text-white mb-8">
              You May Also Like
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <RelatedProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

function RelatedProductCard({ product }) {
  const navigate = useNavigate()
  const imageUrl = product.images?.[0] || 'https://via.placeholder.com/400x500'

  return (
    <motion.div
      whileHover={{ y: -8 }}
      onClick={() => navigate(`/product/${product.id}`)}
      className="cursor-pointer bg-white/5 rounded-lg overflow-hidden border border-gold/10 hover:border-gold/30 transition-all duration-300"
    >
      <div className="aspect-[4/5] overflow-hidden">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="p-4">
        <h4 className="text-white font-medium truncate">{product.name}</h4>
        <p className="text-gold font-semibold mt-2">
          ${product.discount_price || product.price}
        </p>
      </div>
    </motion.div>
  )
}
