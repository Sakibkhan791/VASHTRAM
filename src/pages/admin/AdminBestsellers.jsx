import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  Trash2, 
  GripVertical, 
  Save, 
  RefreshCw, 
  AlertCircle,
  CheckCircle,
  Search,
  X,
  Star
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

export default function AdminBestsellers() {
  const [bestsellers, setBestsellers] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [showAddModal, setShowAddModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProducts, setSelectedProducts] = useState([])

  useEffect(() => {
    fetchBestsellers()
    fetchProducts()
  }, [])

  const fetchBestsellers = async () => {
    try {
      const { data, error } = await supabase
        .from('bestseller_products')
        .select('*')
        .order('sort_order', { ascending: true })

      if (error) {
        console.error('Error fetching bestsellers:', error)
        return
      }

      setBestsellers(data || [])
    } catch (err) {
      console.error('Unexpected error:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, price, images, category_id, categories(name)')
        .eq('is_active', true)
        .order('name')

      if (error) {
        console.error('Error fetching products:', error)
        return
      }

      setProducts(data || [])
    } catch (err) {
      console.error('Unexpected error:', err)
    }
  }

  const handleAddBestsellers = async () => {
    if (selectedProducts.length === 0) return

    setSaving(true)
    setMessage({ type: '', text: '' })

    try {
      const newBestsellers = selectedProducts.map((productId, index) => ({
        product_id: productId,
        sort_order: bestsellers.length + index,
        is_active: true
      }))

      const { error } = await supabase
        .from('bestsellers')
        .insert(newBestsellers)

      if (error) {
        setMessage({ type: 'error', text: 'Failed to add bestsellers: ' + error.message })
        return
      }

      setMessage({ type: 'success', text: 'Bestsellers added successfully!' })
      setShowAddModal(false)
      setSelectedProducts([])
      fetchBestsellers()
    } catch (err) {
      setMessage({ type: 'error', text: 'Unexpected error: ' + err.message })
    } finally {
      setSaving(false)
    }
  }

  const handleRemoveBestseller = async (bestsellerId) => {
    setSaving(true)
    try {
      const { error } = await supabase
        .from('bestsellers')
        .delete()
        .eq('id', bestsellerId)

      if (error) {
        setMessage({ type: 'error', text: 'Failed to remove: ' + error.message })
        return
      }

      setMessage({ type: 'success', text: 'Bestseller removed!' })
      fetchBestsellers()
    } catch (err) {
      setMessage({ type: 'error', text: 'Error: ' + err.message })
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateSortOrder = async (bestsellerId, newSortOrder) => {
    try {
      const { error } = await supabase
        .from('bestsellers')
        .update({ sort_order: newSortOrder })
        .eq('id', bestsellerId)

      if (error) {
        console.error('Error updating sort order:', error)
        return
      }

      fetchBestsellers()
    } catch (err) {
      console.error('Error:', err)
    }
  }

  const moveItem = async (index, direction) => {
    const newIndex = index + direction
    if (newIndex < 0 || newIndex >= bestsellers.length) return

    const newBestsellers = [...bestsellers]
    const temp = newBestsellers[index]
    newBestsellers[index] = newBestsellers[newIndex]
    newBestsellers[newIndex] = temp

    // Update sort orders
    const updates = newBestsellers.map((item, i) => ({
      id: item.bestseller_id,
      sort_order: i
    }))

    for (const update of updates) {
      await supabase
        .from('bestsellers')
        .update({ sort_order: update.sort_order })
        .eq('id', update.id)
    }

    setBestsellers(newBestsellers)
  }

  const toggleProductSelection = (productId) => {
    setSelectedProducts(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    )
  }

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
    !bestsellers.some(b => b.product_id === p.id)
  )

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <RefreshCw className="animate-spin text-gold" size={32} />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">Bestsellers Management</h1>
          <p className="text-white/60">Manage products displayed in Bestsellers section on home page</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-gold/20 text-gold rounded-lg hover:bg-gold hover:text-black transition-colors"
        >
          <Plus size={18} />
          <span>Add Bestsellers</span>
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

      {/* Current Bestsellers */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
          <Star className="mr-2 text-gold" size={20} />
          Current Bestsellers ({bestsellers.length})
        </h2>

        {bestsellers.length === 0 ? (
          <div className="text-center py-12 text-white/40">
            <Star size={48} className="mx-auto mb-4 opacity-50" />
            <p>No bestsellers added yet</p>
            <p className="text-sm mt-2">Click "Add Bestsellers" to select products</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bestsellers.map((item, index) => (
              <motion.div
                key={item.bestseller_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center space-x-4 bg-white/5 rounded-lg p-4"
              >
                {/* Drag Handle / Sort Order */}
                <div className="flex items-center space-x-2">
                  <GripVertical className="text-white/40" size={18} />
                  <span className="text-gold font-bold w-6">{index + 1}</span>
                </div>

                {/* Product Image */}
                <div className="w-16 h-16 rounded-lg bg-white/10 overflow-hidden flex-shrink-0">
                  {item.images && item.images[0] ? (
                    <img 
                      src={item.images[0]} 
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/40 text-xs">
                      No Image
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="flex-1">
                  <h3 className="text-white font-medium">{item.name}</h3>
                  <p className="text-white/60 text-sm">
                    ₹{item.price?.toLocaleString('en-IN')} • {item.category_name || 'Uncategorized'}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2">
                  {/* Move Up */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => moveItem(index, -1)}
                    disabled={index === 0}
                    className="p-2 text-white/60 hover:text-gold transition-colors disabled:opacity-30"
                    title="Move Up"
                  >
                    <span className="text-lg">↑</span>
                  </motion.button>

                  {/* Move Down */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => moveItem(index, 1)}
                    disabled={index === bestsellers.length - 1}
                    className="p-2 text-white/60 hover:text-gold transition-colors disabled:opacity-30"
                    title="Move Down"
                  >
                    <span className="text-lg">↓</span>
                  </motion.button>

                  {/* Remove */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleRemoveBestseller(item.bestseller_id)}
                    className="p-2 text-white/60 hover:text-red-400 transition-colors"
                    title="Remove from Bestsellers"
                  >
                    <Trash2 size={18} />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add Bestsellers Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl border border-gold/20 max-w-4xl w-full max-h-[90vh] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-gold/20 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Add Bestsellers</h2>
                  <p className="text-white/60 text-sm">Select products to add to bestsellers</p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 text-white/60 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Search */}
              <div className="p-4 border-b border-white/10">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40" size={18} />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-gold transition-colors"
                  />
                </div>
              </div>

              {/* Product List */}
              <div className="p-4 overflow-y-auto max-h-[50vh]">
                {filteredProducts.length === 0 ? (
                  <div className="text-center py-8 text-white/40">
                    <p>No products found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredProducts.map(product => (
                      <motion.div
                        key={product.id}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => toggleProductSelection(product.id)}
                        className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedProducts.includes(product.id)
                            ? 'bg-gold/20 border border-gold/40'
                            : 'bg-white/5 border border-white/10 hover:bg-white/10'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-lg bg-white/10 overflow-hidden flex-shrink-0">
                          {product.images && product.images[0] ? (
                            <img 
                              src={product.images[0]} 
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-white/40 text-xs">
                              No Image
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-white text-sm font-medium truncate">{product.name}</h4>
                          <p className="text-white/60 text-xs">₹{product.price?.toLocaleString('en-IN')}</p>
                        </div>
                        {selectedProducts.includes(product.id) && (
                          <CheckCircle className="text-gold flex-shrink-0" size={18} />
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-gold/20 flex items-center justify-between">
                <span className="text-white/60 text-sm">
                  {selectedProducts.length} products selected
                </span>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-white/60 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAddBestsellers}
                    disabled={selectedProducts.length === 0 || saving}
                    className="flex items-center space-x-2 px-6 py-2 bg-gold/20 text-gold rounded-lg hover:bg-gold hover:text-black transition-colors disabled:opacity-50"
                  >
                    {saving ? <RefreshCw className="animate-spin" size={16} /> : <Plus size={16} />}
                    <span>Add Selected</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
