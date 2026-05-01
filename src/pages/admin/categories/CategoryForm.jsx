import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Upload, X, Check } from 'lucide-react'
import { supabase } from '../../../lib/supabase'

export default function CategoryForm({ 
  category, 
  categories, 
  onSubmit, 
  onCancel, 
  uploadingImage, 
  onImageUpload 
}) {
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    parent_id: '',
    image_url: '',
    is_active: true
  })

  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name,
        slug: category.slug,
        parent_id: category.parent_id || '',
        image_url: category.image_url || '',
        is_active: category.is_active ?? true
      })
    }
  }, [category])

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  const handleNameChange = (e) => {
    const name = e.target.value
    setFormData({
      ...formData,
      name,
      slug: category ? formData.slug : generateSlug(name)
    })
    if (errors.name) setErrors({ ...errors, name: '' })
  }

  const handleSlugChange = (e) => {
    const slug = e.target.value
    setFormData({ ...formData, slug })
    if (errors.slug) setErrors({ ...errors, slug: '' })
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    }
    
    if (!formData.slug.trim()) {
      newErrors.slug = 'Slug is required'
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validateForm()) {
      onSubmit(formData)
    }
  }

  const handleImageUpload = async (file) => {
    if (!file) return
    onImageUpload(file, 'image_url')
  }

  const availableParents = categories.filter(
    c => !c.parent_id && c.id !== category?.id
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Name */}
      <div>
        <label className="block text-white/80 text-sm mb-2">Name *</label>
        <input
          type="text"
          value={formData.name}
          onChange={handleNameChange}
          className={`w-full bg-white/5 border rounded-lg px-4 py-3 text-white focus:outline-none transition-colors ${
            errors.name ? 'border-red-500 focus:border-red-500' : 'border-gold/20 focus:border-gold'
          }`}
          placeholder="e.g., Men's Fashion"
        />
        {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name}</p>}
      </div>

      {/* Slug */}
      <div>
        <label className="block text-white/80 text-sm mb-2">Slug *</label>
        <input
          type="text"
          value={formData.slug}
          onChange={handleSlugChange}
          className={`w-full bg-white/5 border rounded-lg px-4 py-3 text-white focus:outline-none transition-colors ${
            errors.slug ? 'border-red-500 focus:border-red-500' : 'border-gold/20 focus:border-gold'
          }`}
          placeholder="e.g., mens-fashion"
        />
        {errors.slug && <p className="text-red-400 text-sm mt-1">{errors.slug}</p>}
        <p className="text-white/40 text-xs mt-1">Auto-generated from name. Edit if needed.</p>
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
          {availableParents.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Image Upload */}
      <div>
        <label className="block text-white/80 text-sm mb-2">Category Image</label>
        {formData.image_url ? (
          <div className="relative w-full h-32 rounded-lg overflow-hidden border border-gold/20">
            <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => setFormData({ ...formData, image_url: '' })}
              className="absolute top-2 right-2 p-1 bg-red-500/80 rounded text-white hover:bg-red-500 transition-colors"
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
                {uploadingImage ? 'Uploading...' : 'Click to upload'}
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

      {/* Active Toggle */}
      <div className="flex items-center space-x-3">
        <input
          type="checkbox"
          id="is_active"
          checked={formData.is_active}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
          className="w-4 h-4 rounded border-gold/20 bg-white/5 text-gold focus:ring-gold"
        />
        <label htmlFor="is_active" className="text-white/80 cursor-pointer">
          Active (visible in store)
        </label>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gold/20">
        <button
          type="button"
          onClick={onCancel}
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
          <span>{category ? 'Update' : 'Create'} Category</span>
        </motion.button>
      </div>
    </form>
  )
}
