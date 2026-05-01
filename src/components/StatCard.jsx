import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function StatCard({ title, value, icon: Icon, trend, trendValue, delay = 0 }) {
  const [count, setCount] = useState(0)
  const numericValue = typeof value === 'number' ? value : parseInt(value?.replace(/[^0-9]/g, '')) || 0
  const isCurrency = typeof value === 'string' && value.includes('$')

  useEffect(() => {
    const duration = 1500
    const steps = 60
    const increment = numericValue / steps
    let current = 0
    const timer = setInterval(() => {
      current += increment
      if (current >= numericValue) {
        setCount(numericValue)
        clearInterval(timer)
      } else {
        setCount(Math.floor(current))
      }
    }, duration / steps)
    return () => clearInterval(timer)
  }, [numericValue])

  const displayValue = isCurrency ? `$${count.toLocaleString()}` : count.toLocaleString()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: delay * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ scale: 1.02, y: -4 }}
      className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl p-6 border border-gold/10 hover:border-gold/30 transition-all duration-300 shadow-xl shadow-black/50"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/50 text-sm font-medium mb-1">{title}</p>
          <motion.h3 
            className="text-3xl font-bold text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay * 0.1 + 0.2 }}
          >
            {displayValue}
          </motion.h3>
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
              {trend === 'up' ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />}
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        <motion.div 
          className="p-4 bg-gold/10 rounded-xl"
          whileHover={{ rotate: 5, scale: 1.1 }}
          transition={{ duration: 0.2 }}
        >
          <Icon className="text-gold" size={24} />
        </motion.div>
      </div>
    </motion.div>
  )
}
