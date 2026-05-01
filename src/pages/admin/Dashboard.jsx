import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, 
  Users, 
  ShoppingBag, 
  DollarSign, 
  Package,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  ExternalLink,
  Sparkles
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import StatCard from '../../components/StatCard'
import { SkeletonCard, SkeletonTable, SkeletonGrid } from '../../components/Skeleton'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalUsers: 0,
    totalProducts: 0,
    recentOrders: [],
    loading: true,
    error: null
  })

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setStats(prev => ({ ...prev, loading: true, error: null }))
      
      const [ordersRes, usersRes, productsRes] = await Promise.all([
        supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('users').select('*'),
        supabase.from('products').select('*')
      ])

      if (ordersRes.error) throw ordersRes.error
      if (usersRes.error) throw usersRes.error
      if (productsRes.error) throw productsRes.error

      const orders = ordersRes.data || []
      const users = usersRes.data || []
      const products = productsRes.data || []

      const totalRevenue = orders.reduce((sum, order) => sum + (order.total_amount || 0), 0)

      setStats({
        totalOrders: orders.length,
        totalRevenue,
        totalUsers: users.length,
        totalProducts: products.length,
        recentOrders: orders,
        loading: false,
        error: null
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setStats(prev => ({ 
        ...prev, 
        loading: false, 
        error: error.message 
      }))
    }
  }

  const quickActions = [
    { label: 'Add New Product', icon: Plus, href: '/admin/products', color: 'from-gold/20 to-gold/5' },
    { label: 'View All Orders', icon: Package, href: '/admin/orders', color: 'from-blue-500/20 to-blue-500/5' },
    { label: 'Manage Users', icon: Users, href: '/admin/users', color: 'from-purple-500/20 to-purple-500/5' },
    { label: 'View Store', icon: ExternalLink, href: '/home', color: 'from-green-500/20 to-green-500/5', external: true }
  ]

  if (stats.loading) {
    return (
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-3"
        >
          <Sparkles className="text-gold" size={28} />
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Dashboard</h1>
            <p className="text-white/50 text-sm">Welcome back, Admin</p>
          </div>
        </motion.div>
        <SkeletonGrid count={4} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SkeletonTable rows={5} />
          <SkeletonTable rows={4} />
        </div>
      </div>
    )
  }

  if (stats.error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20"
      >
        <div className="p-4 bg-red-500/10 rounded-full mb-4">
          <Package className="text-red-400" size={48} />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">Failed to load dashboard</h3>
        <p className="text-white/50 mb-6">{stats.error}</p>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={fetchDashboardData}
          className="px-6 py-3 bg-gold text-black rounded-xl font-medium hover:bg-gold/90 transition-colors"
        >
          Try Again
        </motion.button>
      </motion.div>
    )
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gold/20 rounded-xl">
            <Sparkles className="text-gold" size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Dashboard</h1>
            <p className="text-white/50 text-sm">Welcome back, Admin</p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={fetchDashboardData}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/70 rounded-xl text-sm transition-colors"
        >
          Refresh
        </motion.button>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          icon={Package}
          trend="up"
          trendValue="+12%"
          delay={0}
        />
        <StatCard
          title="Total Revenue"
          value={`₹${stats.totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          trend="up"
          trendValue="+8%"
          delay={1}
        />
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon={Users}
          trend="up"
          trendValue="+25%"
          delay={2}
        />
        <StatCard
          title="Products"
          value={stats.totalProducts}
          icon={ShoppingBag}
          trend="up"
          trendValue="+5%"
          delay={3}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="lg:col-span-2 bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl p-6 border border-gold/10"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-display font-bold text-white flex items-center">
              <Package className="text-gold mr-3" size={22} />
              Recent Orders
            </h2>
            <a href="/admin/orders" className="text-gold hover:text-gold/80 text-sm flex items-center group">
              View All
              <ArrowUpRight size={16} className="ml-1 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
          
          {stats.recentOrders.length === 0 ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-white/60 text-center py-8"
            >
              No orders yet
            </motion.p>
          ) : (
            <motion.div 
              className="space-y-4"
              initial="hidden"
              animate="visible"
              variants={{
                visible: { transition: { staggerChildren: 0.08 } }
              }}
            >
              {stats.recentOrders.map((order, index) => (
                <motion.div
                  key={order.id}
                  variants={{
                    hidden: { opacity: 0, x: -20 },
                    visible: { opacity: 1, x: 0 }
                  }}
                  whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center justify-between p-4 bg-black rounded-lg border border-gold/10 cursor-pointer"
                >
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-gold/10 rounded-lg">
                      <Package className="text-gold" size={18} />
                    </div>
                    <div>
                      <p className="text-white font-medium">Order #{order.id.slice(-8).toUpperCase()}</p>
                      <p className="text-white/50 text-sm">
                        {new Date(order.created_at).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gold font-semibold">₹{order.total_amount?.toLocaleString()}</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      order.status === 'delivered' ? 'bg-green-500/20 text-green-400' :
                      order.status === 'shipped' ? 'bg-blue-500/20 text-blue-400' :
                      order.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                    </span>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl p-6 border border-gold/10"
        >
          <h2 className="text-xl font-display font-bold text-white mb-6 flex items-center">
            <Sparkles className="text-gold mr-3" size={22} />
            Quick Actions
          </h2>
          <div className="space-y-3">
            {quickActions.map((action, index) => (
              <motion.a
                key={action.label}
                href={action.href}
                target={action.external ? '_blank' : undefined}
                rel={action.external ? 'noopener noreferrer' : undefined}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.6 + index * 0.1 }}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center justify-between p-4 bg-gradient-to-r ${action.color} rounded-xl border border-white/5 hover:border-gold/20 transition-all duration-300 group cursor-pointer`}
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors">
                    <action.icon className="text-white" size={18} />
                  </div>
                  <span className="text-white font-medium">{action.label}</span>
                </div>
                <ArrowUpRight className="text-white/40 group-hover:text-gold transition-colors" size={18} />
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
