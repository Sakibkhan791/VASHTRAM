import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, Search, Edit2, Trash2, X, Check, Image as ImageIcon, 
  Upload, Loader2, Tag, Package, AlertCircle,
  ChevronLeft, ChevronRight, ShoppingBag
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { SkeletonTable } from '../../components/Skeleton'

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8
  const [deletingId, setDeletingId] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discount_price: '',
    category_id: '',
    stock: '',
    images: [],
    is_active: true
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('categories').select('*')
      ])
      setProducts(productsRes.data || [])
      setCategories(categoriesRes.data || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    try {
      setDeletingId(id)
      const { error } = await supabase.from('products').delete().eq('id', id)
      if (error) throw error
      window.showAdminToast?.('Product deleted successfully', 'success')
      fetchData()
    } catch (error) {
      console.error('Error deleting product:', error)
      window.showAdminToast?.('Failed to delete product', 'error')
    } finally {
      setDeletingId(null)
    }
  }

  const handleImageUpload = async (files) => {
    if (!files.length) return
    
    setUploadingImages(true)
    const uploadedUrls = []
    
    try {
      for (const file of files) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
        const filePath = `products/${fileName}`
        
        const { error: uploadError } = await supabase.storage
          .from('images')
          .upload(filePath, file)
          
        if (uploadError) throw uploadError
        
        const { data: { publicUrl } } = supabase.storage
          .from('images')
          .getPublicUrl(filePath)
          
        uploadedUrls.push(publicUrl)
      }
      
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls]
      }))
      
      window.showAdminToast?.('Images uploaded successfully', 'success')
    } catch (error) {
      console.error('Error uploading images:', error)
      window.showAdminToast?.('Failed to upload images', 'error')
    } finally {
      setUploadingImages(false)
    }
  }

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        discount_price: formData.discount_price ? parseFloat(formData.discount_price) : null,
        stock: parseInt(formData.stock)
      }

      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id)
        if (error) throw error
        window.showAdminToast?.('Product updated successfully', 'success')
      } else {
        const { error } = await supabase.from('products').insert(productData)
        if (error) throw error
        window.showAdminToast?.('Product created successfully', 'success')
      }

      setShowModal(false)
      setEditingProduct(null)
      resetForm()
      fetchData()
    } catch (error) {
      console.error('Error saving product:', error)
      window.showAdminToast?.(error.message || 'Error saving product', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      discount_price: product.discount_price?.toString() || '',
      category_id: product.category_id || '',
      stock: product.stock.toString(),
      images: product.images || [],
      is_active: product.is_active
    })
    setShowModal(true)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      discount_price: '',
      category_id: '',
      stock: '',
      images: [],
      is_active: true
    })
  }

  const filteredProducts = products.filter(product =>
    (product.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-3"
        >
          <div className="p-2 bg-gold/20 rounded-xl">
            <ShoppingBag className="text-gold" size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Products</h1>
            <p className="text-white/50 text-sm">Manage your product catalog</p>
          </div>
        </motion.div>
        
        <div className="flex items-center space-x-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold/60" size={18} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 bg-white/5 border border-gold/20 rounded-lg pl-10 pr-4 py-2 text-white placeholder-white/40 focus:border-gold focus:outline-none"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setEditingProduct(null)
              resetForm()
              setShowModal(true)
            }}
            className="btn-primary flex items-center space-x-2 whitespace-nowrap px-6 py-3 bg-gold text-black rounded-xl font-medium hover:bg-gold/90 transition-all shadow-lg shadow-gold/20"
          >
            <Plus size={18} />
            <span>Add Product</span>
          </motion.button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl h-96 border border-gold/10"
            >
              <div className="aspect-square bg-black/40 rounded-t-2xl animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-5 bg-white/10 rounded w-3/4 animate-pulse" />
                <div className="h-4 bg-white/5 rounded w-full animate-pulse" />
                <div className="h-4 bg-white/5 rounded w-1/2 animate-pulse" />
              </div>
            </motion.div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20"
        >
          <div className="p-4 bg-white/5 rounded-full mb-4">
            <Package className="text-white/30" size={48} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No products found</h3>
          <p className="text-white/50 mb-6">{searchQuery ? 'Try adjusting your search' : 'Add your first product to get started'}</p>
          {!searchQuery && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setEditingProduct(null)
                resetForm()
                setShowModal(true)
              }}
              className="px-6 py-3 bg-gold text-black rounded-xl font-medium"
            >
              Add First Product
            </motion.button>
          )}
        </motion.div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts
              .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
              .map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                whileHover={{ y: -4 }}
                className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl overflow-hidden border border-gold/10 hover:border-gold/30 transition-all duration-300 group"
              >
                <div className="aspect-square bg-black/40 relative overflow-hidden">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="text-white/20" size={48} />
                    </div>
                  )}
                  {!product.is_active && (
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center">
                      <span className="text-white/80 font-medium px-3 py-1 bg-red-500/20 rounded-full text-sm">Inactive</span>
                    </div>
                  )}
                  <div className="absolute top-3 right-3 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleEdit(product)}
                      className="p-2 bg-black/60 backdrop-blur-sm rounded-lg text-white hover:text-gold transition-colors"
                    >
                      <Edit2 size={16} />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(product.id)}
                      disabled={deletingId === product.id}
                      className="p-2 bg-black/60 backdrop-blur-sm rounded-lg text-white hover:text-red-400 transition-colors disabled:opacity-50"
                    >
                      {deletingId === product.id ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
                    </motion.button>
                  </div>
                </div>
                
                <div className="p-5">
                  <h3 className="text-white font-medium truncate">{product.name}</h3>
                  <p className="text-white/50 text-sm mt-1 line-clamp-1">{product.description}</p>
                  
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-gold font-semibold">₹{product.discount_price || product.price}</span>
                      {product.discount_price && (
                        <span className="text-white/40 line-through text-sm">₹{product.price}</span>
                      )}
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full ${product.stock > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {product.stock > 0 ? `${product.stock} left` : 'Out of stock'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          {/* Pagination */}
          {filteredProducts.length > itemsPerPage && (
            <div className="flex items-center justify-center space-x-4 mt-8">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 bg-white/5 rounded-lg text-white/60 hover:text-white disabled:opacity-30 transition-colors"
              >
                <ChevronLeft size={20} />
              </motion.button>
              <span className="text-white/60">
                Page {currentPage} of {Math.ceil(filteredProducts.length / itemsPerPage)}
              </span>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage(p => Math.min(Math.ceil(filteredProducts.length / itemsPerPage), p + 1))}
                disabled={currentPage === Math.ceil(filteredProducts.length / itemsPerPage)}
                className="p-2 bg-white/5 rounded-lg text-white/60 hover:text-white disabled:opacity-30 transition-colors"
              >
                <ChevronRight size={20} />
              </motion.button>
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-b from-[#1A1A1A] to-[#0F0F0F] border border-gold/30 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="p-6 border-b border-gold/20 flex items-center justify-between sticky top-0 bg-[#1A1A1A]/95 backdrop-blur-sm z-10 rounded-t-2xl">
                <h2 className="text-2xl font-display font-bold text-white">
                  {editingProduct ? 'Edit Product' : 'Add Product'}
                </h2>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowModal(false)}
                  className="p-2 text-white/60 hover:text-white transition-colors"
                >
                  <X size={24} />
                </motion.button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Image Upload Section */}
                <div className="md:col-span-2">
                  <label className="block text-white/80 text-sm mb-3">Product Images</label>
                  <div className="space-y-4">
                    {formData.images.length > 0 && (
                      <div className="flex flex-wrap gap-3">
                        {formData.images.map((img, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="relative w-24 h-24 rounded-xl overflow-hidden border border-gold/20 group"
                          >
                            <img src={img} alt="" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="absolute top-1 right-1 p-1 bg-red-500/80 rounded text-white opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X size={12} />
                            </button>
                          </motion.div>
                        ))}
                      </div>
                    )}
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gold/20 border-dashed rounded-xl cursor-pointer hover:border-gold/40 transition-colors bg-black/20">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {uploadingImages ? (
                          <Loader2 className="text-gold animate-spin mb-2" size={28} />
                        ) : (
                          <Upload className="text-gold/60 mb-2" size={28} />
                        )}
                        <p className="text-white/60 text-sm">
                          {uploadingImages ? 'Uploading...' : 'Click to upload images'}
                        </p>
                        <p className="text-white/40 text-xs mt-1">PNG, JPG up to 5MB</p>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleImageUpload(e.target.files)}
                        disabled={uploadingImages}
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-white/80 text-sm mb-2">Product Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                      placeholder="Enter product name"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-white/80 text-sm mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                      className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none resize-none"
                      placeholder="Enter product description"
                    />
                  </div>

                  <div>
                    <label className="block text-white/80 text-sm mb-2">Price (₹)</label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      required
                      min="0"
                      step="0.01"
                      className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-white/80 text-sm mb-2">Discount Price (₹)</label>
                    <input
                      type="number"
                      value={formData.discount_price}
                      onChange={(e) => setFormData({ ...formData, discount_price: e.target.value })}
                      min="0"
                      step="0.01"
                      className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                      placeholder="Optional"
                    />
                  </div>

                  <div>
                    <label className="block text-white/80 text-sm mb-2">Category</label>
                    <select
                      value={formData.category_id}
                      onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                      required
                      className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                    >
                      <option value="">Select Category</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-white/80 text-sm mb-2">Stock Quantity</label>
                    <input
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                      required
                      min="0"
                      className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                      placeholder="0"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        className="w-4 h-4 rounded border-gold/20 bg-white/5 text-gold focus:ring-gold"
                      />
                      <span className="text-white/80">Product is active</span>
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gold/20">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-6 py-3 text-white/60 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex items-center space-x-2"
                  >
                    <Check size={18} />
                    <span>{editingProduct ? 'Update' : 'Create'} Product</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
