import { motion } from 'framer-motion'
import { RotateCcw, Package, AlertCircle, CheckCircle } from 'lucide-react'

export default function Returns() {
  const policyItems = [
    {
      icon: RotateCcw,
      title: 'Return Period',
      description: 'Easy return within 7 days of delivery. Simply initiate a return request through your account or contact our support team.'
    },
    {
      icon: Package,
      title: 'Product Condition',
      description: 'Product must be unused, unworn, and in original packaging with all tags attached. Items showing signs of use will not be accepted.'
    },
    {
      icon: CheckCircle,
      title: 'Refund Process',
      description: 'Refunds are processed after inspection. Once approved, the amount will be credited to your original payment method within 5-7 business days.'
    },
    {
      icon: AlertCircle,
      title: 'Exchange Policy',
      description: 'Exchange is available for size issues or defective products. You can request an exchange for the same item in a different size or color.'
    }
  ]

  return (
    <div className="min-h-screen bg-black">
      {/* HERO SECTION */}
      <section className="relative py-24 px-6">
        <div className="absolute inset-0 bg-gradient-to-br from-black via-[#0A0A0A] to-[#1a1a1a]" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
        
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-6xl font-display font-bold gold-gradient-text tracking-wider mb-4"
          >
            Returns & Exchanges
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-white/70 font-light"
          >
            Hassle-free returns for your peace of mind
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="w-24 h-1 bg-gold mx-auto mt-6"
          />
        </div>
      </section>

      {/* POLICY ITEMS */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid md:grid-cols-2 gap-8"
          >
            {policyItems.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="premium-card p-8"
              >
                <div className="flex items-start">
                  <div className="w-14 h-14 rounded-full bg-gold/10 flex items-center justify-center mr-4 flex-shrink-0">
                    <item.icon className="text-gold" size={28} />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-3">{item.title}</h3>
                    <p className="text-white/60 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* RETURN PROCESS */}
      <section className="py-16 px-6 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="premium-card p-8 md:p-12"
          >
            <h2 className="text-2xl font-display font-bold text-white mb-6">How to Initiate a Return</h2>
            <ol className="space-y-4">
              {[
                'Log in to your account and go to "My Orders"',
                'Select the order you wish to return',
                'Click on "Return Request" and select the reason',
                'Choose between refund or exchange',
                'Schedule a pickup or drop off at our partner location',
                'Receive confirmation and tracking details'
              ].map((step, index) => (
                <li key={index} className="flex items-start text-white/70">
                  <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center mr-4 flex-shrink-0 text-gold font-semibold text-sm">
                    {index + 1}
                  </div>
                  <span className="pt-1">{step}</span>
                </li>
              ))}
            </ol>
          </motion.div>
        </div>
      </section>

      {/* IMPORTANT NOTES */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="premium-card p-8 md:p-12 border-l-4 border-l-gold"
          >
            <h2 className="text-2xl font-display font-bold text-white mb-6">Important Notes</h2>
            <ul className="space-y-3">
              {[
                'Return shipping is free for defective or wrong products',
                'For size exchanges, return shipping may apply',
                'Items marked as "Final Sale" cannot be returned or exchanged',
                'Customized or personalized items are non-returnable',
                'Refund processing time may vary based on your bank'
              ].map((note, index) => (
                <li key={index} className="flex items-start text-white/70">
                  <AlertCircle className="text-gold mr-3 mt-1 flex-shrink-0" size={16} />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
