import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Package, ChevronRight, Clock, CheckCircle, XCircle, RefreshCw, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getUserOrders } from '../lib/paymentService'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    setLoading(true)
    const result = await getUserOrders()
    
    if (result.success) {
      setOrders(result.orders)
    }
    
    setLoading(false)
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="text-green-400" size={20} />
      case 'pending':
        return <Clock className="text-yellow-400" size={20} />
      case 'failed':
        return <XCircle className="text-red-400" size={20} />
      default:
        return <Package className="text-white/60" size={20} />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'bg-green-500/20 text-green-400 border-green-500/30'
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
      case 'failed':
        return 'bg-red-500/20 text-red-400 border-red-500/30'
      default:
        return 'bg-white/10 text-white/60 border-white/20'
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black pt-24 px-6 flex items-center justify-center">
        <RefreshCw className="animate-spin text-gold" size={32} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black pt-24 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link to="/" className="flex items-center text-white/60 hover:text-gold mb-4 transition-colors">
            <ArrowLeft size={18} className="mr-2" />
            Back to Home
          </Link>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
            My <span className="gold-gradient-text">Orders</span>
          </h1>
          <p className="text-white/60 mt-2">Track and manage your orders</p>
        </motion.div>

        {orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <Package className="mx-auto text-white/30" size={64} />
            <h2 className="text-xl text-white mt-4 mb-2">No Orders Yet</h2>
            <p className="text-white/60 mb-6">Start shopping to see your orders here</p>
            <Link
              to="/products"
              className="inline-block px-6 py-3 bg-gold/20 text-gold rounded-lg hover:bg-gold hover:text-black transition-colors"
            >
              Browse Products
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedOrder(order)}
                className="bg-white/5 border border-white/10 rounded-xl p-6 cursor-pointer hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                    </div>
                    <div>
                      <p className="text-white font-medium">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                      <p className="text-white/60 text-sm">{formatDate(order.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-gold font-bold">₹{(order.amount / 100).toLocaleString('en-IN')}</p>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <ChevronRight className="text-white/40" size={20} />
                  </div>
                </div>

                {/* Order Items Preview */}
                {order.order_items && order.order_items.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/10 flex items-center space-x-3">
                    {order.order_items.slice(0, 3).map((item, i) => (
                      <div key={i} className="w-12 h-12 rounded-lg bg-white/10 overflow-hidden">
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white/40 text-xs">
                            {item.product_name.charAt(0)}
                          </div>
                        )}
                      </div>
                    ))}
                    {order.order_items.length > 3 && (
                      <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center text-white/60 text-xs">
                        +{order.order_items.length - 3}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {/* Order Detail Modal */}
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedOrder(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl border border-gold/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-gold/20">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white">Order Details</h2>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="text-white/60 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6">
                <div className="flex items-center space-x-4 mb-6">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center ${getStatusColor(selectedOrder.status)}`}>
                    {getStatusIcon(selectedOrder.status)}
                  </div>
                  <div>
                    <p className="text-white font-bold text-lg">Order #{selectedOrder.id.slice(0, 8).toUpperCase()}</p>
                    <p className="text-white/60">{formatDate(selectedOrder.created_at)}</p>
                    <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm border ${getStatusColor(selectedOrder.status)}`}>
                      {selectedOrder.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Order Items */}
                <h3 className="text-white font-semibold mb-4">Items</h3>
                <div className="space-y-3">
                  {selectedOrder.order_items?.map((item) => (
                    <div key={item.id} className="flex items-center space-x-4 bg-white/5 rounded-lg p-3">
                      <div className="w-16 h-16 rounded-lg bg-white/10 overflow-hidden">
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white/40">
                            {item.product_name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-medium">{item.product_name}</p>
                        <p className="text-white/60 text-sm">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-gold font-bold">₹{(item.total / 100).toLocaleString('en-IN')}</p>
                    </div>
                  ))}
                </div>

                {/* Order Summary */}
                <div className="mt-6 pt-6 border-t border-white/10">
                  <div className="flex justify-between text-white mb-2">
                    <span>Total Amount</span>
                    <span className="text-gold font-bold text-xl">₹{(selectedOrder.amount / 100).toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Shipping Address */}
                {selectedOrder.shipping_address && (
                  <div className="mt-6 pt-6 border-t border-white/10">
                    <h3 className="text-white font-semibold mb-2">Shipping Address</h3>
                    <p className="text-white/60 text-sm">
                      {selectedOrder.shipping_address.fullName}<br />
                      {selectedOrder.shipping_address.address}<br />
                      {selectedOrder.shipping_address.city}, {selectedOrder.shipping_address.state} {selectedOrder.shipping_address.pincode}<br />
                      Phone: {selectedOrder.shipping_address.phone}
                    </p>
                  </div>
                )}

                {/* Payment Details */}
                {selectedOrder.razorpay_payment_id && (
                  <div className="mt-6 pt-6 border-t border-white/10">
                    <h3 className="text-white font-semibold mb-2">Payment Details</h3>
                    <p className="text-white/60 text-sm">
                      Payment ID: {selectedOrder.razorpay_payment_id}<br />
                      Order ID: {selectedOrder.razorpay_order_id}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
