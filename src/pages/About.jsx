import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles, Award, Truck, Heart, Shield, Zap, Crown, Gem } from 'lucide-react'

export default function About() {
  const fadeInUp = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }
  }

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.15
      }
    }
  }

  const features = [
    { icon: Gem, title: 'Premium Quality Materials', desc: 'Crafted with the finest fabrics for lasting comfort and style' },
    { icon: Sparkles, title: 'Trendy & Unique Designs', desc: 'Stay ahead with exclusive designs that define modern fashion' },
    { icon: Crown, title: 'Affordable Pricing', desc: 'Luxury fashion without the luxury price tag' },
    { icon: Truck, title: 'Fast & Reliable Delivery', desc: 'Get your fashion delivered to your doorstep in record time' },
    { icon: Heart, title: 'Customer First Approach', desc: 'Your satisfaction is our top priority, always' },
    { icon: Shield, title: 'Quality Assurance', desc: 'Every piece is inspected to meet our high standards' }
  ]

  return (
    <div className="min-h-screen bg-black">
      {/* HERO SECTION */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-black via-[#0A0A0A] to-[#1a1a1a]" />
        
        {/* Decorative glow */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
        
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-display font-bold gold-gradient-text tracking-wider mb-6">
              About VASHTRAM
            </h1>
            <div className="w-24 h-1 bg-gradient-to-r from-transparent via-gold to-transparent mx-auto mb-8" />
            <p className="text-2xl md:text-3xl text-white/90 font-light tracking-wide mb-4">
              Where Style Meets Identity
            </p>
            <p className="text-lg text-white/60 max-w-2xl mx-auto">
              Redefining Fashion for the Modern Generation
            </p>
          </motion.div>
        </div>
      </section>

      {/* BRAND STORY */}
      <section className="py-24 px-6 section-premium">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-8">
              Our <span className="gold-gradient-text">Story</span>
            </h2>
            <div className="w-16 h-0.5 bg-gold mx-auto mb-12" />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-white/80 leading-relaxed text-center font-light"
          >
            VASHTRAM is not just a clothing brand, it is a statement of individuality and confidence. 
            Built with passion and creativity, VASHTRAM aims to redefine fashion by combining modern trends 
            with timeless elegance. Our journey started with a vision to create clothing that not only looks 
            good but makes people feel powerful. Every piece we create is a testament to our commitment to 
            quality, style, and the belief that fashion is a form of self-expression.
          </motion.p>
        </div>
      </section>

      {/* MISSION & VISION */}
      <section className="py-24 px-6 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12">
            {/* Mission */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="premium-card p-8 md:p-12"
            >
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center mr-4">
                  <Zap className="text-gold" size={24} />
                </div>
                <h3 className="text-2xl font-display font-bold text-white">Our Mission</h3>
              </div>
              <p className="text-white/70 leading-relaxed">
                Our mission is to deliver high-quality, stylish, and affordable fashion that empowers 
                individuals to express themselves with confidence. We believe everyone deserves to look 
                and feel their best without compromising on quality or breaking the bank.
              </p>
            </motion.div>

            {/* Vision */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="premium-card p-8 md:p-12"
            >
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center mr-4">
                  <Award className="text-gold" size={24} />
                </div>
                <h3 className="text-2xl font-display font-bold text-white">Our Vision</h3>
              </div>
              <p className="text-white/70 leading-relaxed">
                Our vision is to become a leading global fashion brand known for innovation, quality, 
                and customer satisfaction. We aspire to create a community of fashion enthusiasts who 
                share our passion for style and self-expression.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-24 px-6 section-premium">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
              Why Choose <span className="gold-gradient-text">VASHTRAM</span>
            </h2>
            <div className="w-16 h-0.5 bg-gold mx-auto" />
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="premium-card p-8 text-center group hover:border-gold/30"
              >
                <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-6 group-hover:bg-gold/20 transition-colors">
                  <feature.icon className="text-gold" size={32} />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FOUNDER NOTE */}
      <section className="py-24 px-6 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="premium-card p-8 md:p-12 relative overflow-hidden"
          >
            {/* Decorative quote icon */}
            <div className="absolute top-4 right-4 text-gold/10">
              <Sparkles size={64} />
            </div>

            <div className="flex items-center mb-8">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold to-gold-dark flex items-center justify-center mr-6">
                <Crown className="text-black" size={32} />
              </div>
              <div>
                <h3 className="text-2xl font-display font-bold text-white">Founder's Note</h3>
                <p className="text-gold text-sm">A Message from the Creator</p>
              </div>
            </div>

            <p className="text-white/80 leading-relaxed text-lg font-light mb-6">
              I am a passionate web developer and entrepreneur who believes in building something meaningful. 
              VASHTRAM is not just a project, it's a dream to create a brand that stands out in the fashion industry. 
              With strong technical skills and a creative mindset, I am constantly working to improve and deliver 
              the best experience to users.
            </p>

            <p className="text-white/80 leading-relaxed text-lg font-light">
              Every day, I strive to push boundaries, explore new possibilities, and create fashion that inspires. 
              Thank you for being part of this journey. Together, we're not just wearing clothes — we're making a statement.
            </p>
          </motion.div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="premium-card p-12 md:p-16 relative overflow-hidden"
          >
            {/* Background glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent" />
            
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
                Join the <span className="gold-gradient-text">VASHTRAM</span> Movement
              </h2>
              <p className="text-white/60 text-lg mb-10 max-w-2xl mx-auto">
                Be part of a community that celebrates individuality, style, and confidence. 
                Discover fashion that speaks to who you are.
              </p>
              <Link to="/products">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center px-10 py-4 bg-gradient-to-r from-gold to-gold-light text-black font-semibold rounded-full hover:shadow-lg hover:shadow-gold/30 transition-all duration-300"
                >
                  Shop Now
                  <ArrowRight className="ml-2" size={20} />
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
