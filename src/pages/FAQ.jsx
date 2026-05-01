import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, HelpCircle } from 'lucide-react'

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null)

  const faqs = [
    {
      question: 'How long does delivery take?',
      answer: 'Standard delivery within India takes 3-7 business days. Orders are processed within 1-2 business days before shipping. You will receive tracking details once your order has been shipped.'
    },
    {
      question: 'Can I return a product?',
      answer: 'Yes, you can return products within 7 days of delivery. The product must be unused, unworn, and in original packaging with all tags attached. Simply initiate a return request through your account or contact our support team.'
    },
    {
      question: 'How do I track my order?',
      answer: 'Once your order is shipped, you will receive an email with tracking details. You can use the tracking number to monitor your package\'s journey in real-time. You can also check your order status in your account under "My Orders".'
    },
    {
      question: 'What payment methods are accepted?',
      answer: 'We accept all major payment methods including credit/debit cards (Visa, Mastercard, RuPay), UPI payments, net banking, and popular digital wallets. All transactions are secure and encrypted.'
    },
    {
      question: 'Is Cash on Delivery available?',
      answer: 'Yes, Cash on Delivery (COD) is available for orders within India. COD is available for orders up to ₹10,000. Please ensure you have the exact amount ready at the time of delivery.'
    },
    {
      question: 'What if I receive a defective product?',
      answer: 'If you receive a defective or damaged product, please contact us within 48 hours of delivery. We will arrange for a free replacement or full refund, including return shipping costs. Please share photos of the defect for faster processing.'
    },
    {
      question: 'Can I cancel my order?',
      answer: 'You can cancel your order within 24 hours of placing it. Once the order is processed and shipped, cancellation is not possible. However, you can initiate a return once you receive the product.'
    },
    {
      question: 'Do you ship internationally?',
      answer: 'Currently, we only ship within India. We are working on expanding our shipping to international locations. For international shipping inquiries, please contact our support team.'
    }
  ]

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index)
  }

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
            Frequently Asked Questions
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-white/70 font-light"
          >
            Find answers to common questions
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="w-24 h-1 bg-gold mx-auto mt-6"
          />
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section className="py-16 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="premium-card overflow-hidden"
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center">
                    <HelpCircle className="text-gold mr-4 flex-shrink-0" size={20} />
                    <span className="text-white font-medium pr-4">{faq.question}</span>
                  </div>
                  <motion.div
                    animate={{ rotate: openIndex === index ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ChevronDown className="text-gold flex-shrink-0" size={20} />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pl-10">
                        <p className="text-white/70 leading-relaxed">{faq.answer}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="py-16 px-6 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="premium-card p-8 md:p-12 text-center"
          >
            <h2 className="text-2xl font-display font-bold text-white mb-4">Still have questions?</h2>
            <p className="text-white/60 mb-6">
              Can't find the answer you're looking for? Our support team is here to help.
            </p>
            <a
              href="/contact"
              className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-gold to-gold-light text-black font-semibold rounded-full hover:shadow-lg hover:shadow-gold/30 transition-all duration-300"
            >
              Contact Us
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
