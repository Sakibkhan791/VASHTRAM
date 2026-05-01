import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CreditCard, Truck, MapPin, Check, ArrowLeft } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useCartStore } from '../stores/cartStore'
import { useAuthStore } from '../stores/authStore'

export default function Checkout() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { items, getTotal, clearCart } = useCartStore()
  
  const [step, setStep] = useState(1)
  const [isProcessing, setIsProcessing] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
    cardName: ''
  })

  const subtotal = getTotal()
  const shipping = subtotal > 500 ? 0 : 25
  const total = subtotal + shipping

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (step === 1) {
      setStep(2)
      return
    }

    setIsProcessing(true)

    try {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          total_amount: total,
          status: 'pending',
          payment_status: 'paid',
          shipping_address: {
            fullName: formData.fullName,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            zipCode: formData.zipCode,
            country: formData.country,
            phone: formData.phone
          }
        })
        .select()
        .maybeSingle()

      if (orderError) throw orderError
      if (!orderData) throw new Error('Failed to create order')

      const orderItems = items.map(item => ({
        order_id: orderData.id,
        product_id: item.product.id,
        quantity: item.quantity,
        price: item.product.discount_price || item.product.price
      }))

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems)

      if (itemsError) throw itemsError

      for (const item of items) {
        await supabase
          .from('products')
          .update({ stock: item.product.stock - item.quantity })
          .eq('id', item.product.id)
      }

      await supabase.from('cart').delete().eq('user_id', user.id)

      clearCart()
      setOrderComplete(true)
    } catch (error) {
      console.error('Error placing order:', error)
      alert('Error placing order. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  if (items.length === 0 && !orderComplete) {
    return (
      <div className="min-h-screen bg-black pt-24 pb-20 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-display font-bold text-white mb-4">
            Your cart is empty
          </h2>
          <button onClick={() => navigate('/products')} className="btn-primary">
            Continue Shopping
          </button>
        </div>
      </div>
    )
  }

  if (orderComplete) {
    return (
      <div className="min-h-screen bg-black pt-24 pb-20 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <div className="w-20 h-20 bg-gold rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="text-black" size={40} />
          </div>
          <h2 className="text-3xl font-display font-bold text-white mb-4">
            Order Placed Successfully!
          </h2>
          <p className="text-white/60 mb-8">
            Thank you for your purchase. You will receive a confirmation email shortly.
          </p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            View Orders
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => step === 1 ? navigate('/cart') : setStep(1)}
          className="flex items-center space-x-2 text-white/60 hover:text-gold transition-colors mb-8"
        >
          <ArrowLeft size={20} />
          <span>{step === 1 ? 'Back to Cart' : 'Back to Shipping'}</span>
        </motion.button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-4 mb-8">
              <div className={`flex items-center space-x-2 ${step >= 1 ? 'text-gold' : 'text-white/40'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-gold text-black' : 'bg-white/10'}`}>
                  <MapPin size={16} />
                </div>
                <span className="font-medium">Shipping</span>
              </div>
              <div className="flex-1 h-px bg-gold/20" />
              <div className={`flex items-center space-x-2 ${step >= 2 ? 'text-gold' : 'text-white/40'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-gold text-black' : 'bg-white/10'}`}>
                  <CreditCard size={16} />
                </div>
                <span className="font-medium">Payment</span>
              </div>
            </div>

            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              onSubmit={handleSubmit}
              className="bg-white/5 rounded-lg p-6 border border-gold/10"
            >
              {step === 1 ? (
                <div className="space-y-6">
                  <h2 className="text-2xl font-display font-bold text-white">Shipping Information</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white/60 text-sm mb-2">Full Name</label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-black border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-white/60 text-sm mb-2">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-black border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-white/60 text-sm mb-2">Address</label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-black border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                      placeholder="123 Main Street"
                    />
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-white/60 text-sm mb-2">City</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-black border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                        placeholder="New York"
                      />
                    </div>
                    <div>
                      <label className="block text-white/60 text-sm mb-2">State</label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-black border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                        placeholder="NY"
                      />
                    </div>
                    <div>
                      <label className="block text-white/60 text-sm mb-2">ZIP</label>
                      <input
                        type="text"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-black border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                        placeholder="10001"
                      />
                    </div>
                    <div>
                      <label className="block text-white/60 text-sm mb-2">Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-black border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <h2 className="text-2xl font-display font-bold text-white">Payment Information</h2>
                  
                  <div className="p-4 bg-gold/10 border border-gold/20 rounded-lg">
                    <p className="text-gold text-sm flex items-center">
                      <CreditCard className="mr-2" size={16} />
                      This is a demo checkout. No real payment will be processed.
                    </p>
                  </div>

                  <div>
                    <label className="block text-white/60 text-sm mb-2">Card Number</label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.cardNumber}
                      onChange={handleInputChange}
                      placeholder="1234 5678 9012 3456"
                      className="w-full bg-black border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white/60 text-sm mb-2">Expiry Date</label>
                      <input
                        type="text"
                        name="cardExpiry"
                        value={formData.cardExpiry}
                        onChange={handleInputChange}
                        placeholder="MM/YY"
                        className="w-full bg-black border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-white/60 text-sm mb-2">CVC</label>
                      <input
                        type="text"
                        name="cardCvc"
                        value={formData.cardCvc}
                        onChange={handleInputChange}
                        placeholder="123"
                        className="w-full bg-black border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-white/60 text-sm mb-2">Cardholder Name</label>
                    <input
                      type="text"
                      name="cardName"
                      value={formData.cardName}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                      className="w-full bg-black border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full mt-8 btn-primary py-4 flex items-center justify-center"
              >
                {isProcessing ? (
                  <span>Processing...</span>
                ) : step === 1 ? (
                  <span>Continue to Payment</span>
                ) : (
                  <span>Place Order - ₹{total.toFixed(2)}</span>
                )}
              </button>
            </motion.form>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="bg-white/5 rounded-lg p-6 border border-gold/10 sticky top-24">
              <h3 className="text-xl font-display font-bold text-white mb-6">
                Order Summary
              </h3>
              
              <div className="space-y-4 mb-6 max-h-60 overflow-y-auto no-scrollbar">
                {items.map((item) => (
                  <div key={item.product.id} className="flex items-center space-x-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={item.product.images?.[0] || 'https://via.placeholder.com/100x100'}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm truncate">{item.product.name}</p>
                      <p className="text-white/60 text-xs">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-gold text-sm">
                      ₹{((item.product.discount_price || item.product.price) * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-gold/20 pt-4 space-y-2">
                <div className="flex items-center justify-between text-white/70">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-white/70">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}</span>
                </div>
                <div className="border-t border-gold/20 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-semibold text-lg">Total</span>
                    <span className="text-gold font-bold text-xl">₹{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
