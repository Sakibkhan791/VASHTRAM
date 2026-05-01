import { motion } from 'framer-motion'
import { Ruler } from 'lucide-react'

export default function SizeGuide() {
  const sizeData = [
    { size: 'S', chest: '36-38', waist: '30-32', length: '26' },
    { size: 'M', chest: '38-40', waist: '32-34', length: '27' },
    { size: 'L', chest: '40-42', waist: '34-36', length: '28' },
    { size: 'XL', chest: '42-44', waist: '36-38', length: '29' },
    { size: 'XXL', chest: '44-46', waist: '38-40', length: '30' }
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
            Size Guide
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-white/70 font-light"
          >
            Find your perfect fit
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="w-24 h-1 bg-gold mx-auto mt-6"
          />
        </div>
      </section>

      {/* SIZE TABLE */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="premium-card overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gold/20">
                    <th className="px-6 py-4 text-left text-gold font-semibold">Size</th>
                    <th className="px-6 py-4 text-left text-gold font-semibold">Chest (inches)</th>
                    <th className="px-6 py-4 text-left text-gold font-semibold">Waist (inches)</th>
                    <th className="px-6 py-4 text-left text-gold font-semibold">Length (inches)</th>
                  </tr>
                </thead>
                <tbody>
                  {sizeData.map((row, index) => (
                    <tr 
                      key={index} 
                      className="border-b border-white/10 last:border-b-0 hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4 text-white font-semibold">{row.size}</td>
                      <td className="px-6 py-4 text-white/70">{row.chest}</td>
                      <td className="px-6 py-4 text-white/70">{row.waist}</td>
                      <td className="px-6 py-4 text-white/70">{row.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </section>

      {/* TIPS */}
      <section className="py-16 px-6 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="premium-card p-8 md:p-12"
          >
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center mr-4">
                <Ruler className="text-gold" size={24} />
              </div>
              <h2 className="text-2xl font-display font-bold text-white">How to Measure</h2>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Chest</h3>
                <p className="text-white/60">Measure around the fullest part of your chest, keeping the tape measure horizontal.</p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Waist</h3>
                <p className="text-white/60">Measure around the narrowest part of your waist, typically above the belly button.</p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Length</h3>
                <p className="text-white/60">Measure from the top of the shoulder to the desired length.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* IMPORTANT NOTE */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="premium-card p-8 md:p-12 border-l-4 border-l-gold bg-gold/5"
          >
            <h2 className="text-xl font-display font-bold text-white mb-3">Important Note</h2>
            <p className="text-white/80 text-lg">
              If you are between sizes, choose one size up for better comfort. Our sizes follow standard measurements, but fit may vary slightly depending on the style and fabric.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
