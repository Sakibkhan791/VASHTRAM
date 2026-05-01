import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, X, AlertCircle, Info } from 'lucide-react'

export default function Toast({ message, type = 'success', onClose, duration = 3000 }) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [onClose, duration])

  const icons = {
    success: Check,
    error: X,
    warning: AlertCircle,
    info: Info
  }

  const colors = {
    success: 'bg-green-500/10 border-green-500/30 text-green-400',
    error: 'bg-red-500/10 border-red-500/30 text-red-400',
    warning: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
    info: 'bg-blue-500/10 border-blue-500/30 text-blue-400'
  }

  const Icon = icons[type]

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-6 py-4 rounded-xl border backdrop-blur-sm shadow-2xl ${colors[type]}`}
    >
      <div className={`p-2 rounded-lg ${type === 'success' ? 'bg-green-500/20' : type === 'error' ? 'bg-red-500/20' : type === 'warning' ? 'bg-yellow-500/20' : 'bg-blue-500/20'}`}>
        <Icon size={20} />
      </div>
      <p className="text-white font-medium">{message}</p>
      <button
        onClick={onClose}
        className="ml-4 text-white/40 hover:text-white transition-colors"
      >
        <X size={18} />
      </button>
    </motion.div>
  )
}
