// Helper functions for Supabase debugging

import { supabase } from './supabase'

// Check if required tables exist
export const checkDatabaseSetup = async () => {
  const results = {
    products: false,
    users: false,
    categories: false,
    orders: false,
    error: null
  }
  
  try {
    // Check products table
    const { error: productsError } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .limit(1)
    
    if (!productsError) results.products = true
    
    // Check users table
    const { error: usersError } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .limit(1)
    
    if (!usersError) results.users = true
    
    // Check categories table
    const { error: categoriesError } = await supabase
      .from('categories')
      .select('id', { count: 'exact', head: true })
      .limit(1)
    
    if (!categoriesError) results.categories = true
    
    // Check orders table
    const { error: ordersError } = await supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .limit(1)
    
    if (!ordersError) results.orders = true
    
  } catch (err) {
    results.error = err.message
  }
  
  return results
}

// Get detailed error info
export const getSupabaseErrorDetails = (error) => {
  if (!error) return null
  
  return {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
    // Common error codes
    isAuthError: error.code?.startsWith('PGRST') || error.code?.startsWith('AUTH'),
    isPermissionError: error.code === '42501' || error.message?.includes('permission'),
    isNotFoundError: error.code === 'PGRST116' || error.message?.includes('not found'),
  }
}

// Log formatted error to console
export const logSupabaseError = (context, error) => {
  console.group(`🔴 Supabase Error: ${context}`)
  console.error('Message:', error.message)
  console.error('Code:', error.code)
  console.error('Details:', error.details)
  console.error('Hint:', error.hint)
  
  if (error.message?.includes('400')) {
    console.warn('💡 Hint: Check if table exists in Supabase and RLS policies are configured')
  }
  if (error.message?.includes('401')) {
    console.warn('💡 Hint: Authentication required or API key is invalid')
  }
  if (error.message?.includes('403') || error.code === '42501') {
    console.warn('💡 Hint: RLS policy blocking access. Check your Supabase RLS settings.')
  }
  
  console.groupEnd()
}
