import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, ArrowLeft, Loader2, CheckCircle, AlertCircle, KeyRound, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { sendPasswordResetEmail } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'

export default function ForgotPassword() {
  const { user } = useAuthStore()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Email validation
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address')
      setLoading(false)
      return
    }

    try {
      await sendPasswordResetEmail(email)
      setSuccess(true)
    } catch (err) {
      console.error('Password reset error:', err)
      // Don't reveal if email exists for security
      setError('Failed to send reset link. Please check your email and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 py-12">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Card */}
        <div className="premium-card p-8 md:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-4"
            >
              <KeyRound className="text-gold" size={28} />
            </motion.div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-white mb-2">
              Forgot Password?
            </h1>
            <p className="text-white/60 text-sm">
              Enter your email and we'll send you a secure reset link
            </p>
          </div>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 flex items-center p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
              >
                <AlertCircle size={18} className="mr-3 flex-shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Success State */}
          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="text-center py-8"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                  className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6"
                >
                  <CheckCircle className="text-green-400" size={40} />
                </motion.div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Check Your Email
                </h3>
                <p className="text-white/60 text-sm mb-6">
                  We've sent a secure password reset link to{' '}
                  <span className="text-gold">{email}</span>. Click the link in the email to reset your password.
                </p>
                <div className="space-y-3">
                  <p className="text-white/40 text-xs">
                    Didn't receive the email? Check your spam folder or
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setSuccess(false)
                      setEmail('')
                    }}
                    className="text-gold hover:text-gold-light text-sm underline underline-offset-4"
                  >
                    Try again
                  </motion.button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                {/* Email Input */}
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your registered email"
                      required
                      className="w-full bg-white/5 border border-gold/30 rounded-lg pl-12 pr-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/50 transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={loading || !email}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className="w-full py-3 bg-gradient-to-r from-gold to-gold-light text-black font-semibold rounded-lg hover:shadow-lg hover:shadow-gold/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Send Reset Link'
                  )}
                </motion.button>

                {/* Back to Login or Dashboard */}
                <div className="text-center">
                  {user ? (
                    <Link
                      to="/dashboard/settings"
                      className="inline-flex items-center text-white/60 hover:text-gold text-sm transition-colors"
                    >
                      <ArrowLeft size={16} className="mr-2" />
                      Back to Settings
                    </Link>
                  ) : (
                    <Link
                      to="/login"
                      className="inline-flex items-center text-white/60 hover:text-gold text-sm transition-colors"
                    >
                      <ArrowLeft size={16} className="mr-2" />
                      Back to Login
                    </Link>
                  )}
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Security Note */}
          {!success && (
            <div className="mt-8 pt-6 border-t border-gold/20">
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-gold text-xs">🔒</span>
                </div>
                <p className="text-white/40 text-xs">
                  For security, the reset link will expire in 1 hour. If you don't receive the email within a few minutes, check your spam folder.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Brand Footer */}
        <div className="text-center mt-8">
          <Link to="/" className="text-2xl font-display font-bold text-gold hover:text-gold-light transition-colors">
            VASHTRAM
          </Link>
          <p className="text-white/40 text-sm mt-1">Luxury E-commerce</p>
        </div>
      </motion.div>
    </div>
  )
}
