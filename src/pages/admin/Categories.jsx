import { useEffect, useState } from 'react'
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Edit2, Trash2, X, Check, Folder, Upload, ChevronRight, Image as ImageIcon } from 'lucide-react'
import { supabase } from '../../lib/supabase'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    parent_id: '',
    image_url: ''
  })

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name', { ascending: true })
      
      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      console.error('Error fetching categories:', error)
      window.showAdminToast?.('Failed to fetch categories', 'error')
    } finally {
      setLoading(false)
    }
  }

  const generateSlug = (name) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  }

  const handleNameChange = (e) => {
    const name = e.target.value
    setFormData({
      ...formData,
      name,
      slug: editingCategory ? formData.slug : generateSlug(name)
    })
  }

  const handleImageUpload = async (file) => {
    if (!file) return
    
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
        
      setFormData(prev => ({ ...prev, image_url: publicUrl }))
      window.showAdminToast?.('Image uploaded successfully', 'success')
    } catch (error) {
      console.error('Error uploading image:', error)
      window.showAdminToast?.('Failed to upload image', 'error')
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const categoryData = {
        name: formData.name,
        slug: formData.slug,
        parent_id: formData.parent_id && formData.parent_id !== '' ? formData.parent_id : null,
        image_url: formData.image_url || null
      }

      console.log('🔍 Creating category with data:', JSON.stringify(categoryData, null, 2))

      if (editingCategory) {
        const { data, error } = await supabase
          .from('categories')
          .update(categoryData)
          .eq('id', editingCategory.id)
          .select()
        
        console.log('📝 Update response:', JSON.stringify({ data, error }, null, 2))
        
        if (error) throw error
        window.showAdminToast?.('Category updated successfully', 'success')
      } else {
        const { data, error } = await supabase
          .from('categories')
          .insert(categoryData)
          .select()
        
        console.log('➕ Insert response:', JSON.stringify({ data, error }, null, 2))
        
        if (error) throw error
        window.showAdminToast?.('Category created successfully', 'success')
      }

      setShowModal(false)
      setEditingCategory(null)
      setFormData({ name: '', slug: '', parent_id: '', image_url: '' })
      fetchCategories()
    } catch (error) {
      console.error('❌ Error saving category:', error)
      const errorMessage = error.message || error.details || 'Error saving category'
      console.error('Error details:', JSON.stringify({
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      }, null, 2))
      window.showAdminToast?.(errorMessage, 'error')
      alert(`Error: ${errorMessage}\nCode: ${error.code}\nDetails: ${error.details}`)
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
    setFormData({
      name: category.name,
      slug: category.slug,
      parent_id: category.parent_id || '',
      image_url: category.image_url || ''
    })
    setShowModal(true)
  }

  const getParentCategoryName = (parentId) => {
    const parent = categories.find(c => c.id === parentId)
    return parent ? parent.name : '—'
  }

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    category.slug.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const rootCategories = filteredCategories.filter(c => !c.parent_id)
  const getSubcategories = (parentId) => {
    return filteredCategories.filter(c => c.parent_id === parentId)
  }

  const renderCategoryRow = (category, level = 0) => {
    const subcategories = getSubcategories(category.id)
    const hasChildren = subcategories.length > 0

    return (
      <React.Fragment key={category.id}>
        <motion.tr
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ backgroundColor: 'rgba(218, 165, 32, 0.05)' }}
          className="border-b border-gold/10 transition-colors"
        >
          <td className="px-6 py-4">
            <div className="flex items-center space-x-3">
              {level > 0 && <ChevronRight className="text-gold/40" size={16} />}
              {category.image_url ? (
                <img src={category.image_url} alt={category.name} className="w-10 h-10 rounded-lg object-cover" />
              ) : (
                <div className="w-10 h-10 bg-gold/20 rounded-lg flex items-center justify-center">
                  <Folder className="text-gold" size={20} />
                </div>
              )}
              <span className="text-white font-medium" style={{ paddingLeft: level * 20 }}>
                {category.name}
              </span>
            </div>
          </td>
          <td className="px-6 py-4 text-white/60 text-sm">/{category.slug}</td>
          <td className="px-6 py-4 text-white/60 text-sm">{getParentCategoryName(category.parent_id)}</td>
          <td className="px-6 py-4">
            <div className="flex items-center space-x-2">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleEdit(category)}
                className="p-2 text-white/60 hover:text-gold transition-colors"
              >
                <Edit2 size={16} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleDelete(category.id)}
                className="p-2 text-white/60 hover:text-red-500 transition-colors"
              >
                <Trash2 size={16} />
              </motion.button>
            </div>
          </td>
        </motion.tr>
        {hasChildren && subcategories.map(sub => renderCategoryRow(sub, level + 1))}
      </React.Fragment>
    )
  }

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
            <Folder className="text-gold" size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Categories</h1>
            <p className="text-white/50 text-sm">Manage your category structure</p>
          </div>
        </motion.div>
        
        <div className="flex items-center space-x-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold/60" size={18} />
            <input
              type="text"
              placeholder="Search categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 bg-white/5 border border-gold/20 rounded-lg pl-10 pr-4 py-2 text-white placeholder-white/40 focus:border-gold focus:outline-none"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setEditingCategory(null)
              setFormData({ name: '', slug: '', parent_id: '', image_url: '' })
              setShowModal(true)
            }}
            className="btn-primary flex items-center space-x-2 whitespace-nowrap px-6 py-3 bg-gold text-black rounded-xl font-medium hover:bg-gold/90 transition-all shadow-lg shadow-gold/20"
          >
            <Plus size={18} />
            <span>Add Category</span>
          </motion.button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white/5 rounded-2xl border border-gold/10 p-8">
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-white/5 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      ) : filteredCategories.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-2xl border border-gold/10"
        >
          <div className="p-4 bg-white/5 rounded-full mb-4">
            <Folder className="text-white/30" size={48} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No categories found</h3>
          <p className="text-white/50 mb-6">{searchQuery ? 'Try adjusting your search' : 'Add your first category to get started'}</p>
          {!searchQuery && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setEditingCategory(null)
                setFormData({ name: '', slug: '', parent_id: '', image_url: '' })
                setShowModal(true)
              }}
              className="px-6 py-3 bg-gold text-black rounded-xl font-medium"
            >
              Add First Category
            </motion.button>
          )}
        </motion.div>
      ) : (
        <div className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl border border-gold/10 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gold/20 bg-black/30">
                <th className="px-6 py-4 text-left text-white/60 font-medium text-sm">Name</th>
                <th className="px-6 py-4 text-left text-white/60 font-medium text-sm">Slug</th>
                <th className="px-6 py-4 text-left text-white/60 font-medium text-sm">Parent</th>
                <th className="px-6 py-4 text-left text-white/60 font-medium text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rootCategories.map(category => renderCategoryRow(category))}
            </tbody>
          </table>
        </div>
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
              className="bg-gradient-to-b from-[#1A1A1A] to-[#0F0F0F] border border-gold/30 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="p-6 border-b border-gold/20 flex items-center justify-between sticky top-0 bg-[#1A1A1A]/95 backdrop-blur-sm z-10 rounded-t-2xl">
                <h2 className="text-2xl font-display font-bold text-white">
                  {editingCategory ? 'Edit Category' : 'Add Category'}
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
                <div>
                  <label className="block text-white/80 text-sm mb-2">Category Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={handleNameChange}
                    required
                    className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                    placeholder="e.g., Men's Fashion"
                  />
                </div>

                <div>
                  <label className="block text-white/80 text-sm mb-2">Slug</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    required
                    className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                    placeholder="e.g., mens-fashion"
                  />
                </div>

                <div>
                  <label className="block text-white/80 text-sm mb-2">Parent Category</label>
                  <select
                    value={formData.parent_id}
                    onChange={(e) => setFormData({ ...formData, parent_id: e.target.value })}
                    className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                  >
                    <option value="">No Parent (Root Category)</option>
                    {categories
                      .filter(c => !c.parent_id && c.id !== editingCategory?.id)
                      .map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-white/80 text-sm mb-2">Category Image</label>
                  {formData.image_url ? (
                    <div className="relative w-full h-32 rounded-lg overflow-hidden border border-gold/20">
                      <img src={formData.image_url} alt="Category" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, image_url: '' })}
                        className="absolute top-2 right-2 p-1 bg-red-500/80 rounded text-white"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gold/20 border-dashed rounded-lg cursor-pointer hover:border-gold/40 transition-colors bg-black/20">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {uploadingImage ? (
                          <div className="animate-spin text-gold mb-2">
                            <Upload size={28} />
                          </div>
                        ) : (
                          <Upload className="text-gold/60 mb-2" size={28} />
                        )}
                        <p className="text-white/60 text-sm">
                          {uploadingImage ? 'Uploading...' : 'Click to upload image'}
                        </p>
                        <p className="text-white/40 text-xs mt-1">PNG, JPG up to 5MB</p>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e.target.files[0])}
                        disabled={uploadingImage}
                      />
                    </label>
                  )}
                </div>

                <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gold/20">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-6 py-3 text-white/60 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="btn-primary flex items-center space-x-2"
                  >
                    <Check size={18} />
                    <span>{editingCategory ? 'Update' : 'Create'} Category</span>
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
