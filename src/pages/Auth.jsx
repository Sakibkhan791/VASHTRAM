import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User, Phone, Sparkles, ArrowRight, CheckCircle } from 'lucide-react'
import { signUp, signIn, supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'

export default function Auth() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  // Rate limiting
  const [lastAttempt, setLastAttempt] = useState(0)
  const RATE_LIMIT_DELAY = 3000 // 3 seconds between attempts

  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  })

  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  })

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const validatePhone = (phone) => {
    return /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(phone)
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    
    // Rate limit check
    const now = Date.now()
    if (now - lastAttempt < RATE_LIMIT_DELAY) {
      setError(`Please wait ${Math.ceil((RATE_LIMIT_DELAY - (now - lastAttempt)) / 1000)} seconds before trying again.`)
      return
    }
    setLastAttempt(now)
    
    setIsLoading(true)
    setError('')

    if (!validateEmail(loginData.email)) {
      setError('Please enter a valid email address')
      setIsLoading(false)
      return
    }

    try {
      const data = await signIn(loginData.email, loginData.password)
      
      // HARDCODED ADMIN CHECK - Role determined by email only
      const ADMIN_EMAIL = 'kagency786@gmail.com'
      const role = data.user.email === ADMIN_EMAIL ? 'admin' : 'user'
      
      setUser(data.user, role)
      navigate('/home')
    } catch (err) {
      console.error('Login error:', err)
      
      // Handle specific error messages
      const errorMessage = err.message?.toLowerCase() || ''
      
 if (errorMessage.includes('email not confirmed') || errorMessage.includes('not confirmed')) {
        setError('Please verify your email address before logging in. Check your inbox for the verification link.')
      } else if (errorMessage.includes('invalid login credentials')) {
        setError('Invalid email or password. Please check your credentials and try again.')
      } else if (errorMessage.includes('user not found')) {
        setError('No account found with this email. Please create an account first.')
      } else if (errorMessage.includes('rate limit')) {
        setError('Too many attempts. Please wait a moment and try again.')
      } else {
        setError(err.message || 'Login failed. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    
    // Rate limit check
    const now = Date.now()
    if (now - lastAttempt < RATE_LIMIT_DELAY) {
      setError(`Please wait ${Math.ceil((RATE_LIMIT_DELAY - (now - lastAttempt)) / 1000)} seconds before trying again.`)
      return
    }
    setLastAttempt(now)
    
    setIsLoading(true)
    setError('')
    setSuccess('')

    // Validations
    if (!signupData.name.trim()) {
      setError('Please enter your full name')
      setIsLoading(false)
      return
    }

    if (!validateEmail(signupData.email)) {
      setError('Please enter a valid email address')
      setIsLoading(false)
      return
    }

    if (!validatePhone(signupData.phone)) {
      setError('Please enter a valid phone number')
      setIsLoading(false)
      return
    }

    if (signupData.password.length < 6) {
      setError('Password must be at least 6 characters long')
      setIsLoading(false)
      return
    }

    if (signupData.password !== signupData.confirmPassword) {
      setError('Passwords do not match')
      setIsLoading(false)
      return
    }

    try {
      const data = await signUp(signupData.email, signupData.password, signupData.name, signupData.phone)
      
      if (data.user) {
        // Fallback: Manually insert user if trigger doesn't work
        try {
          const { error: insertError } = await supabase
            .from('users')
            .insert({
              id: data.user.id,
              email: signupData.email,
              name: signupData.name,
              phone: signupData.phone,
              role: 'user', // Always 'user' for new registrations
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })
            .select()
          
          if (insertError) {
            // If insert fails due to duplicate (trigger already created it), that's fine
            if (!insertError.message?.includes('duplicate')) {
              console.error('Error inserting user:', insertError)
            }
          } else {
            console.log('User inserted in DB successfully')
          }
        } catch (insertErr) {
          console.error('Insert error (non-critical):', insertErr)
          // Don't block signup if insert fails - trigger might have handled it
        }
        
        setSuccess('Account created successfully! Please check your email to verify your account before logging in.')
        
        // Clear form
        setSignupData({
          name: '',
          email: '',
          phone: '',
          password: '',
          confirmPassword: ''
        })

        // Switch to login after 3 seconds
        setTimeout(() => {
          setIsLogin(true)
          setSuccess('')
        }, 3000)
      }
    } catch (err) {
      console.error('Signup error:', err)
      
      const errorMessage = err.message?.toLowerCase() || ''
      
      if (errorMessage.includes('already registered') || errorMessage.includes('user already registered')) {
        setError('An account with this email already exists. Please log in instead.')
      } else if (errorMessage.includes('password')) {
        setError('Password is too weak. Please use at least 6 characters.')
      } else if (errorMessage.includes('email')) {
        setError('Please enter a valid email address.')
      } else if (errorMessage.includes('rate limit')) {
        setError('Too many attempts. Please wait a moment before trying again.')
      } else {
        setError(err.message || 'Failed to create account. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex">
      {/* Left Side - Visual */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-gold/20 via-black to-black" />
        
        {/* Animated Circles */}
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/4 left-1/4 w-96 h-96 border border-gold/20 rounded-full"
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-1/4 right-1/4 w-64 h-64 border border-gold/10 rounded-full"
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center items-center w-full p-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            {/* Logo */}
            <Link to="/" className="inline-flex items-center space-x-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-gold to-yellow-600 rounded-full flex items-center justify-center">
                <Sparkles className="text-black" size={24} />
              </div>
              <span className="text-4xl font-display font-bold gold-gradient-text">
                VASHTRAM
              </span>
            </Link>

            {/* Tagline */}
            <h2 className="text-3xl font-display font-bold text-white mb-4">
              Premium Fashion<br />
              <span className="gold-gradient-text">For Modern You</span>
            </h2>
            <p className="text-white/60 text-lg max-w-md">
              Discover our curated collection of luxury fashion pieces. 
              Join thousands of satisfied customers worldwide.
            </p>

            {/* Features */}
            <div className="mt-12 space-y-4">
              {['Exclusive Designer Collections', 'Free Shipping Worldwide', '24/7 Premium Support'].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="flex items-center space-x-3 text-white/80"
                >
                  <div className="w-6 h-6 rounded-full bg-gold/20 flex items-center justify-center">
                    <CheckCircle className="text-gold" size={14} />
                  </div>
                  <span>{feature}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black to-transparent" />
      </div>

      {/* Right Side - Forms */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Toggle Tabs */}
          <div className="flex mb-8 bg-white/5 rounded-lg p-1">
            <button
              onClick={() => {
                setIsLogin(true)
                setError('')
                setSuccess('')
              }}
              className={`flex-1 py-3 rounded-md font-medium transition-all duration-300 ${
                isLogin 
                  ? 'bg-gold text-black' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setIsLogin(false)
                setError('')
                setSuccess('')
              }}
              className={`flex-1 py-3 rounded-md font-medium transition-all duration-300 ${
                !isLogin 
                  ? 'bg-gold text-black' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Form Container */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
            <AnimatePresence mode="wait">
              {isLogin ? (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="text-2xl font-display font-bold text-white mb-2">
                    Welcome Back
                  </h2>
                  <p className="text-white/60 mb-6">
                    Sign in to continue your luxury experience
                  </p>

                  <form onSubmit={handleLogin} className="space-y-5">
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
                      >
                        {error}
                      </motion.div>
                    )}

                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-2">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
                        <input
                          type="email"
                          value={loginData.email}
                          onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                          required
                          className="w-full bg-white/5 border border-gold/20 rounded-lg pl-12 pr-4 py-3 text-white placeholder-white/40 focus:border-gold focus:outline-none transition-colors"
                          placeholder="you@example.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-2">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={loginData.password}
                          onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                          required
                          className="w-full bg-white/5 border border-gold/20 rounded-lg pl-12 pr-12 py-3 text-white placeholder-white/40 focus:border-gold focus:outline-none transition-colors"
                          placeholder="Enter your password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-gold transition-colors"
                        >
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          className="w-4 h-4 rounded border-gold/20 bg-white/5 text-gold focus:ring-gold"
                        />
                        <span className="text-white/60">Remember me</span>
                      </label>
                      <Link to="/forgot-password" className="text-gold hover:text-gold-light transition-colors">
                        Forgot password?
                      </Link>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-4 bg-gradient-to-r from-gold to-yellow-600 text-black font-bold rounded-lg hover:from-yellow-500 hover:to-yellow-700 transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50"
                    >
                      {isLoading ? (
                        <div className="w-6 h-6 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>Sign In</span>
                          <ArrowRight size={20} />
                        </>
                      )}
                    </motion.button>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="signup"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="text-2xl font-display font-bold text-white mb-2">
                    Create Account
                  </h2>
                  <p className="text-white/60 mb-6">
                    Join the world of luxury fashion
                  </p>

                  <form onSubmit={handleSignup} className="space-y-4">
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
                      >
                        {error}
                      </motion.div>
                    )}

                    {success && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm"
                      >
                        {success}
                      </motion.div>
                    )}

                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-2">
                        Full Name *
                      </label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
                        <input
                          type="text"
                          value={signupData.name}
                          onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                          required
                          className="w-full bg-white/5 border border-gold/20 rounded-lg pl-12 pr-4 py-3 text-white placeholder-white/40 focus:border-gold focus:outline-none transition-colors"
                          placeholder="John Doe"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-2">
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
                        <input
                          type="email"
                          value={signupData.email}
                          onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                          required
                          className="w-full bg-white/5 border border-gold/20 rounded-lg pl-12 pr-4 py-3 text-white placeholder-white/40 focus:border-gold focus:outline-none transition-colors"
                          placeholder="you@example.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-2">
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
                        <input
                          type="tel"
                          value={signupData.phone}
                          onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })}
                          required
                          className="w-full bg-white/5 border border-gold/20 rounded-lg pl-12 pr-4 py-3 text-white placeholder-white/40 focus:border-gold focus:outline-none transition-colors"
                          placeholder="+91 98765 43210"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-2">
                        Password *
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={signupData.password}
                          onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                          required
                          minLength={6}
                          className="w-full bg-white/5 border border-gold/20 rounded-lg pl-12 pr-12 py-3 text-white placeholder-white/40 focus:border-gold focus:outline-none transition-colors"
                          placeholder="At least 6 characters"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-gold transition-colors"
                        >
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-2">
                        Confirm Password *
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={signupData.confirmPassword}
                          onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                          required
                          className="w-full bg-white/5 border border-gold/20 rounded-lg pl-12 pr-4 py-3 text-white placeholder-white/40 focus:border-gold focus:outline-none transition-colors"
                          placeholder="Confirm your password"
                        />
                      </div>
                    </div>

                    <div className="flex items-start space-x-2">
                      <input
                        type="checkbox"
                        required
                        className="w-4 h-4 mt-1 rounded border-gold/20 bg-white/5 text-gold focus:ring-gold"
                      />
                      <span className="text-white/60 text-sm">
                        I agree to the{' '}
                        <Link to="#" className="text-gold hover:text-gold-light transition-colors">
                          Terms of Service
                        </Link>{' '}
                        and{' '}
                        <Link to="#" className="text-gold hover:text-gold-light transition-colors">
                          Privacy Policy
                        </Link>
                      </span>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-4 bg-gradient-to-r from-gold to-yellow-600 text-black font-bold rounded-lg hover:from-yellow-500 hover:to-yellow-700 transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50"
                    >
                      {isLoading ? (
                        <div className="w-6 h-6 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>Create Account</span>
                          <ArrowRight size={20} />
                        </>
                      )}
                    </motion.button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer Link */}
          <p className="text-center mt-6 text-white/60 text-sm">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              onClick={() => {
                setIsLogin(!isLogin)
                setError('')
                setSuccess('')
              }}
              className="text-gold hover:text-gold-light transition-colors font-medium"
            >
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
