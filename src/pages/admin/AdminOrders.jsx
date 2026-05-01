import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Package, 
  Search, 
  Filter, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  Clock,
  Eye,
  X,
  Download,
  CreditCard
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [stats, setStats] = useState({
    total: 0,
    paid: 0,
    pending: 0,
    failed: 0,
    revenue: 0
  })

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (*)
        `)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching orders:', error)
        return
      }

      setOrders(data || [])
      
      // Calculate stats
      const stats = {
        total: data?.length || 0,
        paid: data?.filter(o => o.status === 'paid').length || 0,
        pending: data?.filter(o => o.status === 'pending').length || 0,
        failed: data?.filter(o => o.status === 'failed').length || 0,
        revenue: data?.filter(o => o.status === 'paid').reduce((sum, o) => sum + o.amount, 0) || 0
      }
      setStats(stats)
    } catch (err) {
      console.error('Unexpected error:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.razorpay_order_id?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  const getStatusIcon = (status) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="text-green-400" size={18} />
      case 'pending':
        return <Clock className="text-yellow-400" size={18} />
      case 'failed':
        return <XCircle className="text-red-400" size={18} />
      default:
        return <Package className="text-white/60" size={18} />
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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatAmount = (amount) => {
    return `₹${(amount / 100).toLocaleString('en-IN')}`
  }

  const exportOrders = () => {
    const csvContent = [
      ['Order ID', 'Date', 'Customer', 'Email', 'Amount', 'Status', 'Payment ID'].join(','),
      ...filteredOrders.map(o => [
        o.id,
        new Date(o.created_at).toISOString(),
        o.customer_name || 'N/A',
        o.customer_email || 'N/A',
        formatAmount(o.amount),
        o.status,
        o.razorpay_payment_id || 'N/A'
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `orders_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">Orders Management</h1>
          <p className="text-white/60">View and manage customer orders</p>
        </div>
        <div className="flex items-center space-x-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={exportOrders}
            className="flex items-center space-x-2 px-4 py-2 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <Download size={18} />
            <span>Export CSV</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchOrders}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-gold/20 text-gold rounded-lg hover:bg-gold hover:text-black transition-colors disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </motion.button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Total Orders</p>
              <p className="text-3xl font-bold text-white">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center">
              <Package className="text-gold" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Paid Orders</p>
              <p className="text-3xl font-bold text-green-400">{stats.paid}</p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
              <CheckCircle className="text-green-400" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Pending</p>
              <p className="text-3xl font-bold text-yellow-400">{stats.pending}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center">
              <Clock className="text-yellow-400" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 border border-gold/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-gold">{formatAmount(stats.revenue)}</p>
            </div>
            <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center">
              <CreditCard className="text-gold" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40" size={18} />
          <input
            type="text"
            placeholder="Search orders by ID, email, or customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold transition-colors"
          />
        </div>
        
        <div className="flex items-center space-x-3">
          <Filter size={18} className="text-white/60" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold"
          >
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="animate-spin text-gold" size={32} />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-16 text-white/40">
            <Package size={48} className="mx-auto mb-4 opacity-50" />
            <p>No orders found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-6 py-4 text-left text-white/60 font-medium">Order ID</th>
                  <th className="px-6 py-4 text-left text-white/60 font-medium">Customer</th>
                  <th className="px-6 py-4 text-left text-white/60 font-medium">Amount</th>
                  <th className="px-6 py-4 text-left text-white/60 font-medium">Status</th>
                  <th className="px-6 py-4 text-left text-white/60 font-medium">Date</th>
                  <th className="px-6 py-4 text-left text-white/60 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-white font-medium">#{order.id.slice(0, 8).toUpperCase()}</p>
                        {order.razorpay_order_id && (
                          <p className="text-white/40 text-xs">{order.razorpay_order_id}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-white">{order.customer_name || 'N/A'}</p>
                        <p className="text-white/60 text-sm">{order.customer_email || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gold font-bold">{formatAmount(order.amount)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs border ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        <span className="capitalize">{order.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-white/60 text-sm">{formatDate(order.created_at)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 text-white/60 hover:text-gold transition-colors"
                      >
                        <Eye size={18} />
                      </motion.button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedOrder(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl border border-gold/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-gold/20 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getStatusColor(selectedOrder.status)}`}>
                    {getStatusIcon(selectedOrder.status)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Order Details</h2>
                    <p className="text-white/60 text-sm">#{selectedOrder.id.slice(0, 8).toUpperCase()}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 text-white/60 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6">
                {/* Order Info */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-white/60 text-sm mb-1">Order Date</p>
                    <p className="text-white">{formatDate(selectedOrder.created_at)}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-white/60 text-sm mb-1">Total Amount</p>
                    <p className="text-gold font-bold text-xl">{formatAmount(selectedOrder.amount)}</p>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="mb-6">
                  <h3 className="text-white font-semibold mb-3">Customer Information</h3>
                  <div className="bg-white/5 rounded-lg p-4 space-y-2">
                    <p className="text-white"><span className="text-white/60">Name:</span> {selectedOrder.customer_name || 'N/A'}</p>
                    <p className="text-white"><span className="text-white/60">Email:</span> {selectedOrder.customer_email || 'N/A'}</p>
                    <p className="text-white"><span className="text-white/60">Phone:</span> {selectedOrder.customer_phone || 'N/A'}</p>
                  </div>
                </div>

                {/* Order Items */}
                {selectedOrder.order_items && selectedOrder.order_items.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-white font-semibold mb-3">Order Items</h3>
                    <div className="space-y-3">
                      {selectedOrder.order_items.map((item) => (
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
                          <p className="text-gold font-bold">{formatAmount(item.total)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Payment Info */}
                {selectedOrder.razorpay_payment_id && (
                  <div className="mb-6">
                    <h3 className="text-white font-semibold mb-3">Payment Information</h3>
                    <div className="bg-white/5 rounded-lg p-4 space-y-2">
                      <p className="text-white"><span className="text-white/60">Payment ID:</span> {selectedOrder.razorpay_payment_id}</p>
                      <p className="text-white"><span className="text-white/60">Order ID:</span> {selectedOrder.razorpay_order_id}</p>
                      <p className="text-white"><span className="text-white/60">Method:</span> {selectedOrder.payment_method || 'N/A'}</p>
                    </div>
                  </div>
                )}

                {/* Shipping Address */}
                {selectedOrder.shipping_address && (
                  <div>
                    <h3 className="text-white font-semibold mb-3">Shipping Address</h3>
                    <div className="bg-white/5 rounded-lg p-4">
                      <p className="text-white whitespace-pre-wrap">
                        {selectedOrder.shipping_address.fullName && `${selectedOrder.shipping_address.fullName}\n`}
                        {selectedOrder.shipping_address.address}
                        {selectedOrder.shipping_address.city && `, ${selectedOrder.shipping_address.city}`}
                        {selectedOrder.shipping_address.state && `, ${selectedOrder.shipping_address.state}`}
                        {selectedOrder.shipping_address.pincode && ` - ${selectedOrder.shipping_address.pincode}`}
                        {selectedOrder.shipping_address.phone && `\nPhone: ${selectedOrder.shipping_address.phone}`}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
