import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, Routes, Route } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users, 
  Package, 
  FolderTree, 
  LogOut, 
  Menu, 
  X,
  ChevronRight,
  Store,
  Crown,
  MessageSquare,
  Mail,
  Settings,
  Star
} from 'lucide-react'
import { signOut } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'
import { useToast } from '../hooks/useToast'
import Toast from '../components/Toast'
import AdminDashboard from '../pages/admin/Dashboard'
import AdminProducts from '../pages/admin/Products'
import AdminOrders from '../pages/admin/Orders'
import AdminUsers from '../pages/admin/Users'
import AdminCategories from '../pages/admin/categories/CategoriesPage'
import AdminComplaints from '../pages/admin/AdminComplaints'
import AdminContact from '../pages/admin/AdminContact'
import AdminSettings from '../pages/admin/AdminSettings'
import AdminBestsellers from '../pages/admin/AdminBestsellers'

// HARDCODED ADMIN EMAIL - ONLY THIS EMAIL CAN ACCESS ADMIN
const ADMIN_EMAIL = 'kagency786@gmail.com'

export default function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout, user } = useAuthStore()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { toast, showToast, hideToast } = useToast()

  // Extra security - redirect if not admin email
  // This check is redundant (also in App.jsx) but adds defense in depth
  if (user?.email !== ADMIN_EMAIL) {
    return <Navigate to="/" replace />
  }

  const handleLogout = async () => {
    await signOut()
    logout()
    showToast('Logged out successfully', 'info')
    navigate('/')
  }

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/products', label: 'Products', icon: ShoppingBag },
    { path: '/admin/orders', label: 'Orders', icon: Package },
    { path: '/admin/users', label: 'Users', icon: Users },
    { path: '/admin/categories', label: 'Categories', icon: FolderTree },
    { path: '/admin/bestsellers', label: 'Bestsellers', icon: Star },
    { path: '/admin/contact', label: 'Contact', icon: Mail },
    { path: '/admin/complaints', label: 'Complaints', icon: MessageSquare },
    { path: '/admin/settings', label: 'Settings', icon: Settings },
  ]

  const isActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin'
    }
    return location.pathname.startsWith(path)
  }

  // Context for toast in child components
  window.showAdminToast = showToast

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex overflow-hidden">
      <motion.aside
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-black border-r border-gold/20 transform transition-transform duration-300 lg:transform-none ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col bg-gradient-to-b from-[#111111] to-[#0A0A0A]">
          <div className="p-6 border-b border-gold/20">
            <Link to="/" className="flex items-center space-x-3">
              <div className="p-2 bg-gold/20 rounded-lg">
                <Crown className="text-gold" size={24} />
              </div>
              <div>
                <span className="text-xl font-display font-bold gold-gradient-text tracking-wider">
                  VASHTRAM
                </span>
                <p className="text-gold/60 text-xs tracking-widest uppercase">Admin Panel</p>
              </div>
            </Link>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {menuItems.map((item, index) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`group flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                    isActive(item.path)
                      ? 'bg-gradient-to-r from-gold/20 to-gold/5 text-gold border border-gold/20'
                      : 'text-white/60 hover:bg-white/5 hover:text-white border border-transparent'
                  }`}
                >
                  <motion.div
                    whileHover={{ rotate: 5 }}
                    transition={{ duration: 0.2 }}
                  >
                    <item.icon size={20} className={isActive(item.path) ? 'text-gold' : 'text-white/50 group-hover:text-gold'} />
                  </motion.div>
                  <span className="font-medium">{item.label}</span>
                  {isActive(item.path) && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-gold"
                    />
                  )}
                </Link>
              </motion.div>
            ))}
          </nav>

          <div className="p-4 border-t border-gold/20 space-y-2">
            {user && (
              <div className="px-4 py-3 mb-2">
                <p className="text-white/40 text-xs uppercase tracking-wider">Logged in as</p>
                <p className="text-white/80 text-sm truncate">{user.email}</p>
              </div>
            )}
            <Link 
              to="/home" 
              className="flex items-center space-x-3 px-4 py-3 rounded-xl text-white/60 hover:bg-white/5 hover:text-white transition-all duration-300 group border border-transparent hover:border-gold/20"
            >
              <Store size={18} className="group-hover:text-gold transition-colors" />
              <span className="font-medium">Back to Store</span>
            </Link>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-400/80 hover:bg-red-500/10 hover:text-red-400 transition-all duration-300 border border-transparent hover:border-red-500/20"
            >
              <LogOut size={18} />
              <span className="font-medium">Logout</span>
            </motion.button>
          </div>
        </div>
      </motion.aside>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <header className="lg:hidden bg-[#0A0A0A] border-b border-gold/20 p-4 flex items-center justify-between sticky top-0 z-30">
          <span className="text-xl font-display font-bold gold-gradient-text">
            VASHTRAM
          </span>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-white/80 hover:text-gold transition-colors"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#0A0A0A]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Routes>
              <Route path="/" element={<AdminDashboard />} />
              <Route path="/products" element={<AdminProducts />} />
              <Route path="/orders" element={<AdminOrders />} />
              <Route path="/users" element={<AdminUsers />} />
              <Route path="/categories" element={<AdminCategories />} />
              <Route path="/contact" element={<AdminContact />} />
              <Route path="/complaints" element={<AdminComplaints />} />
              <Route path="/settings" element={<AdminSettings />} />
              <Route path="/bestsellers" element={<AdminBestsellers />} />
            </Routes>
          </motion.div>
        </main>
      </div>

      <AnimatePresence>
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            duration={toast.duration}
            onClose={hideToast}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
