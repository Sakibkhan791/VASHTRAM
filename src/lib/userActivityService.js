import { supabase } from './supabase'

/**
 * Fetch user activities for admin
 * @param {string} userId - User ID to fetch activities for
 * @returns {Promise<Object>} User activities
 */
export const getUserActivities = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('user_activities')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) throw error

    return { success: true, data: data || [] }
  } catch (error) {
    console.error('Error fetching user activities:', error)
    return { success: false, error: error.message, data: [] }
  }
}

/**
 * Fetch all recent activities (admin only)
 * @param {number} limit - Number of activities to fetch
 * @returns {Promise<Object>} All user activities
 */
export const getAllActivities = async (limit = 100) => {
  try {
    const { data, error } = await supabase
      .from('user_activities')
      .select('*, user:users(name, email)')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error

    return { success: true, data: data || [] }
  } catch (error) {
    console.error('Error fetching all activities:', error)
    return { success: false, error: error.message, data: [] }
  }
}

/**
 * Log a user activity (admin only)
 * @param {Object} activity - Activity data
 * @returns {Promise<Object>} Created activity
 */
export const logActivity = async (activity) => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    const { data, error } = await supabase
      .from('user_activities')
      .insert({
        user_id: activity.userId,
        user_email: activity.userEmail,
        activity_type: activity.type,
        activity_title: activity.title,
        activity_description: activity.description,
        metadata: activity.metadata || {}
      })
      .select()
      .single()

    if (error) throw error

    return { success: true, data }
  } catch (error) {
    console.error('Error logging activity:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Fetch user stats for admin
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User statistics
 */
export const getUserStats = async (userId) => {
  try {
    // Fetch orders count
    const { count: ordersCount, error: ordersError } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)

    if (ordersError) throw ordersError

    // Fetch complaints count
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('email')
      .eq('id', userId)
      .single()

    let complaintsCount = 0
    if (profile?.email) {
      const { count, error: complaintsError } = await supabase
        .from('complaints')
        .select('*', { count: 'exact', head: true })
        .eq('email', profile.email)
      
      if (!complaintsError) {
        complaintsCount = count || 0
      }
    }

    // Fetch activities count
    const { count: activitiesCount, error: activitiesError } = await supabase
      .from('user_activities')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)

    if (activitiesError) throw activitiesError

    return {
      success: true,
      data: {
        ordersCount: ordersCount || 0,
        complaintsCount,
        activitiesCount: activitiesCount || 0
      }
    }
  } catch (error) {
    console.error('Error fetching user stats:', error)
    return { success: false, error: error.message }
  }
}
