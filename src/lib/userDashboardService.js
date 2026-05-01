import { supabase } from './supabase'

// ============================================
// PROFILE SERVICES
// ============================================

/**
 * Get current user's profile (creates one if missing)
 * @returns {Promise<Object>} User profile data
 */
export const getUserProfile = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) throw new Error('User not authenticated')

    // Try to get existing profile
    const { data: existingProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    // If profile exists, return it
    if (!fetchError && existingProfile) {
      return { success: true, data: existingProfile }
    }

    // If no profile exists (PGRST116 = no rows), create one
    if (fetchError?.code === 'PGRST116' || fetchError?.message?.includes('0 rows')) {
      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          email: user.email,
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (insertError) throw insertError
      return { success: true, data: newProfile }
    }

    throw fetchError
  } catch (error) {
    console.error('Error fetching user profile:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Update user profile
 * @param {Object} profileData - Profile data to update
 * @returns {Promise<Object>} Updated profile data
 */
export const updateUserProfile = async (profileData) => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) throw new Error('User not authenticated')

    const { data, error } = await supabase
      .from('profiles')
      .update({
        name: profileData.name,
        phone: profileData.phone,
        avatar_url: profileData.avatar_url,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)
      .select()
      .single()

    if (error) throw error

    return { success: true, data }
  } catch (error) {
    console.error('Error updating profile:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Upload avatar image
 * @param {File} file - Image file to upload
 * @returns {Promise<Object>} Uploaded file URL
 */
export const uploadAvatar = async (file) => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) throw new Error('User not authenticated')

    const fileExt = file.name.split('.').pop()
    const fileName = `avatar-${user.id}-${Date.now()}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, file)

    if (uploadError) throw uploadError

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName)

    return { success: true, url: publicUrl }
  } catch (error) {
    console.error('Error uploading avatar:', error)
    return { success: false, error: error.message }
  }
}

// ============================================
// ORDERS SERVICES
// ============================================

/**
 * Get user's orders
 * @returns {Promise<Array>} Array of orders
 */
export const getUserOrders = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) throw new Error('User not authenticated')

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) throw error

    return { success: true, data: data || [] }
  } catch (error) {
    console.error('Error fetching orders:', error)
    return { success: false, error: error.message, data: [] }
  }
}

/**
 * Get order details with items
 * @param {string} orderId - Order ID
 * @returns {Promise<Object>} Order details
 */
export const getOrderDetails = async (orderId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) throw new Error('User not authenticated')

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .single()

    if (orderError) throw orderError

    const { data: items, error: itemsError } = await supabase
      .from('order_items')
      .select('*, products(name, image_url)')
      .eq('order_id', orderId)

    if (itemsError) throw itemsError

    return { success: true, data: { ...order, items } }
  } catch (error) {
    console.error('Error fetching order details:', error)
    return { success: false, error: error.message }
  }
}

// ============================================
// ADDRESS SERVICES
// ============================================

/**
 * Get user's addresses
 * @returns {Promise<Array>} Array of addresses
 */
export const getUserAddresses = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) throw new Error('User not authenticated')

    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) throw error

    return { success: true, data: data || [] }
  } catch (error) {
    console.error('Error fetching addresses:', error)
    return { success: false, error: error.message, data: [] }
  }
}

/**
 * Add new address
 * @param {Object} addressData - Address data
 * @returns {Promise<Object>} Created address
 */
export const addAddress = async (addressData) => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) throw new Error('User not authenticated')

    // If setting as default, unset other defaults
    if (addressData.is_default) {
      await supabase
        .from('addresses')
        .update({ is_default: false })
        .eq('user_id', user.id)
    }

    const { data, error } = await supabase
      .from('addresses')
      .insert([{
        user_id: user.id,
        full_name: addressData.full_name || 'User',
        phone: addressData.phone || '',
        address_line1: addressData.full_address || addressData.address_line1 || '',
        address_line2: addressData.address_line2 || '',
        city: addressData.city,
        state: addressData.state,
        postal_code: addressData.pincode || addressData.postal_code || '',
        country: addressData.country || 'India',
        is_default: addressData.is_default || false
      }])
      .select()
      .single()

    if (error) throw error

    return { success: true, data }
  } catch (error) {
    console.error('Error adding address:', error)
    console.error('Error details:', JSON.stringify(error, null, 2))
    return { success: false, error: error.message || 'Unknown error adding address' }
  }
}

/**
 * Update address
 * @param {string} addressId - Address ID
 * @param {Object} addressData - Updated address data
 * @returns {Promise<Object>} Updated address
 */
export const updateAddress = async (addressId, addressData) => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) throw new Error('User not authenticated')

    // If setting as default, unset other defaults
    if (addressData.is_default) {
      await supabase
        .from('addresses')
        .update({ is_default: false })
        .eq('user_id', user.id)
        .neq('id', addressId)
    }

    const { data, error } = await supabase
      .from('addresses')
      .update({
        full_name: addressData.full_name,
        phone: addressData.phone,
        address_line1: addressData.full_address || addressData.address_line1,
        city: addressData.city,
        state: addressData.state,
        postal_code: addressData.pincode || addressData.postal_code,
        is_default: addressData.is_default
      })
      .eq('id', addressId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) throw error

    return { success: true, data }
  } catch (error) {
    console.error('Error updating address:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Delete address
 * @param {string} addressId - Address ID
 * @returns {Promise<Object>} Delete result
 */
export const deleteAddress = async (addressId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) throw new Error('User not authenticated')

    const { error } = await supabase
      .from('addresses')
      .delete()
      .eq('id', addressId)
      .eq('user_id', user.id)

    if (error) throw error

    return { success: true }
  } catch (error) {
    console.error('Error deleting address:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Set address as default
 * @param {string} addressId - Address ID
 * @returns {Promise<Object>} Updated address
 */
export const setDefaultAddress = async (addressId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) throw new Error('User not authenticated')

    // First, unset all defaults
    await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', user.id)

    // Set the selected address as default
    const { data, error } = await supabase
      .from('addresses')
      .update({ is_default: true })
      .eq('id', addressId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) throw error

    return { success: true, data }
  } catch (error) {
    console.error('Error setting default address:', error)
    return { success: false, error: error.message }
  }
}

// ============================================
// SETTINGS SERVICES
// ============================================

/**
 * Change user password
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} Update result
 */
export const changePassword = async (newPassword) => {
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })

    if (error) throw error

    return { success: true }
  } catch (error) {
    console.error('Error changing password:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Delete user account
 * @returns {Promise<Object>} Delete result
 */
export const deleteAccount = async () => {
  try {
    const { error } = await supabase.auth.admin.deleteUser(
      (await supabase.auth.getUser()).data.user.id
    )

    if (error) throw error

    return { success: true }
  } catch (error) {
    console.error('Error deleting account:', error)
    return { success: false, error: error.message }
  }
}
