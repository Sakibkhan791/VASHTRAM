import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Folder, RefreshCw, X } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import CategoryForm from './CategoryForm'
import CategoryTable from './CategoryTable'

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [uploadingImage, setUploadingImage] = useState(false)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      console.error('Error fetching categories:', error)
      window.showAdminToast?.('Failed to fetch categories', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (file, field = 'image_url') => {
    if (!file) return
    
    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      window.showAdminToast?.('Image size must be less than 5MB', 'error')
      return null
    }
    
    setUploadingImage(true)
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
      const filePath = `categories/${fileName}`
      
      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file)
      
      if (uploadError) throw uploadError
      
      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath)
      
      if (field === 'image_url' && editingCategory) {
        setEditingCategory({ ...editingCategory, image_url: publicUrl })
      }
      
      window.showAdminToast?.('Image uploaded successfully', 'success')
      return publicUrl
    } catch (error) {
      console.error('Error uploading image:', error)
      window.showAdminToast?.('Failed to upload image', 'error')
      return null
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSubmit = async (formData) => {
    try {
      const categoryData = {
        name: formData.name,
        slug: formData.slug,
        parent_id: formData.parent_id && formData.parent_id !== '' ? formData.parent_id : null,
        image_url: formData.image_url || null,
        is_active: formData.is_active
      }

      if (editingCategory) {
        const { error } = await supabase
          .from('categories')
          .update(categoryData)
          .eq('id', editingCategory.id)
        
        if (error) throw error
        window.showAdminToast?.('Category updated successfully', 'success')
      } else {
        const { error } = await supabase
          .from('categories')
          .insert(categoryData)
        
        if (error) {
          if (error.code === '23505') {
            throw new Error('A category with this slug already exists')
          }
          throw error
        }
        window.showAdminToast?.('Category created successfully', 'success')
      }

      setShowModal(false)
      setEditingCategory(null)
      fetchCategories()
    } catch (error) {
      console.error('Error saving category:', error)
      window.showAdminToast?.(error.message || 'Failed to save category', 'error')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this category? This will also delete all subcategories.')) return
    try {
      const { error } = await supabase.from('categories').delete().eq('id', id)
      if (error) throw error
      window.showAdminToast?.('Category deleted successfully', 'success')
      fetchCategories()
    } catch (error) {
      console.error('Error deleting category:', error)
      window.showAdminToast?.('Failed to delete category', 'error')
    }
  }

  const handleEdit = (category) => {
    setEditingCategory(category)
    setShowModal(true)
  }

  const handleToggleStatus = async (category) => {
    try {
      const { error } = await supabase
        .from('categories')
        .update({ is_active: !category.is_active })
        .eq('id', category.id)
      
      if (error) throw error
      window.showAdminToast?.(
        `Category ${category.is_active ? 'hidden' : 'visible'}`, 
        'success'
      )
      fetchCategories()
    } catch (error) {
      console.error('Error updating status:', error)
      window.showAdminToast?.('Failed to update status', 'error')
    }
  }

  const openAddModal = () => {
    setEditingCategory(null)
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingCategory(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
      >
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gold/20 rounded-xl">
            <Folder className="text-gold" size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Categories</h1>
            <p className="text-white/50 text-sm">Manage your category hierarchy</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Search */}
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold/60" size={18} />
            <input
              type="text"
              placeholder="Search categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-64 bg-white/5 border border-gold/20 rounded-lg pl-10 pr-4 py-2 text-white placeholder-white/40 focus:border-gold focus:outline-none"
            />
          </div>

          {/* Refresh */}
          <motion.button
            whileHover={{ scale: 1.05, rotate: 180 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchCategories}
            className="p-2 text-white/60 hover:text-gold transition-colors"
            title="Refresh"
          >
            <RefreshCw size={20} />
          </motion.button>

          {/* Add Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={openAddModal}
            className="flex items-center space-x-2 px-6 py-2.5 bg-gold text-black rounded-xl font-medium hover:bg-gold/90 transition-all shadow-lg shadow-gold/20"
          >
            <Plus size={18} />
            <span>Add Category</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <div className="bg-gradient-to-br from-gold/20 to-gold/5 border border-gold/20 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Total</p>
              <p className="text-2xl font-bold text-gold">{categories.length}</p>
            </div>
            <Folder className="text-gold/50" size={24} />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-500/20 to-green-500/5 border border-green-500/20 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Active</p>
              <p className="text-2xl font-bold text-green-400">
                {categories.filter(c => c.is_active).length}
              </p>
            </div>
            <div className="text-green-400/50">
              <span className="text-2xl">✓</span>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-red-500/20 to-red-500/5 border border-red-500/20 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Inactive</p>
              <p className="text-2xl font-bold text-red-400">
                {categories.filter(c => !c.is_active).length}
              </p>
            </div>
            <div className="text-red-400/50">
              <span className="text-2xl">✕</span>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-500/20 to-purple-500/5 border border-purple-500/20 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Root</p>
              <p className="text-2xl font-bold text-purple-400">
                {categories.filter(c => !c.parent_id).length}
              </p>
            </div>
            <div className="text-purple-400/50">
              <span className="text-2xl">📁</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Table */}
      {loading ? (
        <div className="bg-white/5 rounded-2xl border border-gold/10 p-8">
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-white/5 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      ) : (
        <CategoryTable
          categories={categories}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggleStatus={handleToggleStatus}
          searchQuery={searchQuery}
        />
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-b from-[#1A1A1A] to-[#0F0F0F] border border-gold/30 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-gold/20 flex items-center justify-between sticky top-0 bg-[#1A1A1A]/95 backdrop-blur-sm z-10 rounded-t-2xl">
                <h2 className="text-2xl font-display font-bold text-white">
                  {editingCategory ? 'Edit Category' : 'Add Category'}
                </h2>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={closeModal}
                  className="p-2 text-white/60 hover:text-white transition-colors"
                >
                  <X size={24} />
                </motion.button>
              </div>

              {/* Form */}
              <div className="p-6">
                <CategoryForm
                  category={editingCategory}
                  categories={categories}
                  onSubmit={handleSubmit}
                  onCancel={closeModal}
                  uploadingImage={uploadingImage}
                  onImageUpload={handleImageUpload}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
