import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, CheckCircle, XCircle, CreditCard } from 'lucide-react'
import { createOrder, verifyPayment } from '../lib/paymentService'

// Load Razorpay script dynamically
const loadRazorpayScript = () => {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(window.Razorpay)
      return
    }

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(window.Razorpay)
    script.onerror = () => reject(new Error('Failed to load Razorpay script'))
    document.body.appendChild(script)
  })
}

export default function RazorpayCheckout({
  cartItems,
  totalAmount,
  shippingAddress,
  customerDetails,
  onSuccess,
  onFailure,
  onClose
}) {
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('idle') // idle, creating, processing, success, failed
  const [error, setError] = useState(null)
  const [orderData, setOrderData] = useState(null)

  const handlePayment = async () => {
    try {
      setLoading(true)
      setStatus('creating')
      setError(null)

      // Load Razorpay script
      await loadRazorpayScript()

      // Create order via backend
      const result = await createOrder({
        amount: totalAmount,
        cart_items: cartItems,
        shipping_address: shippingAddress,
        customer_details: customerDetails
      })

      if (!result.success) {
        throw new Error(result.error || 'Failed to create order')
      }

      setOrderData(result)
      setStatus('processing')

      // Initialize Razorpay checkout
      const options = {
        key: result.keyId,
        amount: result.amount,
        currency: result.currency,
        name: 'VASHTRAM',
        description: 'Premium Fashion Order',
        order_id: result.orderId,
        image: '/logo.png', // Your logo URL
        prefill: {
          name: customerDetails?.name || '',
          email: customerDetails?.email || '',
          contact: customerDetails?.phone || ''
        },
        theme: {
          color: '#D4AF37' // Gold color
        },
        modal: {
          ondismiss: () => {
            setStatus('idle')
            setLoading(false)
            onClose?.()
          }
        },
        handler: async (response) => {
          // Payment successful - verify on backend
          setStatus('verifying')
          
          const verifyResult = await verifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            payment_method: response.method || 'unknown'
          })

          if (verifyResult.success) {
            setStatus('success')
            onSuccess?.({
              orderId: result.dbOrderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id
            })
          } else {
            setStatus('failed')
            setError(verifyResult.error || 'Payment verification failed')
            onFailure?.(verifyResult.error)
          }
        }
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()

    } catch (err) {
      console.error('Payment error:', err)
      setStatus('failed')
      setError(err.message || 'Payment failed')
      onFailure?.(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {status === 'success' ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center py-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <CheckCircle className="text-green-400" size={40} />
            </motion.div>
            <h3 className="text-2xl font-display font-bold text-white mb-2">
              Payment Successful!
            </h3>
            <p className="text-white/60">
              Your order has been placed successfully.
            </p>
          </motion.div>
        ) : status === 'failed' ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center py-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <XCircle className="text-red-400" size={40} />
            </motion.div>
            <h3 className="text-xl font-display font-bold text-white mb-2">
              Payment Failed
            </h3>
            <p className="text-white/60 mb-4">{error}</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handlePayment}
              className="px-6 py-3 bg-gold/20 text-gold rounded-lg hover:bg-gold hover:text-black transition-colors"
            >
              Try Again
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {/* Payment Summary */}
            <div className="bg-white/5 rounded-xl p-6 mb-6">
              <h4 className="text-white font-semibold mb-4 flex items-center">
                <CreditCard className="mr-2 text-gold" size={20} />
                Payment Summary
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-white/60">
                  <span>Subtotal</span>
                  <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <div className="border-t border-white/10 pt-2 mt-2">
                  <div className="flex justify-between text-white font-bold text-lg">
                    <span>Total</span>
                    <span className="text-gold">₹{totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Pay Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handlePayment}
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-gold/80 to-gold text-black font-bold rounded-xl hover:from-gold hover:to-gold/80 transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>
                    {status === 'creating' && 'Creating Order...'}
                    {status === 'processing' && 'Opening Payment...'}
                    {status === 'verifying' && 'Verifying Payment...'}
                  </span>
                </>
              ) : (
                <>
                  <span>Pay Now</span>
                  <span className="text-sm opacity-80">₹{totalAmount.toLocaleString('en-IN')}</span>
                </>
              )}
            </motion.button>

            <p className="text-center text-white/40 text-sm mt-4">
              Secure payment powered by Razorpay
            </p>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
