import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useProducts({ category, search, limit = 50 } = {}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        
        let query = supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('is_featured', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(limit);

        // If category is a slug (not UUID), look up the category ID first
        if (category) {
          const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(category);
          
          if (isUUID) {
            // Category is already a UUID
            query = query.eq('category_id', category);
          } else {
            // Category is a slug - look up the ID
            const { data: catData, error: catError } = await supabase
              .from('categories')
              .select('id')
              .eq('slug', category)
              .maybeSingle();
            
            if (catError) {
              console.error('Error fetching category:', catError);
            }
            
            if (catData?.id) {
              query = query.eq('category_id', catData.id);
            } else {
              // Category not found - return empty result
              setProducts([]);
              setLoading(false);
              return;
            }
          }
        }

        if (search) {
          query = query.ilike('title', `%${search}%`);
        }

        const { data, error } = await query;

        if (error) throw error;
        setProducts(data || []);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category, search, limit]);

  return { products, loading, error };
}
