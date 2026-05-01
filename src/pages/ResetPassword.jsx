import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, Eye, EyeOff, Loader2, CheckCircle, AlertCircle, Shield, ArrowRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase, updatePassword } from '../lib/supabase'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [verifying, setVerifying] = useState(true)
  const [isValidSession, setIsValidSession] = useState(false)

  // Handle password recovery flow
  useEffect(() => {
    let authListener = null
    let mounted = true
    
    const verifySession = async () => {
      try {
        // Check URL hash for auth token from email link
        const hash = window.location.hash
        const hasAuthToken = hash && (hash.includes('access_token') || hash.includes('type=recovery'))
        
        console.log('URL hash present:', hasAuthToken)
        
        if (hasAuthToken) {
          // Supabase will auto-process the hash, wait a moment then check session
          await new Promise(resolve => setTimeout(resolve, 500))
          
          const { data: { session }, error: sessionError } = await supabase.auth.getSession()
          
          if (sessionError) {
            console.error('Session error:', sessionError)
            if (mounted) {
              setError('Invalid or expired reset link.')
              setVerifying(false)
            }
            return
          }
          
          if (session) {
            console.log('Session established from URL hash')
            if (mounted) {
              setIsValidSession(true)
              setVerifying(false)
              // Clean up URL
              window.history.replaceState(null, '', window.location.pathname)
            }
            return
          }
        }
        
        // If no hash, check for existing session
        const { data: { session } } = await supabase.auth.getSession()
        if (session) {
          console.log('Existing session found')
          if (mounted) {
            setIsValidSession(true)
            setVerifying(false)
          }
        }
      } catch (err) {
        console.error('Verification error:', err)
        if (mounted) {
          setError('Failed to verify session.')
          setVerifying(false)
        }
      }
    }

    // Listen for PASSWORD_RECOVERY event
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth event:', event)
      
      if (event === 'PASSWORD_RECOVERY') {
        console.log('PASSWORD_RECOVERY event received')
        if (mounted) {
          setIsValidSession(true)
          setVerifying(false)
        }
      } else if (event === 'SIGNED_IN' && session) {
        console.log('User signed in')
        if (mounted) {
          setIsValidSession(true)
          setVerifying(false)
        }
      }
    })
    
    authListener = subscription

    // Run verification
    verifySession()
    
    // Timeout fallback
    const timeout = setTimeout(() => {
      if (mounted && verifying) {
        console.log('Verification timeout')
        setVerifying(false)
        if (!isValidSession) {
          setError('Unable to verify reset link. Please request a new one.')
        }
      }
    }, 5000)
    
    return () => {
      mounted = false
      clearTimeout(timeout)
      if (authListener) {
        authListener.unsubscribe()
      }
    }
  }, [])

  const validatePassword = (password) => {
    if (password.length < 6) {
      return 'Password must be at least 6 characters long'
    }
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter'
    }
    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter'
    }
    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number'
    }
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Validate passwords match
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    // Validate password strength
    const validationError = validatePassword(newPassword)
    if (validationError) {
      setError(validationError)
      setLoading(false)
      return
    }

    try {
      await updatePassword(newPassword)
      setSuccess(true)
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login')
      }, 3000)
    } catch (err) {
      console.error('Password update error:', err)
      
      // Handle specific error codes
      let errorMessage = 'Failed to update password. Please try again.'
      
      if (err.message?.includes('403') || err.status === 403) {
        errorMessage = 'Your reset link has expired or is invalid. Please request a new password reset link.'
      } else if (err.message?.includes('400')) {
        errorMessage = 'Invalid request. Please check your password and try again.'
      } else if (err.message) {
        errorMessage = err.message
      }
      
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  // Loading state while verifying session
  if (verifying) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-gold animate-spin mx-auto mb-4" />
          <p className="text-white/60">Verifying reset link...</p>
        </div>
      </div>
    )
  }

  // Invalid session state
  if (!isValidSession && !success) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4 py-12">
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md relative z-10"
        >
          <div className="premium-card p-8 md:p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="text-red-400" size={28} />
            </div>
            <h1 className="text-2xl font-display font-bold text-white mb-2">
              Invalid Reset Link
            </h1>
            <p className="text-white/60 text-sm mb-6">
              {error || 'This password reset link is invalid or has expired.'}
            </p>
            <Link
              to="/forgot-password"
              className="inline-flex items-center px-6 py-3 bg-gold text-black font-semibold rounded-lg hover:bg-gold-light transition-colors"
            >
              Request New Link
              <ArrowRight size={18} className="ml-2" />
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 py-12">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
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
              <Shield className="text-gold" size={28} />
            </motion.div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-white mb-2">
              Reset Password
            </h1>
            <p className="text-white/60 text-sm">
              Create a strong, secure password for your account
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
                  Password Updated!
                </h3>
                <p className="text-white/60 text-sm mb-6">
                  Your password has been successfully reset. You will be redirected to the login page shortly.
                </p>
                <Link
                  to="/login"
                  className="inline-flex items-center px-6 py-3 bg-gold text-black font-semibold rounded-lg hover:bg-gold-light transition-colors"
                >
                  Go to Login
                  <ArrowRight size={18} className="ml-2" />
                </Link>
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
                {/* New Password */}
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      required
                      minLength={6}
                      className="w-full bg-white/5 border border-gold/30 rounded-lg pl-12 pr-12 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/50 transition-all duration-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  
                  {/* Password Strength Indicator */}
                  {newPassword && (
                    <div className="mt-2 space-y-1">
                      <div className="flex space-x-1">
                        {[1, 2, 3, 4].map((level) => (
                          <div
                            key={level}
                            className={`h-1 flex-1 rounded-full transition-colors ${
                              newPassword.length >= level * 2
                                ? newPassword.length >= 8 && /[A-Z]/.test(newPassword) && /[0-9]/.test(newPassword)
                                  ? 'bg-green-500'
                                  : 'bg-yellow-500'
                                : 'bg-white/10'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-white/40">
                        {newPassword.length < 6
                          ? 'Too short'
                          : newPassword.length < 8
                          ? 'Weak'
                          : !/[A-Z]/.test(newPassword)
                          ? 'Add uppercase letter'
                          : !/[0-9]/.test(newPassword)
                          ? 'Add a number'
                          : 'Strong password'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      required
                      className="w-full bg-white/5 border border-gold/30 rounded-lg pl-12 pr-12 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/50 transition-all duration-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {confirmPassword && newPassword !== confirmPassword && (
                    <p className="text-red-400 text-xs mt-1">Passwords do not match</p>
                  )}
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={loading || !newPassword || !confirmPassword || newPassword !== confirmPassword}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className="w-full py-3 bg-gradient-to-r from-gold to-gold-light text-black font-semibold rounded-lg hover:shadow-lg hover:shadow-gold/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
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
              </motion.form>
            )}
          </AnimatePresence>

          {/* Security Note */}
          {!success && (
            <div className="mt-8 pt-6 border-t border-gold/20">
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-gold text-xs">💡</span>
                </div>
                <div className="text-white/40 text-xs space-y-1">
                  <p>Password must:</p>
                  <ul className="list-disc list-inside space-y-0.5 ml-1">
                    <li>Be at least 6 characters long</li>
                    <li>Contain uppercase & lowercase letters</li>
                    <li>Include at least one number</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Brand Footer */}
        <div className="text-center mt-8">
          <Link to="/" className="text-2xl font-display font-bold text-gold hover:text-gold-light transition-colors">
            VASHTRAM
          </Link>
          <p className="text-white/40 text-sm mt-1">Secure Password Reset</p>
        </div>
      </motion.div>
    </div>
  )
}
