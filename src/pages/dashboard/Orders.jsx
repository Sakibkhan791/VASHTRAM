import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag, ChevronDown, Clock, CheckCircle, XCircle, Truck, Package, Loader2, AlertCircle } from 'lucide-react'
import { getUserOrders } from '../../lib/userDashboardService'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expandedOrder, setExpandedOrder] = useState(null)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    setLoading(true)
    const result = await getUserOrders()
    
    if (result.success) {
      setOrders(result.data)
      setError('')
    } else {
      setError(result.error || 'Failed to load orders')
    }
    
    setLoading(false)
  }

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      processing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      shipped: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      delivered: 'bg-green-500/20 text-green-400 border-green-500/30',
      cancelled: 'bg-red-500/20 text-red-400 border-red-500/30'
    }

    const icons = {
      pending: Clock,
      processing: Package,
      shipped: Truck,
      delivered: CheckCircle,
      cancelled: XCircle
    }

    const Icon = icons[status] || Clock
    const style = styles[status] || styles.pending

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${style}`}>
        <Icon size={12} className="mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-gold animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">My Orders</h1>
        <p className="text-white/60">View and track your orders</p>
      </div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400"
        >
          <AlertCircle size={20} className="mr-3 flex-shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="premium-card p-4 text-center">
          <p className="text-white/60 text-sm mb-1">Total Orders</p>
          <p className="text-2xl font-bold text-white">{orders.length}</p>
        </div>
        <div className="premium-card p-4 text-center">
          <p className="text-white/60 text-sm mb-1">Pending</p>
          <p className="text-2xl font-bold text-yellow-400">
            {orders.filter(o => o.status === 'pending').length}
          </p>
        </div>
        <div className="premium-card p-4 text-center">
          <p className="text-white/60 text-sm mb-1">Delivered</p>
          <p className="text-2xl font-bold text-green-400">
            {orders.filter(o => o.status === 'delivered').length}
          </p>
        </div>
        <div className="premium-card p-4 text-center">
          <p className="text-white/60 text-sm mb-1">Total Spent</p>
          <p className="text-2xl font-bold text-gold">
            {formatCurrency(orders.reduce((sum, o) => sum + (o.total_amount || 0), 0))}
          </p>
        </div>
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="premium-card p-12 text-center">
          <ShoppingBag className="w-16 h-16 text-gold/40 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No Orders Yet</h3>
          <p className="text-white/60 mb-6">You haven't placed any orders yet.</p>
          <a 
            href="/products" 
            className="inline-flex items-center px-6 py-3 bg-gold text-black font-semibold rounded-lg hover:bg-gold-light transition-colors"
          >
            Start Shopping
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="premium-card overflow-hidden"
            >
              <div 
                className="p-6 cursor-pointer"
                onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center">
                      <ShoppingBag className="text-gold" size={24} />
                    </div>
                    <div>
                      <p className="text-white font-semibold">Order #{order.id.slice(-8).toUpperCase()}</p>
                      <p className="text-white/60 text-sm">{formatDate(order.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-white font-semibold">{formatCurrency(order.total_amount)}</span>
                    {getStatusBadge(order.status)}
                    <motion.div
                      animate={{ rotate: expandedOrder === order.id ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ChevronDown className="text-gold" size={20} />
                    </motion.div>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {expandedOrder === order.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="border-t border-gold/20"
                  >
                    <div className="p-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="text-gold font-semibold mb-3">Order Details</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-white/60">Order ID</span>
                              <span className="text-white">{order.id}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-white/60">Order Date</span>
                              <span className="text-white">{formatDate(order.created_at)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-white/60">Status</span>
                              {getStatusBadge(order.status)}
                            </div>
                            <div className="flex justify-between">
                              <span className="text-white/60">Total Amount</span>
                              <span className="text-white font-semibold">{formatCurrency(order.total_amount)}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="text-gold font-semibold mb-3">Shipping Status</h4>
                          <div className="space-y-3">
                            <div className="flex items-center space-x-3">
                              <div className={`w-3 h-3 rounded-full ${order.status === 'pending' ? 'bg-yellow-400' : 'bg-green-400'}`} />
                              <span className="text-white/80 text-sm">Order Placed</span>
                            </div>
                            <div className="flex items-center space-x-3">
                              <div className={`w-3 h-3 rounded-full ${order.status === 'processing' ? 'bg-yellow-400' : order.status === 'pending' ? 'bg-white/20' : 'bg-green-400'}`} />
                              <span className="text-white/80 text-sm">Processing</span>
                            </div>
                            <div className="flex items-center space-x-3">
                              <div className={`w-3 h-3 rounded-full ${order.status === 'shipped' ? 'bg-yellow-400' : ['pending', 'processing'].includes(order.status) ? 'bg-white/20' : 'bg-green-400'}`} />
                              <span className="text-white/80 text-sm">Shipped</span>
                            </div>
                            <div className="flex items-center space-x-3">
                              <div className={`w-3 h-3 rounded-full ${order.status === 'delivered' ? 'bg-green-400' : 'bg-white/20'}`} />
                              <span className="text-white/80 text-sm">Delivered</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
