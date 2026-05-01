import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from './stores/authStore'
import { useThemeStore } from './stores/themeStore'
import Navbar from './components/Navbar'
// Admin email hardcoded for security - ONLY this email can be admin
const ADMIN_EMAIL = 'kagency786@gmail.com'
import LandingPage from './pages/LandingPage'
import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import Shipping from './pages/Shipping'
import Returns from './pages/Returns'
import SizeGuide from './pages/SizeGuide'
import FAQ from './pages/FAQ'
import Sale from './pages/Sale'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Auth from './pages/Auth'
import UserDashboard from './pages/UserDashboard'
import Orders from './pages/Orders'
import AdminLayout from './layouts/AdminLayout'
import DashboardLayout from './layouts/DashboardLayout'
import CategoryPage from './pages/CategoryPage'
import PageNotFound from './pages/PageNotFound'

function App() {
  const { initialize, isLoading, user, role } = useAuthStore()
  const { initTheme, isDarkMode } = useThemeStore()

  useEffect(() => {
    initialize()
    initTheme() // Initialize theme on app load
  }, [])

  if (isLoading) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center ${isDarkMode ? 'bg-black' : 'bg-[#FAF8F5]'}`}>
        <div className="text-gold text-3xl font-display animate-glow mb-8">VASHTRAM</div>
        <div className={`w-48 h-1 rounded-full overflow-hidden ${isDarkMode ? 'bg-white/10' : 'bg-black/10'}`}>
          <div className="h-full bg-gold animate-pulse" style={{ width: '60%' }} />
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-black' : 'bg-[#FAF8F5]'}`}>
      <Routes>
        <Route path="/admin/*" element={
          user?.email === ADMIN_EMAIL ? <AdminLayout /> : <Navigate to="/" replace />
        } />
        
        <Route path="/" element={<><Navbar /><LandingPage /></>} />
        <Route path="/home" element={<><Navbar /><Home /></>} />
        <Route path="/about" element={<><Navbar /><About /></>} />
        <Route path="/contact" element={<><Navbar /><Contact /></>} />
        <Route path="/shipping" element={<><Navbar /><Shipping /></>} />
        <Route path="/returns" element={<><Navbar /><Returns /></>} />
        <Route path="/size-guide" element={<><Navbar /><SizeGuide /></>} />
        <Route path="/faq" element={<><Navbar /><FAQ /></>} />
        <Route path="/sale" element={<><Navbar /><Sale /></>} />
        <Route path="/products" element={<><Navbar /><Products /></>} />
        <Route path="/category/:slug" element={<><Navbar /><CategoryPage /></>} />
        <Route path="/product/:id" element={<><Navbar /><ProductDetail /></>} />
        <Route path="/cart" element={<><Navbar /><Cart /></>} />
        <Route path="/checkout" element={user ? <><Navbar /><Checkout /></> : <Navigate to="/login" replace />} />
        <Route path="/orders" element={user ? <><Navbar /><Orders /></> : <Navigate to="/login" replace />} />
        <Route path="/login" element={!user ? <Auth /> : <Navigate to="/home" replace />} />
        <Route path="/register" element={!user ? <Auth /> : <Navigate to="/home" replace />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/dashboard/*" element={user ? <DashboardLayout /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<><Navbar /><PageNotFound /></>} />
      </Routes>
      
    </div>
  )
}

export default App
