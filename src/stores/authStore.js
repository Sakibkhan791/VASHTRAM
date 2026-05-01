import { create } from 'zustand'
import { supabase, getCurrentUser } from '../lib/supabase'

// HARDCODED ADMIN EMAIL - ONLY THIS EMAIL CAN BE ADMIN
// This is the single source of truth for admin access
const ADMIN_EMAIL = 'kagency786@gmail.com'

// Helper function to determine role based on email
const getRoleFromEmail = (email) => {
  return email === ADMIN_EMAIL ? 'admin' : 'user'
}

export const useAuthStore = create((set, get) => ({
  user: null,
  role: null,
  isLoading: true,
  isInitializing: false,
  
  // Helper to check if current user is admin
  // Uses hardcoded email check - NOT database role
  isAdmin: () => {
    const user = get().user
    return user?.email === ADMIN_EMAIL
  },
  
  initialize: async () => {
    // Prevent concurrent initialization calls
    if (get().isInitializing) return
    
    set({ isInitializing: true })
    
    try {
      const user = await getCurrentUser()
      if (user) {
        // Role determined by email ONLY - hardcoded security
        const role = getRoleFromEmail(user.email)
        set({ user, role, isLoading: false, isInitializing: false })
      } else {
        set({ user: null, role: null, isLoading: false, isInitializing: false })
      }
    } catch (error) {
      console.error('Auth initialization error:', error)
      set({ user: null, role: null, isLoading: false, isInitializing: false })
    }
  },
  
  setUser: (user, databaseRole) => {
    // Override any database role - use email-based role only
    const role = getRoleFromEmail(user?.email)
    set({ user, role })
  },
  
  logout: () => set({ user: null, role: null }),
}))

supabase.auth.onAuthStateChange(async (event, session) => {
  // Use timeout to prevent lock contention
  setTimeout(async () => {
    try {
      if (event === 'SIGNED_IN' && session) {
        // Role determined by email ONLY - hardcoded security
        const role = getRoleFromEmail(session.user.email)
        useAuthStore.getState().setUser(session.user, role)
      } else if (event === 'SIGNED_OUT') {
        useAuthStore.getState().logout()
      }
    } catch (error) {
      console.error('Auth state change error:', error)
    }
  }, 0)
})
