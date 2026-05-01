import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Debug: Log env loading (remove in production)
console.log('Supabase URL loaded:', supabaseUrl ? '✓ Yes' : '✗ No')
console.log('Supabase Key loaded:', supabaseAnonKey ? '✓ Yes' : '✗ No')

// Strict validation - fail fast with clear error
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables.\n' +
    'Please ensure:\n' +
    '1. .env file exists in project root\n' +
    '2. VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set\n' +
    '3. Server was restarted after .env changes'
  )
}

// Use global variable to ensure singleton across HMR (Hot Module Replacement)
const globalKey = '__VASHTRAM_SUPABASE_CLIENT__'
const globalStore = typeof window !== 'undefined' ? window : globalThis

// Custom storage to avoid navigator lock issues
const customStorage = {
  getItem: (key) => {
    if (typeof window === 'undefined') return null
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem: (key, value) => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(key, value)
    } catch {
      // Ignore storage errors
    }
  },
  removeItem: (key) => {
    if (typeof window === 'undefined') return
    try {
      localStorage.removeItem(key)
    } catch {
      // Ignore storage errors
    }
  }
}

// Create or return existing singleton instance (global for HMR survival)
function getSupabaseClient() {
  // Check global first (survives HMR)
  if (globalStore[globalKey]) {
    return globalStore[globalKey]
  }
  
  // Create new instance if not exists
  const client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: customStorage,
      // Disable navigator lock that causes timeout errors
      lock: undefined,
      // Use a consistent storage key to prevent multiple GoTrueClient instances
      storageKey: 'vashtram-auth-token'
    },
    global: {
      headers: {
        'apikey': supabaseAnonKey
      }
    }
  })
  
  // Store in global to survive HMR
  globalStore[globalKey] = client
  return client
}

export const supabase = getSupabaseClient()

export const signUp = async (email, password, name, phone = '') => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name, phone, role: 'user' }
    }
  })
  if (error) throw error
  return data
}

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  if (error) throw error
  return data
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export const getUserRole = async (userId) => {
  const { data, error } = await supabase
    .from('users')
    .select('role')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data?.role || 'user'
}

export const updateUserRole = async (userId, newRole) => {
  const { data, error } = await supabase
    .from('users')
    .update({ role: newRole })
    .eq('id', userId)
    .select()
    .maybeSingle()
  if (error) throw error
  return data
}

export const makeUserAdminByEmail = async (email) => {
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .maybeSingle()
  
  if (userError) {
    throw new Error('Database error: ' + userError.message)
  }
  
  if (!userData) {
    throw new Error('User not found in database. Please sign up first.')
  }
  
  return await updateUserRole(userData.id, 'admin')
}

// ============================================
// PASSWORD RESET FUNCTIONS
// ============================================

/**
 * Send password reset email to user
 * @param {string} email - User's email address
 * @returns {Promise<Object>} Result of password reset request
 */
export const sendPasswordResetEmail = async (email) => {
  // Detect current origin and port
  const redirectUrl = `${window.location.origin}/reset-password`
  console.log('Sending password reset email with redirectTo:', redirectUrl)
  
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: redirectUrl,
  })
  
  if (error) {
    console.error('Send password reset email error:', error)
    throw error
  }
  
  console.log('Password reset email sent successfully')
  return data
}

/**
 * Update user password (requires authenticated session)
 * @param {string} newPassword - New password to set
 * @returns {Promise<Object>} Updated user data
 */
export const updatePassword = async (newPassword) => {
  // First verify we have a session
  const { data: { session } } = await supabase.auth.getSession()
  
  if (!session) {
    throw new Error('No active session found. Please use a valid reset link.')
  }
  
  console.log('Updating password for user:', session.user.id)
  
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword
  })
  
  if (error) {
    console.error('Update password error:', error)
    throw error
  }
  
  console.log('Password updated successfully')
  return data
}

/**
 * Check if current session is from password recovery
 * @returns {Promise<boolean>} True if user is in recovery flow
 */
export const isPasswordRecoveryFlow = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  // Check if we have a session and we're on the reset-password page
  return !!session && window.location.pathname === '/reset-password'
}
