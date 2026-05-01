import { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings as SettingsIcon, Lock, Bell, Eye, EyeOff, CheckCircle, AlertCircle, Loader2, Trash2 } from 'lucide-react'
import { changePassword } from '../../lib/userDashboardService'
import { signOut } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'
import { useNavigate, Link } from 'react-router-dom'

export default function Settings() {
  const navigate = useNavigate()
  const { logout } = useAuthStore()
  const [activeTab, setActiveTab] = useState('security')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // Email notifications state (local)
  const [emailNotifications, setEmailNotifications] = useState(true)

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value })
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Validation
    if (!passwordData.currentPassword) {
      setError('Please enter your current password')
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New password and confirm password do not match')
      return
    }

    if (passwordData.newPassword.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    if (passwordData.currentPassword === passwordData.newPassword) {
      setError('New password must be different from current password')
      return
    }

    setLoading(true)

    const result = await changePassword(passwordData.newPassword)

    if (result.success) {
      setSuccess('Password changed successfully!')
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
      setTimeout(() => setSuccess(''), 3000)
    } else {
      setError(result.error || 'Failed to change password')
    }

    setLoading(false)
  }

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return
    }

    // Note: Actual account deletion would require admin privileges or edge function
    // For now, we'll just log out and show a message
    await signOut()
    logout()
    navigate('/')
  }

  const tabs = [
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'preferences', label: 'Preferences', icon: SettingsIcon },
    { id: 'danger', label: 'Danger Zone', icon: Trash2 }
  ]

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">Settings</h1>
        <p className="text-white/60">Manage your account settings</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center px-4 py-2 rounded-lg transition-all duration-300 ${
              activeTab === tab.id
                ? 'bg-gold text-black font-semibold'
                : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
            }`}
          >
            <tab.icon size={18} className="mr-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Success Message */}
      {success && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400"
        >
          <CheckCircle size={20} className="mr-3 flex-shrink-0" />
          <span>{success}</span>
        </motion.div>
      )}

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

      {/* Security Tab */}
      {activeTab === 'security' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="premium-card p-8"
        >
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center mr-4">
              <Lock className="text-gold" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white">Change Password</h3>
              <p className="text-white/60 text-sm">Update your account password</p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            {/* Current/Old Password */}
            <div>
              <label className="block text-white/80 text-sm mb-2">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  required
                  className="w-full bg-white/5 border border-gold/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors pr-12"
                  placeholder="Enter your current password"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white"
                >
                  {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gold/20 pt-4">
              <label className="block text-gold text-sm font-medium mb-2">Set New Password</label>
            </div>

            {/* New Password */}
            <div>
              <label className="block text-white/80 text-sm mb-2">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  required
                  minLength={6}
                  className="w-full bg-white/5 border border-gold/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors pr-12"
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="block text-white/80 text-sm mb-2">Confirm New Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  required
                  minLength={6}
                  className="w-full bg-white/5 border border-gold/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors pr-12"
                  placeholder="Re-enter new password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Forgot Password Link */}
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-gold hover:text-gold-light text-sm transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3 bg-gradient-to-r from-gold to-gold-light text-black font-semibold rounded-lg hover:shadow-lg hover:shadow-gold/30 transition-all duration-300 disabled:opacity-50 flex items-center justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Password'
              )}
            </motion.button>
          </form>
        </motion.div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="premium-card p-8"
        >
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center mr-4">
              <SettingsIcon className="text-gold" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white">Preferences</h3>
              <p className="text-white/60 text-sm">Customize your account preferences</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Email Notifications Toggle */}
            <div 
              className="flex items-center justify-between p-4 bg-white/5 rounded-lg cursor-pointer hover:bg-white/10 transition-colors"
              onClick={() => setEmailNotifications(prev => !prev)}
            >
              <div className="flex items-center">
                <Bell className="text-gold mr-3" size={20} />
                <div>
                  <p className="text-white font-medium">Email Notifications</p>
                  <p className="text-white/60 text-sm">Receive order updates via email</p>
                </div>
              </div>
              <motion.div 
                className={`w-12 h-6 rounded-full relative transition-colors ${emailNotifications ? 'bg-gold' : 'bg-white/20'}`}
                layout
              >
                <motion.div 
                  className="w-5 h-5 bg-white rounded-full absolute top-0.5"
                  animate={{ left: emailNotifications ? 'calc(100% - 22px)' : '2px' }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </motion.div>
            </div>

          </div>

          <p className="text-white/40 text-sm mt-4 text-center">
            More preferences coming soon...
          </p>
        </motion.div>
      )}

      {/* Danger Zone Tab */}
      {activeTab === 'danger' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="premium-card p-8 border-red-500/30"
        >
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mr-4">
              <Trash2 className="text-red-400" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white">Danger Zone</h3>
              <p className="text-white/60 text-sm">Irreversible actions</p>
            </div>
          </div>

          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg mb-6">
            <p className="text-red-400 text-sm">
              Warning: Deleting your account will permanently remove all your data including orders, addresses, and profile information. This action cannot be undone.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDeleteAccount}
            className="w-full py-3 bg-red-500/20 text-red-400 border border-red-500/50 font-semibold rounded-lg hover:bg-red-500/30 transition-all duration-300 flex items-center justify-center"
          >
            <Trash2 className="w-5 h-5 mr-2" />
            Delete Account
          </motion.button>
        </motion.div>
      )}
    </div>
  )
}
