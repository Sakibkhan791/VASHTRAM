import { useEffect, useState, useCallback } from 'react'
import React from 'react'
import { motion, AnimatePresence, Reorder } from 'framer-motion'
import { 
  Plus, Search, Edit2, Trash2, X, Check, Folder, Upload, ChevronRight, 
  GripVertical, Eye, EyeOff, ArrowUp, ArrowDown, Sparkles, Tag,
  Layers, MoreVertical, RefreshCw
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

export default function AdminCategoriesEnhanced() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [expandedCategories, setExpandedCategories] = useState(new Set())
  const [activeTab, setActiveTab] = useState('all') // all, active, inactive
  
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    parent_id: '',
    image_url: '',
    banner_image: '',
    description: '',
    meta_title: '',
    meta_description: '',
    is_active: true,
    is_featured: false
  })

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true })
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

  const handleImageUpload = async (file, field = 'image_url') => {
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
        
      setFormData(prev => ({ ...prev, [field]: publicUrl }))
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
        image_url: formData.image_url || null,
        banner_image: formData.banner_image || null,
        description: formData.description || null,
        meta_title: formData.meta_title || null,
        meta_description: formData.meta_description || null,
        is_active: formData.is_active,
        is_featured: formData.is_featured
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
      resetForm()
      fetchCategories()
    } catch (error) {
      console.error('❌ Error saving category:', error)
      const errorMessage = error.message || error.details || 'Error saving category'
      window.showAdminToast?.(errorMessage, 'error')
      alert(`Error: ${errorMessage}\nCode: ${error.code}`)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      parent_id: '',
      image_url: '',
      banner_image: '',
      description: '',
      meta_title: '',
      meta_description: '',
      is_active: true,
      is_featured: false
    })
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
      image_url: category.image_url || '',
      banner_image: category.banner_image || '',
      description: category.description || '',
      meta_title: category.meta_title || '',
      meta_description: category.meta_description || '',
      is_active: category.is_active,
      is_featured: category.is_featured
    })
    setShowModal(true)
  }

  const toggleExpand = (categoryId) => {
    const newExpanded = new Set(expandedCategories)
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId)
    } else {
      newExpanded.add(categoryId)
    }
    setExpandedCategories(newExpanded)
  }

  const handleReorder = async (newOrder) => {
    setCategories(newOrder)
    
    // Update sort_order in database
    try {
      const updates = newOrder.map((cat, index) => ({
        id: cat.id,
        sort_order: index + 1
      }))
      
      for (const update of updates) {
        await supabase
          .from('categories')
          .update({ sort_order: update.sort_order })
          .eq('id', update.id)
      }
    } catch (error) {
      console.error('Error updating sort order:', error)
    }
  }

  const toggleStatus = async (category) => {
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
      window.showAdminToast?.('Failed to update status', 'error')
    }
  }

  const getParentCategoryName = (parentId) => {
    const parent = categories.find(c => c.id === parentId)
    return parent ? parent.name : '—'
  }

  // Filter categories
  const filteredCategories = categories.filter(category => {
    const matchesSearch = 
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.slug.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesTab = 
      activeTab === 'all' ? true :
      activeTab === 'active' ? category.is_active :
      !category.is_active
    
    return matchesSearch && matchesTab
  })

  // Group by parent
  const rootCategories = filteredCategories.filter(c => !c.parent_id)
  const getSubcategories = (parentId) => filteredCategories.filter(c => c.parent_id === parentId)

  const stats = {
    total: categories.length,
    active: categories.filter(c => c.is_active).length,
    inactive: categories.filter(c => !c.is_active).length,
    featured: categories.filter(c => c.is_featured).length
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-gold/20 to-gold/5 border border-gold/20 rounded-xl p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Total</p>
              <p className="text-2xl font-bold text-gold">{stats.total}</p>
            </div>
            <Layers className="text-gold/50" size={24} />
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-500/20 to-green-500/5 border border-green-500/20 rounded-xl p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Active</p>
              <p className="text-2xl font-bold text-green-400">{stats.active}</p>
            </div>
            <Eye className="text-green-400/50" size={24} />
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-red-500/20 to-red-500/5 border border-red-500/20 rounded-xl p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Inactive</p>
              <p className="text-2xl font-bold text-red-400">{stats.inactive}</p>
            </div>
            <EyeOff className="text-red-400/50" size={24} />
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-purple-500/20 to-purple-500/5 border border-purple-500/20 rounded-xl p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Featured</p>
              <p className="text-2xl font-bold text-purple-400">{stats.featured}</p>
            </div>
            <Sparkles className="text-purple-400/50" size={24} />
          </div>
        </motion.div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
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
            <p className="text-white/50 text-sm">Manage your category hierarchy</p>
          </div>
        </motion.div>
        
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Tabs */}
          <div className="flex bg-white/5 rounded-lg p-1">
            {['all', 'active', 'inactive'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded text-sm capitalize transition-colors ${
                  activeTab === tab 
                    ? 'bg-gold text-black font-medium' 
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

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
          >
            <RefreshCw size={20} />
          </motion.button>

          {/* Add Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setEditingCategory(null)
              resetForm()
              setShowModal(true)
            }}
            className="flex items-center space-x-2 px-6 py-2.5 bg-gold text-black rounded-xl font-medium hover:bg-gold/90 transition-all shadow-lg shadow-gold/20"
          >
            <Plus size={18} />
            <span>Add Category</span>
          </motion.button>
        </div>
      </div>

      {/* Categories List */}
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
        </motion.div>
      ) : (
        <div className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl border border-gold/10 overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-gold/20 bg-black/30 text-white/60 font-medium text-sm">
            <div className="col-span-1"></div>
            <div className="col-span-4">Category</div>
            <div className="col-span-2">Slug</div>
            <div className="col-span-2">Parent</div>
            <div className="col-span-1 text-center">Status</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          {/* Categories - Reorderable List */}
          <Reorder.Group axis="y" values={rootCategories} onReorder={handleReorder} className="divide-y divide-gold/10">
            {rootCategories.map((category) => (
              <CategoryRow
                key={category.id}
                category={category}
                subcategories={getSubcategories(category.id)}
                expanded={expandedCategories.has(category.id)}
                onToggle={() => toggleExpand(category.id)}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleStatus={toggleStatus}
                getParentName={getParentCategoryName}
                level={0}
              />
            ))}
          </Reorder.Group>
        </div>
      )}

      {/* Modal */}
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
              {/* Modal Header */}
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

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/80 text-sm mb-2">Name *</label>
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
                    <label className="block text-white/80 text-sm mb-2">Slug *</label>
                    <input
                      type="text"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      required
                      className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                      placeholder="e.g., mens-fashion"
                    />
                  </div>
                </div>

                {/* Parent Category */}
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

                {/* Images */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/80 text-sm mb-2">Category Image</label>
                    <ImageUpload
                      imageUrl={formData.image_url}
                      onUpload={(file) => handleImageUpload(file, 'image_url')}
                      onRemove={() => setFormData({ ...formData, image_url: '' })}
                      uploading={uploadingImage}
                    />
                  </div>
                  <div>
                    <label className="block text-white/80 text-sm mb-2">Banner Image</label>
                    <ImageUpload
                      imageUrl={formData.banner_image}
                      onUpload={(file) => handleImageUpload(file, 'banner_image')}
                      onRemove={() => setFormData({ ...formData, banner_image: '' })}
                      uploading={uploadingImage}
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-white/80 text-sm mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                    placeholder="Category description..."
                  />
                </div>

                {/* SEO Fields */}
                <div className="border-t border-gold/10 pt-4">
                  <h4 className="text-gold font-medium mb-4 flex items-center space-x-2">
                    <Tag size={16} />
                    <span>SEO Settings</span>
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-white/80 text-sm mb-2">Meta Title</label>
                      <input
                        type="text"
                        value={formData.meta_title}
                        onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                        className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                        placeholder="SEO title..."
                      />
                    </div>
                    <div>
                      <label className="block text-white/80 text-sm mb-2">Meta Description</label>
                      <textarea
                        value={formData.meta_description}
                        onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                        rows={2}
                        className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white focus:border-gold focus:outline-none"
                        placeholder="SEO description..."
                      />
                    </div>
                  </div>
                </div>

                {/* Status Toggles */}
                <div className="flex items-center space-x-6">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="w-4 h-4 rounded border-gold/20 bg-white/5 text-gold focus:ring-gold"
                    />
                    <span className="text-white/80">Active</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_featured}
                      onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                      className="w-4 h-4 rounded border-gold/20 bg-white/5 text-gold focus:ring-gold"
                    />
                    <span className="text-white/80">Featured</span>
                  </label>
                </div>

                {/* Actions */}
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
                    className="px-6 py-3 bg-gold text-black rounded-xl font-medium hover:bg-gold/90 transition-colors flex items-center space-x-2"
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

// Category Row Component
function CategoryRow({ category, subcategories, expanded, onToggle, onEdit, onDelete, onToggleStatus, getParentName, level }) {
  return (
    <Reorder.Item value={category}>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="group"
      >
        <div 
          className={`grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-gold/5 transition-colors ${
            !category.is_active ? 'opacity-50' : ''
          }`}
          style={{ paddingLeft: `${24 + level * 24}px` }}
        >
          {/* Drag Handle */}
          <div className="col-span-1 flex items-center space-x-2">
            <motion.div 
              className="cursor-grab active:cursor-grabbing text-white/30 hover:text-white/60"
              whileHover={{ scale: 1.1 }}
            >
              <GripVertical size={18} />
            </motion.div>
            {subcategories.length > 0 && (
              <button onClick={onToggle} className="text-white/50 hover:text-gold">
                <ChevronRight 
                  size={18} 
                  className={`transition-transform ${expanded ? 'rotate-90' : ''}`}
                />
              </button>
            )}
          </div>

          {/* Category Info */}
          <div className="col-span-4 flex items-center space-x-3">
            {category.image_url ? (
              <img src={category.image_url} alt={category.name} className="w-10 h-10 rounded-lg object-cover" />
            ) : (
              <div className="w-10 h-10 bg-gold/20 rounded-lg flex items-center justify-center">
                <Folder className="text-gold" size={20} />
              </div>
            )}
            <div>
              <span className="text-white font-medium">{category.name}</span>
              {category.is_featured && (
                <span className="ml-2 px-1.5 py-0.5 bg-purple-500/20 text-purple-400 text-[10px] rounded">
                  FEATURED
                </span>
              )}
            </div>
          </div>

          {/* Slug */}
          <div className="col-span-2 text-white/60 text-sm font-mono">
            /{category.slug}
          </div>

          {/* Parent */}
          <div className="col-span-2 text-white/60 text-sm">
            {getParentName(category.parent_id)}
          </div>

          {/* Status */}
          <div className="col-span-1 text-center">
            <button
              onClick={() => onToggleStatus(category)}
              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                category.is_active 
                  ? 'bg-green-500/20 text-green-400' 
                  : 'bg-red-500/20 text-red-400'
              }`}
            >
              {category.is_active ? 'Active' : 'Hidden'}
            </button>
          </div>

          {/* Actions */}
          <div className="col-span-2 flex items-center justify-end space-x-1">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onEdit(category)}
              className="p-2 text-white/60 hover:text-gold transition-colors"
            >
              <Edit2 size={16} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onDelete(category.id)}
              className="p-2 text-white/60 hover:text-red-500 transition-colors"
            >
              <Trash2 size={16} />
            </motion.button>
          </div>
        </div>

        {/* Subcategories */}
        <AnimatePresence>
          {expanded && subcategories.map(sub => (
            <CategoryRow
              key={sub.id}
              category={sub}
              subcategories={[]}
              expanded={false}
              onToggle={() => {}}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleStatus={onToggleStatus}
              getParentName={getParentName}
              level={level + 1}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </Reorder.Item>
  )
}

// Image Upload Component
function ImageUpload({ imageUrl, onUpload, onRemove, uploading }) {
  return (
    <div>
      {imageUrl ? (
        <div className="relative w-full h-32 rounded-lg overflow-hidden border border-gold/20">
          <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={onRemove}
            className="absolute top-2 right-2 p-1 bg-red-500/80 rounded text-white hover:bg-red-500"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gold/20 border-dashed rounded-lg cursor-pointer hover:border-gold/40 transition-colors bg-black/20">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            {uploading ? (
              <div className="animate-spin text-gold mb-2">
                <RefreshCw size={28} />
              </div>
            ) : (
              <Upload className="text-gold/60 mb-2" size={28} />
            )}
            <p className="text-white/60 text-sm">
              {uploading ? 'Uploading...' : 'Click to upload'}
            </p>
            <p className="text-white/40 text-xs mt-1">PNG, JPG up to 5MB</p>
          </div>
          <input
            type="file"
            className="hidden"
            accept="image/*"
            onChange={(e) => onUpload(e.target.files[0])}
            disabled={uploading}
          />
        </label>
      )}
    </div>
  )
}
