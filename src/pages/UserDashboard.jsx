import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Package, Heart, User, Settings as SettingsIcon, LogOut, ChevronRight, MapPin, AlertCircle, CheckCircle } from 'lucide-react'
import { supabase, signOut } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'

export default function UserDashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const [activeTab, setActiveTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [profile, setProfile] = useState(null)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const { data: ordersData } = await supabase
        .from('orders')
        .select('*, order_items(*, product:products(*))')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      const { data: wishlistData } = await supabase
        .from('wishlist')
        .select('*, product:products(*)')
        .eq('user_id', user.id)

      const { data: profileData } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

      setOrders(ordersData || [])
      setWishlist(wishlistData || [])
      setProfile(profileData || user)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await signOut()
    logout()
    navigate('/')
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')
    
    // Validation
    if (!passwordData.oldPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordError('All fields are required')
      return
    }
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match')
      return
    }
    
    if (passwordData.newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters')
      return
    }
    
    setIsChangingPassword(true)
    
    try {
      // Verify old password by re-authenticating
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: passwordData.oldPassword
      })
      
      if (signInError) {
        setPasswordError('Old password is incorrect')
        setIsChangingPassword(false)
        return
      }
      
      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      })
      
      if (updateError) {
        setPasswordError(updateError.message)
        setIsChangingPassword(false)
        return
      }
      
      setPasswordSuccess('Password updated successfully!')
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' })
      setShowPasswordForm(false)
      
      // Clear success message after 3 seconds
      setTimeout(() => setPasswordSuccess(''), 3000)
    } catch (error) {
      setPasswordError('An error occurred. Please try again.')
    } finally {
      setIsChangingPassword(false)
    }
  }

  const removeFromWishlist = async (wishlistId) => {
    try {
      await supabase.from('wishlist').delete().eq('id', wishlistId)
      setWishlist(wishlist.filter(item => item.id !== wishlistId))
    } catch (error) {
      console.error('Error removing from wishlist:', error)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'text-yellow-500',
      shipped: 'text-blue-500',
      delivered: 'text-green-500',
      cancelled: 'text-red-500'
    }
    return colors[status] || 'text-white'
  }

  const menuItems = [
    { id: 'orders', label: 'My Orders', icon: Package },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ]

  return (
    <div className="min-h-screen bg-black pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl font-display font-bold text-white mb-12"
        >
          My Account
        </motion.h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="bg-white/5 rounded-lg border border-gold/10 overflow-hidden">
              <div className="p-6 border-b border-gold/10">
                <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mb-4">
                  <User className="text-gold" size={32} />
                </div>
                <h3 className="text-white font-semibold">{profile?.name || user?.email}</h3>
                <p className="text-white/60 text-sm">{user?.email}</p>
              </div>
              
              <nav className="p-4 space-y-2">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === item.id
                        ? 'bg-gold/20 text-gold'
                        : 'text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <item.icon size={20} />
                    <span>{item.label}</span>
                  </button>
                ))}
                
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </nav>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-3"
          >
            <div className="bg-white/5 rounded-lg border border-gold/10 p-6">
              {activeTab === 'orders' && (
                <div>
                  <h2 className="text-2xl font-display font-bold text-white mb-6">
                    My Orders
                  </h2>
                  {orders.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="mx-auto text-gold/40 mb-4" size={48} />
                      <p className="text-white/60">No orders yet</p>
                      <Link to="/products" className="text-gold hover:text-gold-light mt-4 inline-block">
                        Start Shopping
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order) => (
                        <div key={order.id} className="bg-black rounded-lg p-4 border border-gold/10">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <p className="text-white font-medium">Order #{order.id.slice(-8)}</p>
                              <p className="text-white/60 text-sm">
                                {new Date(order.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className={`font-semibold ${getStatusColor(order.status)}`}>
                                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                              </p>
                              <p className="text-gold font-semibold">₹{order.total_amount}</p>
                            </div>
                          </div>
                          <div className="space-y-2">
                            {order.order_items?.map((item) => (
                              <div key={item.id} className="flex items-center space-x-4 py-2 border-t border-gold/10">
                                <div className="w-12 h-12 rounded overflow-hidden flex-shrink-0">
                                  <img
                                    src={item.product?.images?.[0] || 'https://via.placeholder.com/100x100'}
                                    alt={item.product?.title}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-white text-sm truncate">{item.product?.title}</p>
                                  <p className="text-white/60 text-xs">Qty: {item.quantity}</p>
                                </div>
                                <p className="text-gold text-sm">₹{item.price}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'wishlist' && (
                <div>
                  <h2 className="text-2xl font-display font-bold text-white mb-6">
                    My Wishlist
                  </h2>
                  {wishlist.length === 0 ? (
                    <div className="text-center py-12">
                      <Heart className="mx-auto text-gold/40 mb-4" size={48} />
                      <p className="text-white/60">Your wishlist is empty</p>
                      <Link to="/products" className="text-gold hover:text-gold-light mt-4 inline-block">
                        Browse Products
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {wishlist.map((item) => (
                        <div key={item.id} className="bg-black rounded-lg overflow-hidden border border-gold/10">
                          <Link to={`/product/${item.product?.id}`}>
                            <div className="aspect-square overflow-hidden">
                              <img
                                src={item.product?.images?.[0] || 'https://via.placeholder.com/400x400'}
                                alt={item.product?.title}
                                className="w-full h-full object-cover hover:scale-105 transition-transform"
                              />
                            </div>
                          </Link>
                          <div className="p-4">
                            <Link to={`/product/${item.product?.id}`}>
                              <h4 className="text-white font-medium hover:text-gold transition-colors">
                                {item.product?.title}
                              </h4>
                            </Link>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-gold font-semibold">
                                ₹{item.product?.discount_price || item.product?.price}
                              </span>
                              <button
                                onClick={() => removeFromWishlist(item.id)}
                                className="text-white/40 hover:text-red-500 transition-colors"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'profile' && (
                <div>
                  <h2 className="text-2xl font-display font-bold text-white mb-6">
                    Profile Information
                  </h2>
                  <div className="space-y-4">
                    <div className="bg-black rounded-lg p-4 border border-gold/10">
                      <p className="text-white/60 text-sm mb-1">Full Name</p>
                      <p className="text-white">{profile?.name || 'Not set'}</p>
                    </div>
                    <div className="bg-black rounded-lg p-4 border border-gold/10">
                      <p className="text-white/60 text-sm mb-1">Email</p>
                      <p className="text-white">{user?.email}</p>
                    </div>
                    <div className="bg-black rounded-lg p-4 border border-gold/10">
                      <p className="text-white/60 text-sm mb-1">Member Since</p>
                      <p className="text-white">
                        {new Date(user?.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div>
                  <h2 className="text-2xl font-display font-bold text-white mb-6">
                    Account Settings
                  </h2>
                  
                  {passwordSuccess && (
                    <div className="mb-6 bg-green-500/10 border border-green-500/30 rounded-lg p-4 flex items-center space-x-3">
                      <CheckCircle className="text-green-400" size={20} />
                      <p className="text-green-400">{passwordSuccess}</p>
                    </div>
                  )}
                  
                  <div className="space-y-4">
                    {!showPasswordForm ? (
                      <button 
                        onClick={() => setShowPasswordForm(true)}
                        className="w-full bg-black rounded-lg p-4 border border-gold/10 text-left hover:border-gold/30 transition-colors"
                      >
                        <p className="text-white font-medium">Change Password</p>
                        <p className="text-white/60 text-sm">Update your account password</p>
                      </button>
                    ) : (
                      <div className="bg-black rounded-lg p-6 border border-gold/10">
                        <h3 className="text-white font-medium mb-4">Change Password</h3>
                        <form onSubmit={handlePasswordChange} className="space-y-4">
                          <div>
                            <label className="block text-white/60 text-sm mb-2">Old Password</label>
                            <input
                              type="password"
                              value={passwordData.oldPassword}
                              onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                              className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                              placeholder="Enter your current password"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-white/60 text-sm mb-2">New Password</label>
                            <input
                              type="password"
                              value={passwordData.newPassword}
                              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                              className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                              placeholder="Enter new password (min 6 characters)"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-white/60 text-sm mb-2">Confirm New Password</label>
                            <input
                              type="password"
                              value={passwordData.confirmPassword}
                              onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                              className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                              placeholder="Confirm new password"
                              required
                            />
                          </div>
                          
                          {passwordError && (
                            <div className="flex items-center space-x-2 text-red-400 text-sm">
                              <AlertCircle size={16} />
                              <p>{passwordError}</p>
                            </div>
                          )}
                          
                          <div className="flex space-x-3">
                            <button
                              type="submit"
                              disabled={isChangingPassword}
                              className="flex-1 bg-gold text-black font-semibold py-3 rounded-lg hover:bg-gold-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isChangingPassword ? 'Updating...' : 'Update Password'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowPasswordForm(false)
                                setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' })
                                setPasswordError('')
                              }}
                              className="flex-1 bg-white/10 text-white font-semibold py-3 rounded-lg hover:bg-white/20 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                    
                    <button className="w-full bg-black rounded-lg p-4 border border-gold/10 text-left hover:border-gold/30 transition-colors opacity-50 cursor-not-allowed">
                      <p className="text-white font-medium">Email Preferences</p>
                      <p className="text-white/60 text-sm">Manage your email notifications (Coming Soon)</p>
                    </button>
                    <button className="w-full bg-black rounded-lg p-4 border border-red-500/30 text-left hover:bg-red-500/10 transition-colors opacity-50 cursor-not-allowed">
                      <p className="text-red-400 font-medium">Delete Account</p>
                      <p className="text-white/60 text-sm">Permanently delete your account (Coming Soon)</p>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
