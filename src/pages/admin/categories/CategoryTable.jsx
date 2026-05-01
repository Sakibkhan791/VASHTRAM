import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Edit2, Trash2, ChevronRight, Folder, Eye, EyeOff } from 'lucide-react'

export default function CategoryTable({ 
  categories, 
  onEdit, 
  onDelete, 
  onToggleStatus,
  searchQuery 
}) {
  const [expandedCategories, setExpandedCategories] = useState(new Set())

  const toggleExpand = (categoryId) => {
    const newExpanded = new Set(expandedCategories)
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId)
    } else {
      newExpanded.add(categoryId)
    }
    setExpandedCategories(newExpanded)
  }

  const getParentCategoryName = (parentId) => {
    const parent = categories.find(c => c.id === parentId)
    return parent ? parent.name : '—'
  }

  const getSubcategories = (parentId) => {
    return categories.filter(c => c.parent_id === parentId)
  }

  const rootCategories = categories.filter(c => !c.parent_id)

  const filteredRootCategories = rootCategories.filter(cat => {
    const matchesSearch = 
      cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cat.slug.toLowerCase().includes(searchQuery.toLowerCase())
    
    if (matchesSearch) return true
    
    // Check if any subcategory matches
    const subcategories = getSubcategories(cat.id)
    return subcategories.some(sub => 
      sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.slug.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })

  if (categories.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-2xl border border-gold/10"
      >
        <div className="p-4 bg-white/5 rounded-full mb-4">
          <Folder className="text-white/30" size={48} />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">No categories found</h3>
        <p className="text-white/50">Add your first category to get started</p>
      </motion.div>
    )
  }

  return (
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

      {/* Categories */}
      <div className="divide-y divide-gold/10">
        {filteredRootCategories.map((category) => (
          <CategoryRow
            key={category.id}
            category={category}
            subcategories={getSubcategories(category.id)}
            expanded={expandedCategories.has(category.id)}
            onToggle={() => toggleExpand(category.id)}
            onEdit={onEdit}
            onDelete={onDelete}
            onToggleStatus={onToggleStatus}
            getParentName={getParentCategoryName}
            level={0}
            searchQuery={searchQuery}
          />
        ))}
      </div>
    </div>
  )
}

// Category Row Component
function CategoryRow({ 
  category, 
  subcategories, 
  expanded, 
  onToggle, 
  onEdit, 
  onDelete, 
  onToggleStatus, 
  getParentName, 
  level,
  searchQuery 
}) {
  const shouldShow = (cat) => {
    if (!searchQuery) return true
    return cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           cat.slug.toLowerCase().includes(searchQuery.toLowerCase())
  }

  const filteredSubcategories = subcategories.filter(sub => shouldShow(sub))

  return (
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
        {/* Expand/Collapse */}
        <div className="col-span-1 flex items-center space-x-2">
          {subcategories.length > 0 && (
            <button 
              onClick={onToggle} 
              className="text-white/50 hover:text-gold transition-colors"
            >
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
            <img 
              src={category.image_url} 
              alt={category.name} 
              className="w-10 h-10 rounded-lg object-cover" 
            />
          ) : (
            <div className="w-10 h-10 bg-gold/20 rounded-lg flex items-center justify-center">
              <Folder className="text-gold" size={20} />
            </div>
          )}
          <span className="text-white font-medium">{category.name}</span>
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
                ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' 
                : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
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
            title="Edit"
          >
            <Edit2 size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onDelete(category.id)}
            className="p-2 text-white/60 hover:text-red-500 transition-colors"
            title="Delete"
          >
            <Trash2 size={16} />
          </motion.button>
        </div>
      </div>

      {/* Subcategories */}
      <AnimatePresence>
        {expanded && filteredSubcategories.map(sub => (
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
            searchQuery={searchQuery}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  )
}
