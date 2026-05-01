import { motion } from 'framer-motion'
import { Truck, Clock, MapPin, CheckCircle } from 'lucide-react'

export default function Shipping() {
  const infoItems = [
    {
      icon: Clock,
      title: 'Order Processing',
      description: 'Orders are processed within 1–2 business days. You will receive a confirmation email once your order is confirmed.'
    },
    {
      icon: Truck,
      title: 'Delivery Time',
      description: 'Standard delivery takes 3–7 business days within India. Delivery times may vary based on your location.'
    },
    {
      icon: MapPin,
      title: 'Order Tracking',
      description: 'Tracking details will be provided via email once your order has been shipped. You can track your package in real-time.'
    },
    {
      icon: CheckCircle,
      title: 'Free Shipping',
      description: 'Enjoy free shipping on all orders above ₹2,000. For orders below this amount, a nominal shipping fee applies.'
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
            Shipping Information
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-white/70 font-light"
          >
            Everything you need to know about delivery
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="w-24 h-1 bg-gold mx-auto mt-6"
          />
        </div>
      </section>

      {/* SHIPPING INFO */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid md:grid-cols-2 gap-8"
          >
            {infoItems.map((item, index) => (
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

      {/* ADDITIONAL INFO */}
      <section className="py-16 px-6 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="premium-card p-8 md:p-12"
          >
            <h2 className="text-2xl font-display font-bold text-white mb-6">Important Notes</h2>
            <ul className="space-y-4">
              {[
                'Delivery times are estimates and may vary during peak seasons or holidays.',
                'We currently ship to all locations within India.',
                'Please ensure your shipping address is correct to avoid delivery delays.',
                'Someone must be available at the delivery address to receive the package.',
                'For international shipping inquiries, please contact our support team.'
              ].map((note, index) => (
                <li key={index} className="flex items-start text-white/70">
                  <div className="w-2 h-2 rounded-full bg-gold mt-2 mr-3 flex-shrink-0" />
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
