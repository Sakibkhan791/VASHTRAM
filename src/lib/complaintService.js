import { supabase } from './supabase'

/**
 * Submit a new complaint
 * @param {Object} data - Complaint data
 * @param {string} data.name - User's name
 * @param {string} data.email - User's email
 * @param {string} data.message - Complaint message
 * @returns {Promise<Object>} - Created complaint data
 */
export const submitComplaint = async ({ name, email, message }) => {
  try {
    console.log('Submitting complaint:', { name, email, message: message.substring(0, 50) + '...' })

    // Validate inputs
    if (!name || !email || !message) {
      throw new Error('All fields are required')
    }

    const { data, error } = await supabase
      .from('complaints')
      .insert([
        {
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          status: 'pending'
        }
      ])
      .select()
      .single()

    if (error) {
      console.error('Supabase insert error:', error)
      throw error
    }

    console.log('Complaint submitted successfully:', data)
    return { success: true, data }
  } catch (error) {
    console.error('Error submitting complaint:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    })
    return {
      success: false,
      error: error.message || 'Failed to submit complaint',
      code: error.code
    }
  }
}

/**
 * Fetch all complaints (admin only)
 * @returns {Promise<Array>} - Array of complaints
 */
export const getComplaints = async () => {
  try {
    console.log('Fetching complaints...')

    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase select error:', error)
      throw error
    }

    console.log(`Fetched ${data?.length || 0} complaints`)
    return { success: true, data: data || [] }
  } catch (error) {
    console.error('Error fetching complaints:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    })
    return {
      success: false,
      error: error.message || 'Failed to fetch complaints',
      data: [],
      code: error.code
    }
  }
}

/**
 * Update complaint status (admin only)
 * @param {string} id - Complaint ID
 * @param {string} status - New status ('pending' or 'resolved')
 * @returns {Promise<Object>} - Updated complaint data
 */
export const updateComplaintStatus = async (id, status) => {
  try {
    console.log(`Updating complaint ${id} to status: ${status}`)

    // Validate inputs
    if (!id || !status) {
      throw new Error('Complaint ID and status are required')
    }

    if (!['pending', 'resolved'].includes(status)) {
      throw new Error('Status must be either "pending" or "resolved"')
    }

    const { data, error } = await supabase
      .from('complaints')
      .update({ status })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Supabase update error:', error)
      throw error
    }

    console.log('Complaint updated successfully:', data)
    return { success: true, data }
  } catch (error) {
    console.error('Error updating complaint status:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    })
    return {
      success: false,
      error: error.message || 'Failed to update complaint status',
      code: error.code
    }
  }
}

/**
 * Subscribe to real-time complaint updates (admin only)
 * @param {Function} callback - Callback function for new/updated complaints
 * @returns {Object} - Subscription object
 */
export const subscribeToComplaints = (callback) => {
  const subscription = supabase
    .channel('complaints_channel')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'complaints'
      },
      (payload) => {
        callback(payload)
      }
    )
    .subscribe()

  return subscription
}

/**
 * Unsubscribe from complaint updates
 * @param {Object} subscription - Subscription object from subscribeToComplaints
 */
export const unsubscribeFromComplaints = (subscription) => {
  if (subscription) {
    supabase.removeChannel(subscription)
  }
}

/**
 * Fetch complaints by user email
 * @param {string} email - User's email address
 * @returns {Promise<Array>} - Array of user's complaints
 */
export const getUserComplaints = async (email) => {
  try {
    console.log(`Fetching complaints for user: ${email}`)

    if (!email) {
      throw new Error('Email is required')
    }

    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .eq('email', email)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error fetching user complaints:', error)
      throw error
    }

    console.log(`Fetched ${data?.length || 0} complaints for user`)
    return { success: true, data: data || [] }
  } catch (error) {
    console.error('Error fetching user complaints:', {
      code: error.code,
      message: error.message,
      details: error.details,
    })
    return {
      success: false,
      error: error.message || 'Failed to fetch complaints',
      data: [],
      code: error.code
    }
  }
}
