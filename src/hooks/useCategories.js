import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

// Cache for categories to prevent unnecessary API calls
let categoriesCache = null;
let cacheTimestamp = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Hook to fetch all categories with hierarchy
 */
export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check cache first
    if (categoriesCache && cacheTimestamp && (Date.now() - cacheTimestamp < CACHE_DURATION)) {
      setCategories(categoriesCache);
      setLoading(false);
      return;
    }

    const fetchCategories = async () => {
      try {
        setLoading(true);
        
        // Fetch all active categories
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true })
          .order('name', { ascending: true });

        if (error) throw error;

        // Build hierarchy
        const hierarchy = buildCategoryHierarchy(data || []);
        
        // Update cache
        categoriesCache = hierarchy;
        cacheTimestamp = Date.now();
        
        setCategories(hierarchy);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return { categories, loading, error };
}

/**
 * Hook to fetch a single category with all children
 */
export function useCategory(slug) {
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) return;

    const fetchCategory = async () => {
      try {
        setLoading(true);

        // Get category with children using RPC function
        const { data, error } = await supabase
          .rpc('get_category_with_children', { category_slug: slug });

        if (error) throw error;

        setCategory(data?.[0] || null);
      } catch (err) {
        console.error('Error fetching category:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCategory();
  }, [slug]);

  return { category, loading, error };
}

/**
 * Hook to fetch category menu (for mega menu)
 */
export function useCategoryMenu() {
  const [menuData, setMenuData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check cache
    if (categoriesCache && cacheTimestamp && (Date.now() - cacheTimestamp < CACHE_DURATION)) {
      setMenuData(categoriesCache);
      setLoading(false);
      return;
    }

    const fetchMenu = async () => {
      try {
        setLoading(true);

        // Use the RPC function for optimized query
        const { data, error } = await supabase
          .rpc('get_category_menu');

        if (error) {
          // Fallback to regular query if RPC fails
          const { data: fallbackData, error: fallbackError } = await supabase
            .from('categories')
            .select('*')
            .eq('is_active', true)
            .order('sort_order', { ascending: true });

          if (fallbackError) throw fallbackError;
          
          const hierarchy = buildCategoryHierarchy(fallbackData || []);
          setMenuData(hierarchy);
        } else {
          setMenuData(data || []);
        }
      } catch (err) {
        console.error('Error fetching menu:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  return { menuData, loading, error };
}

/**
 * Hook for admin category management
 */
export function useAdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch all categories (including inactive)
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setCategories(data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create category
  const createCategory = useCallback(async (categoryData) => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .insert({
          ...categoryData,
          level: categoryData.parent_id ? 2 : 1
        })
        .select()
        .single();

      if (error) throw error;
      
      // Clear cache
      categoriesCache = null;
      cacheTimestamp = null;
      
      return data;
    } catch (err) {
      console.error('Error creating category:', err);
      throw err;
    }
  }, []);

  // Update category
  const updateCategory = useCallback(async (id, categoryData) => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .update(categoryData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      // Clear cache
      categoriesCache = null;
      cacheTimestamp = null;
      
      return data;
    } catch (err) {
      console.error('Error updating category:', err);
      throw err;
    }
  }, []);

  // Delete category
  const deleteCategory = useCallback(async (id) => {
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      // Clear cache
      categoriesCache = null;
      cacheTimestamp = null;
    } catch (err) {
      console.error('Error deleting category:', err);
      throw err;
    }
  }, []);

  // Update sort order (for drag & drop)
  const updateSortOrder = useCallback(async (id, newSortOrder) => {
    try {
      const { error } = await supabase
        .from('categories')
        .update({ sort_order: newSortOrder })
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      console.error('Error updating sort order:', err);
      throw err;
    }
  }, []);

  return {
    categories,
    loading,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    updateSortOrder
  };
}

/**
 * Build category hierarchy from flat array
 */
function buildCategoryHierarchy(categories) {
  const categoryMap = {};
  const hierarchy = [];

  // Create map of all categories
  categories.forEach(cat => {
    categoryMap[cat.id] = { ...cat, children: [] };
  });

  // Build hierarchy
  categories.forEach(cat => {
    if (cat.parent_id && categoryMap[cat.parent_id]) {
      categoryMap[cat.parent_id].children.push(categoryMap[cat.id]);
    } else {
      hierarchy.push(categoryMap[cat.id]);
    }
  });

  return hierarchy;
}

/**
 * Get breadcrumb for a category
 */
export function getCategoryBreadcrumb(categories, categoryId) {
  const breadcrumb = [];
  const categoryMap = {};

  categories.forEach(cat => {
    categoryMap[cat.id] = cat;
  });

  let current = categoryMap[categoryId];
  while (current) {
    breadcrumb.unshift(current);
    current = current.parent_id ? categoryMap[current.parent_id] : null;
  }

  return breadcrumb;
}

/**
 * Generate slug from name
 */
export function generateSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
