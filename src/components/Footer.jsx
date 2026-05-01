import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Instagram, Twitter, Facebook, Mail, MapPin, Phone } from 'lucide-react'

export default function Footer() {
  const footerLinks = {
    shop: [
      { label: 'All Products', path: '/products' },
      { label: 'New Arrivals', path: '/products' },
      { label: 'Best Sellers', path: '/products' },
    ],
    support: [
      { label: 'Contact Us', path: '#' },
      { label: 'Shipping Info', path: '#' },
      { label: 'Returns', path: '#' },
      { label: 'FAQ', path: '#' },
    ],
    company: [
      { label: 'About Us', path: '#' },
      { label: 'Careers', path: '#' },
      { label: 'Press', path: '#' },
    ],
  }

  return (
    <footer className="bg-black border-t border-gold/20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="lg:col-span-1">
            <Link to="/" className="inline-block">
              <span className="text-3xl font-display font-bold gold-gradient-text tracking-wider">
                VASHTRAM
              </span>
            </Link>
            <p className="mt-4 text-white/60 text-sm leading-relaxed">
              Redefining luxury fashion with timeless elegance and contemporary design. 
              Experience the pinnacle of style.
            </p>
            <div className="flex items-center space-x-4 mt-6">
              <a href="#" className="text-white/60 hover:text-gold transition-colors">
                <Instagram size={20} />
              </a>
              <a href="#" className="text-white/60 hover:text-gold transition-colors">
                <Twitter size={20} />
              </a>
              <a href="#" className="text-white/60 hover:text-gold transition-colors">
                <Facebook size={20} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-gold font-semibold mb-4">Shop</h4>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                <li key={link.label}>
                  <Link to={link.path} className="text-white/60 hover:text-gold transition-colors text-sm">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-gold font-semibold mb-4">Support</h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link to={link.path} className="text-white/60 hover:text-gold transition-colors text-sm">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-gold font-semibold mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-center space-x-3 text-white/60 text-sm">
                <Mail size={16} className="text-gold" />
                <span>support@vashtram.com</span>
              </li>
              <li className="flex items-center space-x-3 text-white/60 text-sm">
                <Phone size={16} className="text-gold" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-start space-x-3 text-white/60 text-sm">
                <MapPin size={16} className="text-gold mt-1" />
                <span>123 Luxury Avenue<br />New York, NY 10001</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}
