import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Plus, Trash2, Edit2, Star, CheckCircle, Loader2, AlertCircle, X } from 'lucide-react'
import { getUserAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress } from '../../lib/userDashboardService'

export default function Addresses() {
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    full_address: '',
    city: '',
    state: '',
    pincode: '',
    is_default: false
  })

  useEffect(() => {
    fetchAddresses()
  }, [])

  const fetchAddresses = async () => {
    setLoading(true)
    const result = await getUserAddresses()
    
    if (result.success) {
      setAddresses(result.data)
      setError('')
    } else {
      setError(result.error || 'Failed to load addresses')
    }
    
    setLoading(false)
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({ 
      ...formData, 
      [name]: type === 'checkbox' ? checked : value 
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    let result
    if (editingAddress) {
      result = await updateAddress(editingAddress.id, formData)
    } else {
      result = await addAddress(formData)
    }

    if (result.success) {
      setSuccess(editingAddress ? 'Address updated successfully!' : 'Address added successfully!')
      setShowForm(false)
      setEditingAddress(null)
      resetForm()
      fetchAddresses()
      setTimeout(() => setSuccess(''), 3000)
    } else {
      setError(result.error || 'Failed to save address')
    }

    setSaving(false)
  }

  const handleEdit = (address) => {
    setEditingAddress(address)
    setFormData({
      full_name: address.full_name || '',
      phone: address.phone || '',
      full_address: address.address_line1 || address.full_address || '',
      city: address.city,
      state: address.state,
      pincode: address.postal_code || address.pincode || '',
      is_default: address.is_default
    })
    setShowForm(true)
  }

  const handleDelete = async (addressId) => {
    if (!confirm('Are you sure you want to delete this address?')) return

    const result = await deleteAddress(addressId)
    
    if (result.success) {
      setSuccess('Address deleted successfully!')
      fetchAddresses()
      setTimeout(() => setSuccess(''), 3000)
    } else {
      setError(result.error || 'Failed to delete address')
    }
  }

  const handleSetDefault = async (addressId) => {
    const result = await setDefaultAddress(addressId)
    
    if (result.success) {
      setSuccess('Default address updated!')
      fetchAddresses()
      setTimeout(() => setSuccess(''), 3000)
    } else {
      setError(result.error || 'Failed to update default address')
    }
  }

  const resetForm = () => {
    setFormData({
      full_name: '',
      phone: '',
      full_address: '',
      city: '',
      state: '',
      pincode: '',
      is_default: false
    })
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingAddress(null)
    resetForm()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-gold animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">My Addresses</h1>
          <p className="text-white/60">Manage your delivery addresses</p>
        </div>
        {!showForm && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowForm(true)}
            className="flex items-center px-4 py-2 bg-gold text-black font-semibold rounded-lg hover:bg-gold-light transition-colors"
          >
            <Plus size={20} className="mr-2" />
            Add Address
          </motion.button>
        )}
      </div>

      {/* Success Message */}
      {success && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400"
        >
          <CheckCircle size={20} className="mr-3 flex-shrink-0" />
          <span>{success}</span>
        </motion.div>
      )}

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400"
        >
          <AlertCircle size={20} className="mr-3 flex-shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Add/Edit Address Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8"
          >
            <div className="premium-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white">
                  {editingAddress ? 'Edit Address' : 'Add New Address'}
                </h3>
                <button onClick={handleCancel} className="text-white/60 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/80 text-sm mb-2">Full Name *</label>
                    <input
                      type="text"
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/5 border border-gold/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                      placeholder="Recipient's full name"
                    />
                  </div>
                  <div>
                    <label className="block text-white/80 text-sm mb-2">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-gold/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                      placeholder="10-digit mobile number"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-white/80 text-sm mb-2">Full Address *</label>
                  <textarea
                    name="full_address"
                    value={formData.full_address}
                    onChange={handleChange}
                    required
                    rows={3}
                    className="w-full bg-white/5 border border-gold/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors resize-none"
                    placeholder="House/Flat No, Building, Street, Landmark"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-white/80 text-sm mb-2">City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/5 border border-gold/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                      placeholder="City"
                    />
                  </div>

                  <div>
                    <label className="block text-white/80 text-sm mb-2">State</label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/5 border border-gold/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                      placeholder="State"
                    />
                  </div>

                  <div>
                    <label className="block text-white/80 text-sm mb-2">Pincode</label>
                    <input
                      type="text"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                      required
                      pattern="[0-9]{6}"
                      className="w-full bg-white/5 border border-gold/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                      placeholder="6-digit pincode"
                    />
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="is_default"
                    id="is_default"
                    checked={formData.is_default}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-gold/30 bg-white/5 text-gold focus:ring-gold focus:ring-offset-0"
                  />
                  <label htmlFor="is_default" className="ml-2 text-white/80 text-sm">
                    Set as default address
                  </label>
                </div>

                <div className="flex space-x-4 pt-4">
                  <motion.button
                    type="submit"
                    disabled={saving}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 py-3 bg-gradient-to-r from-gold to-gold-light text-black font-semibold rounded-lg hover:shadow-lg hover:shadow-gold/30 transition-all duration-300 disabled:opacity-50 flex items-center justify-center"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 mr-2" />
                        {editingAddress ? 'Update Address' : 'Save Address'}
                      </>
                    )}
                  </motion.button>
                  <motion.button
                    type="button"
                    disabled={saving}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCancel}
                    className="px-6 py-3 border border-gold/30 text-white rounded-lg hover:bg-gold/10 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Addresses List */}
      {addresses.length === 0 ? (
        <div className="premium-card p-12 text-center">
          <MapPin className="w-16 h-16 text-gold/40 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No Addresses</h3>
          <p className="text-white/60">You haven't added any addresses yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((address) => (
            <motion.div
              key={address.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`premium-card p-6 relative ${address.is_default ? 'border-gold/50' : ''}`}
            >
              {address.is_default && (
                <div className="absolute top-4 right-4 flex items-center text-gold text-sm">
                  <Star className="w-4 h-4 mr-1 fill-gold" />
                  Default
                </div>
              )}

              <div className="flex items-start mb-4">
                <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center mr-3">
                  <MapPin className="text-gold" size={20} />
                </div>
                <div className="flex-1">
                  <p className="text-white font-semibold">{address.full_name || 'User'}</p>
                  <p className="text-white font-medium mt-1">{address.address_line1 || address.full_address}</p>
                  <p className="text-white/60 text-sm mt-1">
                    {address.city}, {address.state} - {address.postal_code || address.pincode}
                  </p>
                  {address.phone && (
                    <p className="text-white/60 text-sm mt-1">📞 {address.phone}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-4 border-t border-gold/20">
                {!address.is_default && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSetDefault(address.id)}
                    className="flex items-center px-3 py-2 text-sm text-gold hover:bg-gold/10 rounded-lg transition-colors"
                  >
                    <Star className="w-4 h-4 mr-1" />
                    Set Default
                  </motion.button>
                )}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleEdit(address)}
                  className="flex items-center px-3 py-2 text-sm text-white/80 hover:bg-white/5 rounded-lg transition-colors"
                >
                  <Edit2 className="w-4 h-4 mr-1" />
                  Edit
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDelete(address.id)}
                  className="flex items-center px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
