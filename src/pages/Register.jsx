import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User, Sparkles } from 'lucide-react'
import { signUp } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'

export default function Register() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setIsLoading(false)
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      setIsLoading(false)
      return
    }

    try {
      const data = await signUp(formData.email, formData.password, formData.name)
      
      if (data.user) {
        // User record is automatically created by database trigger
        // Just wait a moment for the trigger to complete
        await new Promise(resolve => setTimeout(resolve, 500))
        
        setUser(data.user, 'user')
        navigate('/home')
      } else if (data.session) {
        // Sometimes user is in session
        setUser(data.session.user, 'user')
        navigate('/home')
      }
    } catch (err) {
      console.error('Registration error:', err)
      setError(err.message || 'Error creating account')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center space-x-2 mb-6">
            <Sparkles className="text-gold" size={24} />
            <span className="text-3xl font-display font-bold gold-gradient-text">
              VASHTRAM
            </span>
          </Link>
          <h2 className="text-2xl font-display font-bold text-white mb-2">
            Create Account
          </h2>
          <p className="text-white/60">Join the world of luxury fashion</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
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
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full bg-white/5 border border-gold/20 rounded-lg pl-12 pr-4 py-3 text-white placeholder-white/40 focus:border-gold focus:outline-none transition-colors"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
                className="w-full bg-white/5 border border-gold/20 rounded-lg pl-12 pr-12 py-3 text-white placeholder-white/40 focus:border-gold focus:outline-none transition-colors"
                placeholder="Create a password"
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
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gold/60" size={20} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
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

          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn-primary py-4 flex items-center justify-center"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="text-center mt-8 text-white/60">
          Already have an account?{' '}
          <Link to="/login" className="text-gold hover:text-gold-light transition-colors font-medium">
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
