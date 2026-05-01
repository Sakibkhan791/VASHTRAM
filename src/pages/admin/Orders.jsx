import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, Package, Check, X, Truck, Eye, Loader2, 
  Calendar, User, DollarSign, ChevronLeft, ChevronRight,
  FileText
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, user:users(name, email), order_items(*, product:products(name, images))')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setOrders(data || [])
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId)
      
      if (error) throw error
      
      window.showAdminToast?.(`Order marked as ${newStatus}`, 'success')
      fetchOrders()
    } catch (error) {
      console.error('Error updating order:', error)
      window.showAdminToast?.('Failed to update order status', 'error')
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
      shipped: 'bg-blue-500/20 text-blue-500 border-blue-500/30',
      delivered: 'bg-green-500/20 text-green-500 border-green-500/30',
      cancelled: 'bg-red-500/20 text-red-500 border-red-500/30'
    }
    return colors[status] || 'bg-white/10 text-white/60 border-white/20'
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.user?.email?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  const paginatedOrders = filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center space-x-3"
      >
        <div className="p-2 bg-gold/20 rounded-xl">
          <Package className="text-gold" size={28} />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Orders</h1>
          <p className="text-white/50 text-sm">Manage customer orders</p>
        </div>
      </motion.div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold/60" size={18} />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-gold/20 rounded-lg pl-10 pr-4 py-2 text-white placeholder-white/40 focus:border-gold focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white/5 border border-gold/20 rounded-lg px-4 py-2 text-white focus:border-gold focus:outline-none"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-gradient-to-r from-[#1A1A1A] to-[#0F0F0F] rounded-xl h-24 border border-gold/10"
            >
              <div className="flex items-center h-full px-6 space-x-4">
                <div className="w-12 h-12 bg-white/5 rounded-lg animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-white/10 rounded w-48 animate-pulse" />
                  <div className="h-3 bg-white/5 rounded w-32 animate-pulse" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20"
        >
          <div className="p-4 bg-white/5 rounded-full mb-4">
            <FileText className="text-white/30" size={48} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No orders found</h3>
          <p className="text-white/50">{searchQuery ? 'Try adjusting your filters' : 'Orders will appear here'}</p>
        </motion.div>
      ) : (
        <div className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl border border-gold/10 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-black/50 border-b border-gold/20">
                <tr>
                  <th className="text-left text-white/60 font-medium py-4 px-6">Order ID</th>
                  <th className="text-left text-white/60 font-medium py-4 px-6">Customer</th>
                  <th className="text-left text-white/60 font-medium py-4 px-6">Total</th>
                  <th className="text-left text-white/60 font-medium py-4 px-6">Status</th>
                  <th className="text-left text-white/60 font-medium py-4 px-6">Date</th>
                  <th className="text-left text-white/60 font-medium py-4 px-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                {paginatedOrders.map((order, index) => (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    whileHover={{ backgroundColor: 'rgba(255,255,255,0.08)', scale: 1.005 }}
                    className="border-b border-gold/10 transition-colors cursor-pointer"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-gold/10 rounded-lg">
                          <FileText className="text-gold" size={16} />
                        </div>
                        <span className="text-white font-medium">#{order.id.slice(-8).toUpperCase()}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                          <User className="text-white/60" size={14} />
                        </div>
                        <div>
                          <p className="text-white font-medium">{order.user?.name || 'Guest'}</p>
                          <p className="text-white/50 text-sm">{order.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-gold font-semibold">₹{order.total_amount?.toLocaleString()}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-sm border ${getStatusColor(order.status)}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2 text-white/60">
                        <Calendar size={14} />
                        <span>{new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 text-white/60 hover:text-gold transition-colors"
                        >
                          <Eye size={18} />
                        </button>
                        {order.status === 'pending' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'shipped')}
                            className="p-2 text-white/60 hover:text-blue-400 transition-colors"
                            title="Mark as Shipped"
                          >
                            <Truck size={18} />
                          </button>
                        )}
                        {order.status === 'shipped' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'delivered')}
                            className="p-2 text-white/60 hover:text-green-400 transition-colors"
                            title="Mark as Delivered"
                          >
                            <Check size={18} />
                          </button>
                        )}
                        {order.status !== 'cancelled' && order.status !== 'delivered' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'cancelled')}
                            className="p-2 text-white/60 hover:text-red-400 transition-colors"
                            title="Cancel Order"
                          >
                            <X size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {filteredOrders.length > itemsPerPage && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gold/20">
              <span className="text-white/50 text-sm">
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredOrders.length)} of {filteredOrders.length} orders
              </span>
              <div className="flex items-center space-x-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 bg-white/5 rounded-lg text-white/60 hover:text-white disabled:opacity-30 transition-colors"
                >
                  <ChevronLeft size={20} />
                </motion.button>
                <span className="text-white/60 text-sm px-3">
                  Page {currentPage} of {Math.ceil(filteredOrders.length / itemsPerPage)}
                </span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentPage(p => Math.min(Math.ceil(filteredOrders.length / itemsPerPage), p + 1))}
                  disabled={currentPage === Math.ceil(filteredOrders.length / itemsPerPage)}
                  className="p-2 bg-white/5 rounded-lg text-white/60 hover:text-white disabled:opacity-30 transition-colors"
                >
                  <ChevronRight size={20} />
                </motion.button>
              </div>
            </div>
          )}
        </div>
      )}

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
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 50 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-black border border-gold/30 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-gold/20 flex items-center justify-between sticky top-0 bg-[#1A1A1A]/95 backdrop-blur-sm z-10 rounded-t-2xl">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gold/20 rounded-lg">
                  <FileText className="text-gold" size={24} />
                </div>
                <h2 className="text-2xl font-display font-bold text-white">
                  Order Details
                </h2>
              </div>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-white/60 hover:text-white transition-colors"
              >
                <X size={24} />
              </motion.button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-lg p-4 border border-gold/10">
                  <p className="text-white/60 text-sm mb-1">Order ID</p>
                  <p className="text-white font-medium">#{selectedOrder.id.slice(-8)}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4 border border-gold/10">
                  <p className="text-white/60 text-sm mb-1">Status</p>
                  <span className={`px-3 py-1 rounded-full text-sm border ${getStatusColor(selectedOrder.status)}`}>
                    {selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1)}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-white font-medium mb-4">Items</h3>
                <div className="space-y-3">
                  {selectedOrder.order_items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center space-x-4 p-3 bg-white/5 rounded-lg border border-gold/10"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={item.product?.images?.[0] || 'https://via.placeholder.com/100x100'}
                          alt={item.product?.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-medium">{item.product?.title}</p>
                        <p className="text-white/60 text-sm">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-gold font-semibold">₹{item.price}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gold/20 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-white font-semibold">Total</span>
                  <p className="text-gold font-bold text-xl">₹{selectedOrder.total_amount}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  )
}
