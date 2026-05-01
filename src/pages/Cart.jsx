import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCartStore } from '../stores/cartStore'

export default function Cart() {
  const navigate = useNavigate()
  const { items, removeItem, updateQuantity, getTotal, clearCart } = useCartStore()
  const [removingId, setRemovingId] = useState(null)

  const handleRemove = (productId) => {
    setRemovingId(productId)
    setTimeout(() => {
      removeItem(productId)
      setRemovingId(null)
    }, 300)
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-black pt-24 pb-20 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <ShoppingBag className="mx-auto text-gold/40 mb-6" size={64} />
          <h2 className="text-3xl font-display font-bold text-white mb-4">
            Your Cart is Empty
          </h2>
          <p className="text-white/60 mb-8">Discover our collection and add some items</p>
          <Link to="/products">
            <button className="btn-primary">
              Continue Shopping
            </button>
          </Link>
        </motion.div>
      </div>
    )
  }

  const subtotal = getTotal()
  const shipping = subtotal > 500 ? 0 : 25
  const total = subtotal + shipping

  return (
    <div className="min-h-screen bg-black pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl font-display font-bold text-white mb-12"
        >
          Shopping Cart
        </motion.h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="space-y-4">
              {items.map((item, index) => (
                <motion.div
                  key={item.product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ 
                    opacity: removingId === item.product.id ? 0 : 1, 
                    y: 0,
                    x: removingId === item.product.id ? 100 : 0
                  }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="bg-white/5 rounded-lg p-4 border border-gold/10"
                >
                  <div className="flex items-center space-x-4">
                    <Link to={`/product/${item.product.id}`}>
                      <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={item.product.images?.[0] || 'https://via.placeholder.com/200x200'}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </Link>
                    
                    <div className="flex-1 min-w-0">
                      <Link to={`/product/${item.product.id}`}>
                        <h3 className="text-white font-medium truncate hover:text-gold transition-colors">
                          {item.product.name}
                        </h3>
                      </Link>
                      <p className="text-gold font-semibold mt-1">
                        ₹{item.product.discount_price || item.product.price}
                      </p>
                    </div>

                    <div className="flex items-center space-x-3 bg-black rounded-lg p-2">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="p-1 text-white/60 hover:text-gold transition-colors"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="text-white font-semibold w-8 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="p-1 text-white/60 hover:text-gold transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div className="text-right min-w-[80px]">
                      <p className="text-white font-semibold">
                        ₹{((item.product.discount_price || item.product.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>

                    <button
                      onClick={() => handleRemove(item.product.id)}
                      className="p-2 text-white/40 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            <button
              onClick={() => clearCart()}
              className="mt-6 text-white/40 hover:text-red-500 transition-colors text-sm"
            >
              Clear Cart
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="bg-white/5 rounded-lg p-6 border border-gold/10 sticky top-24">
              <h3 className="text-xl font-display font-bold text-white mb-6">
                Order Summary
              </h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between text-white/70">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-white/70">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}</span>
                </div>
                {shipping === 0 && subtotal > 0 && (
                  <p className="text-gold text-sm">Free shipping on orders over ₹500!</p>
                )}
                <div className="border-t border-gold/20 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-semibold text-lg">Total</span>
                    <span className="text-gold font-bold text-xl">₹{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full btn-primary flex items-center justify-center space-x-2 py-4"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={20} />
              </button>

              <Link to="/products" className="block text-center mt-4">
                <span className="text-white/60 hover:text-gold transition-colors text-sm">
                  Continue Shopping
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
