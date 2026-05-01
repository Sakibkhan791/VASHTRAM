import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Save, 
  RefreshCw, 
  Mail, 
  Phone, 
  MapPin, 
  AlertCircle,
  CheckCircle,
  Globe,
  Facebook,
  Instagram,
  Twitter,
  Linkedin
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    contact_email: 'hello@vashtram.com',
    contact_phone: '+91 98765 43210',
    contact_address: 'Mumbai, India',
    facebook_url: '',
    instagram_url: '',
    twitter_url: '',
    linkedin_url: '',
    website_name: 'VASHTRAM',
    tagline: 'Premium Fashion for Modern You'
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching settings:', error)
        return
      }

      if (data) {
        setSettings(prev => ({ ...prev, ...data }))
      }
    } catch (err) {
      console.error('Unexpected error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setSettings(prev => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage({ type: '', text: '' })

    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({ 
          id: 1, 
          ...settings,
          updated_at: new Date().toISOString()
        })

      if (error) {
        setMessage({ type: 'error', text: 'Failed to save settings: ' + error.message })
        return
      }

      setMessage({ type: 'success', text: 'Settings saved successfully!' })
    } catch (err) {
      setMessage({ type: 'error', text: 'Unexpected error: ' + err.message })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <RefreshCw className="animate-spin text-gold" size={32} />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">Site Settings</h1>
          <p className="text-white/60">Manage contact details and site information</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSave}
          disabled={saving}
          className="flex items-center space-x-2 px-6 py-3 bg-gold/20 text-gold rounded-lg hover:bg-gold hover:text-black transition-colors disabled:opacity-50"
        >
          {saving ? <RefreshCw className="animate-spin" size={18} /> : <Save size={18} />}
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </motion.button>
      </div>

      {/* Message */}
      {message.text && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-6 p-4 rounded-lg flex items-center space-x-3 ${
            message.type === 'error' 
              ? 'bg-red-500/10 border border-red-500/30 text-red-400' 
              : 'bg-green-500/10 border border-green-500/30 text-green-400'
          }`}
        >
          {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
          <span>{message.text}</span>
        </motion.div>
      )}

      {/* Contact Information Section */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-6">
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
          <Globe className="mr-2 text-gold" size={20} />
          Contact Information
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Email */}
          <div>
            <label className="block text-white/60 text-sm mb-2 flex items-center">
              <Mail className="mr-2" size={16} />
              Contact Email
            </label>
            <input
              type="email"
              name="contact_email"
              value={settings.contact_email}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold transition-colors"
              placeholder="hello@example.com"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-white/60 text-sm mb-2 flex items-center">
              <Phone className="mr-2" size={16} />
              Contact Phone
            </label>
            <input
              type="text"
              name="contact_phone"
              value={settings.contact_phone}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold transition-colors"
              placeholder="+91 98765 43210"
            />
          </div>

          {/* Address */}
          <div className="md:col-span-2">
            <label className="block text-white/60 text-sm mb-2 flex items-center">
              <MapPin className="mr-2" size={16} />
              Contact Address
            </label>
            <input
              type="text"
              name="contact_address"
              value={settings.contact_address}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold transition-colors"
              placeholder="Mumbai, India"
            />
          </div>
        </div>
      </div>

      {/* Brand Settings */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-6">
        <h2 className="text-xl font-semibold text-white mb-6">Brand Settings</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Website Name */}
          <div>
            <label className="block text-white/60 text-sm mb-2">Website Name</label>
            <input
              type="text"
              name="website_name"
              value={settings.website_name}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold transition-colors"
              placeholder="VASHTRAM"
            />
          </div>

          {/* Tagline */}
          <div>
            <label className="block text-white/60 text-sm mb-2">Tagline</label>
            <input
              type="text"
              name="tagline"
              value={settings.tagline}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold transition-colors"
              placeholder="Premium Fashion for Modern You"
            />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-white mb-6">Social Media Links</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Facebook */}
          <div>
            <label className="block text-white/60 text-sm mb-2 flex items-center">
              <Facebook className="mr-2" size={16} />
              Facebook URL
            </label>
            <input
              type="url"
              name="facebook_url"
              value={settings.facebook_url}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold transition-colors"
              placeholder="https://facebook.com/vashtram"
            />
          </div>

          {/* Instagram */}
          <div>
            <label className="block text-white/60 text-sm mb-2 flex items-center">
              <Instagram className="mr-2" size={16} />
              Instagram URL
            </label>
            <input
              type="url"
              name="instagram_url"
              value={settings.instagram_url}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold transition-colors"
              placeholder="https://instagram.com/vashtram"
            />
          </div>

          {/* Twitter */}
          <div>
            <label className="block text-white/60 text-sm mb-2 flex items-center">
              <Twitter className="mr-2" size={16} />
              Twitter URL
            </label>
            <input
              type="url"
              name="twitter_url"
              value={settings.twitter_url}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold transition-colors"
              placeholder="https://twitter.com/vashtram"
            />
          </div>

          {/* LinkedIn */}
          <div>
            <label className="block text-white/60 text-sm mb-2 flex items-center">
              <Linkedin className="mr-2" size={16} />
              LinkedIn URL
            </label>
            <input
              type="url"
              name="linkedin_url"
              value={settings.linkedin_url}
              onChange={handleChange}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold transition-colors"
              placeholder="https://linkedin.com/company/vashtram"
            />
          </div>
        </div>
      </div>

      {/* Preview Section */}
      <div className="mt-8 bg-white/5 border border-gold/20 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Preview (How it appears on Home Page)</h2>
        <div className="bg-black/30 rounded-lg p-4 space-y-3">
          <p className="text-white"><span className="text-gold">Email:</span> {settings.contact_email}</p>
          <p className="text-white"><span className="text-gold">Phone:</span> {settings.contact_phone}</p>
          <p className="text-white"><span className="text-gold">Address:</span> {settings.contact_address}</p>
        </div>
      </div>
    </div>
  )
}
