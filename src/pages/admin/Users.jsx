import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, User, Shield, UserX, Users2, Crown, Calendar, ChevronLeft, ChevronRight, Loader2, Eye, Activity, ShoppingBag, MessageSquare, X, RefreshCw, AlertCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { getUserActivities, getUserStats } from '../../lib/userActivityService'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [syncStatus, setSyncStatus] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [deletingId, setDeletingId] = useState(null)
  const itemsPerPage = 10
  
  // User details modal state
  const [selectedUser, setSelectedUser] = useState(null)
  const [userActivities, setUserActivities] = useState([])
  const [userStats, setUserStats] = useState(null)
  const [activitiesLoading, setActivitiesLoading] = useState(false)

  useEffect(() => {
    // Auto-sync missing users on page load (silent mode), then fetch
    const initUsers = async () => {
      try {
        await syncMissingUsers(true) // silent mode
      } catch (err) {
        console.error('Auto-sync failed:', err)
      }
      await fetchUsers()
    }
    initUsers()
    
    // Refresh users every 30 seconds to keep count accurate
    const interval = setInterval(() => {
      fetchUsers()
    }, 30000)
    
    // Realtime subscription to users table
    const subscription = supabase
      .channel('users_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'users' },
        (payload) => {
          console.log('Realtime user change:', payload)
          fetchUsers() // Refresh users when any change occurs
        }
      )
      .subscribe()
    
    return () => {
      subscription.unsubscribe()
      clearInterval(interval)
    }
  }, [])

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setUsers(data || [])
      console.log('Fetched users:', data?.length || 0)
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  // Sync missing users from auth.users to public.users
  const syncMissingUsers = async (silent = false) => {
    if (!silent) setSyncStatus('syncing')
    try {
      // Get all auth users (admin only)
      const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()
      
      if (authError) {
        console.error('Error listing auth users:', authError)
        if (!silent) setSyncStatus('error')
        return
      }
      
      // Get existing users in public.users
      const { data: existingUsers } = await supabase.from('users').select('id')
      const existingIds = new Set(existingUsers?.map(u => u.id) || [])
      
      // Find missing users
      const missingUsers = authUsers?.users?.filter(u => !existingIds.has(u.id)) || []
      
      if (missingUsers.length === 0) {
        console.log('No missing users to sync')
        if (!silent) {
          setSyncStatus('up_to_date')
          setTimeout(() => setSyncStatus(''), 2000)
        }
        return
      }
      
      console.log(`Syncing ${missingUsers.length} missing users...`)
      
      // Insert missing users
      const usersToInsert = missingUsers.map(user => ({
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'Unknown',
        phone: user.user_metadata?.phone || '',
        role: user.email === 'kagency786@gmail.com' ? 'admin' : 'user',
        created_at: user.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString()
      }))
      
      const { error: insertError } = await supabase
        .from('users')
        .insert(usersToInsert)
        .select()
      
      if (insertError) {
        console.error('Error inserting users:', insertError)
        if (!silent) setSyncStatus('error')
        return
      }
      
      console.log(`Synced ${usersToInsert.length} users successfully`)
      if (!silent) {
        setSyncStatus('synced')
        setTimeout(() => setSyncStatus(''), 2000)
      }
    } catch (error) {
      console.error('Error syncing users:', error)
      if (!silent) setSyncStatus('error')
    }
  }

  const updateUserRole = async (userId, newRole) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ role: newRole })
        .eq('id', userId)
      
      if (error) throw error
      
      window.showAdminToast?.(`User role updated to ${newRole}`, 'success')
      fetchUsers()
    } catch (error) {
      console.error('Error updating user role:', error)
      window.showAdminToast?.('Failed to update user role', 'error')
    }
  }

  const deleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try {
      setDeletingId(userId)
      const { error } = await supabase.from('users').delete().eq('id', userId)
      if (error) throw error
      
      window.showAdminToast?.('User deleted successfully', 'success')
      fetchUsers()
    } catch (error) {
      console.error('Error deleting user:', error)
      window.showAdminToast?.('Failed to delete user', 'error')
    } finally {
      setDeletingId(null)
    }
  }

  // Fetch user activities for modal
  const fetchUserDetails = async (user) => {
    setSelectedUser(user)
    setActivitiesLoading(true)
    
    const [activitiesResult, statsResult] = await Promise.all([
      getUserActivities(user.id),
      getUserStats(user.id)
    ])
    
    if (activitiesResult.success) {
      setUserActivities(activitiesResult.data)
    }
    
    if (statsResult.success) {
      setUserStats(statsResult.data)
    }
    
    setActivitiesLoading(false)
  }

  // Get activity icon based on type
  const getActivityIcon = (type) => {
    switch (type) {
      case 'profile_update': return Activity
      case 'order_placed': return ShoppingBag
      case 'complaint_submitted': return MessageSquare
      case 'login': return User
      default: return Activity
    }
  }

  // Get activity color based on type
  const getActivityColor = (type) => {
    switch (type) {
      case 'profile_update': return 'text-blue-400 bg-blue-500/20'
      case 'order_placed': return 'text-green-400 bg-green-500/20'
      case 'complaint_submitted': return 'text-yellow-400 bg-yellow-500/20'
      case 'login': return 'text-purple-400 bg-purple-500/20'
      default: return 'text-white/60 bg-white/10'
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = roleFilter === 'all' || user.role === roleFilter
    return matchesSearch && matchesRole
  })

  const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center space-x-3"
      >
        <div className="p-2 bg-gold/20 rounded-xl">
          <Users2 className="text-gold" size={28} />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Users</h1>
          <p className="text-white/50 text-sm">Manage user accounts and roles</p>
        </div>
      </motion.div>

      {/* Stats Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-gold/20 to-gold/5 border border-gold/30 rounded-xl p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Total Users</p>
              <p className="text-3xl font-bold text-white">
                {loading ? '...' : users.length}
              </p>
            </div>
            <div className="p-3 bg-gold/20 rounded-lg">
              <Users2 className="text-gold" size={24} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-blue-500/20 to-blue-500/5 border border-blue-500/30 rounded-xl p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Admins</p>
              <p className="text-3xl font-bold text-white">
                {loading ? '...' : users.filter(u => u.role === 'admin').length}
              </p>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <Shield className="text-blue-400" size={24} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-green-500/20 to-green-500/5 border border-green-500/30 rounded-xl p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Regular Users</p>
              <p className="text-3xl font-bold text-white">
                {loading ? '...' : users.filter(u => u.role === 'user').length}
              </p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-lg">
              <User className="text-green-400" size={24} />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold/60" size={18} />
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-gold/20 rounded-lg pl-10 pr-4 py-2 text-white placeholder-white/40 focus:border-gold focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="bg-white/5 border border-gold/20 rounded-lg px-4 py-2 text-white focus:border-gold focus:outline-none"
        >
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </select>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => syncMissingUsers(false)}
          disabled={syncStatus === 'syncing'}
          className="flex items-center space-x-2 px-4 py-2 bg-gold/20 border border-gold/30 rounded-lg text-gold hover:bg-gold/30 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={syncStatus === 'syncing' ? 'animate-spin' : ''} size={18} />
          <span>
            {syncStatus === 'syncing' ? 'Syncing...' : 
             syncStatus === 'synced' ? 'Synced!' : 
             syncStatus === 'up_to_date' ? 'Up to date' : 
             syncStatus === 'error' ? 'Error' : 'Sync Users'}
          </span>
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={fetchUsers}
          disabled={loading}
          className="flex items-center space-x-2 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white hover:bg-white/20 transition-colors disabled:opacity-50"
          title="Refresh user count"
        >
          <RefreshCw className={loading ? 'animate-spin' : ''} size={18} />
          <span>Refresh</span>
        </motion.button>
      </div>
      
      {/* Sync Status Message */}
      {syncStatus === 'error' && (
        <div className="flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">
          <AlertCircle size={18} />
          <span>Error syncing users. Check console for details.</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-gradient-to-r from-[#1A1A1A] to-[#0F0F0F] rounded-xl h-20 border border-gold/10"
            >
              <div className="flex items-center h-full px-6 space-x-4">
                <div className="w-10 h-10 bg-white/5 rounded-full animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-white/10 rounded w-48 animate-pulse" />
                  <div className="h-3 bg-white/5 rounded w-32 animate-pulse" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20"
        >
          <div className="p-4 bg-white/5 rounded-full mb-4">
            <Users2 className="text-white/30" size={48} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No users found</h3>
          <p className="text-white/50">{searchQuery ? 'Try adjusting your search' : 'Users will appear here'}</p>
        </motion.div>
      ) : (
        <div className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl border border-gold/10 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-black/50 border-b border-gold/20">
                <tr>
                  <th className="text-left text-white/60 font-medium py-4 px-6">User</th>
                  <th className="text-left text-white/60 font-medium py-4 px-6">Email</th>
                  <th className="text-left text-white/60 font-medium py-4 px-6">Role</th>
                  <th className="text-left text-white/60 font-medium py-4 px-6">Joined</th>
                  <th className="text-left text-white/60 font-medium py-4 px-6">Updated</th>
                  <th className="text-left text-white/60 font-medium py-4 px-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                {filteredUsers.map((user, index) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, delay: index * 0.04 }}
                    whileHover={{ backgroundColor: 'rgba(255,255,255,0.08)', scale: 1.005 }}
                    className="border-b border-gold/10 transition-colors cursor-pointer"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center overflow-hidden ${
                          user.role === 'admin' ? 'bg-gold/20' : 'bg-white/10'
                        }`}>
                          {user.avatar_url ? (
                            <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
                          ) : user.role === 'admin' ? (
                            <Crown className="text-gold" size={18} />
                          ) : (
                            <User className="text-white/60" size={18} />
                          )}
                        </div>
                        <div>
                          <span className="text-white font-medium">{user.name || 'Unknown'}</span>
                          <p className="text-white/50 text-sm">{user.email}</p>
                          {user.phone && (
                            <p className="text-gold/70 text-xs">📞 {user.phone}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-white/80">{user.email}</td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                        user.role === 'admin' 
                          ? 'bg-gold/20 text-gold border border-gold/30' 
                          : 'bg-white/10 text-white/80 border border-white/20'
                      }`}>
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2 text-white/60">
                        <Calendar size={14} />
                        <span>{new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2 text-white/60">
                        <Calendar size={14} />
                        <span>{user.updated_at ? new Date(user.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '-'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-1">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => fetchUserDetails(user)}
                          className="p-2 text-white/60 hover:text-blue-400 transition-colors"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </motion.button>
                        {user.role === 'user' && (
                          <button
                            onClick={() => updateUserRole(user.id, 'admin')}
                            className="p-2 text-white/60 hover:text-gold transition-colors"
                            title="Make Admin"
                          >
                            <Shield size={18} />
                          </button>
                        )}
                        {user.role === 'admin' && user.id !== 'current-user-id' && (
                          <button
                            onClick={() => updateUserRole(user.id, 'user')}
                            className="p-2 text-white/60 hover:text-white transition-colors"
                            title="Remove Admin"
                          >
                            <User size={18} />
                          </button>
                        )}
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => deleteUser(user.id)}
                          disabled={deletingId === user.id}
                          className="p-2 text-white/60 hover:text-red-400 transition-colors disabled:opacity-50"
                          title="Delete User"
                        >
                          {deletingId === user.id ? <Loader2 className="animate-spin" size={18} /> : <UserX size={18} />}
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* User Details Modal */}
          <AnimatePresence>
            {selectedUser && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={() => setSelectedUser(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  className="bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] rounded-2xl border border-gold/20 max-w-2xl w-full max-h-[90vh] overflow-hidden"
                  onClick={e => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="p-6 border-b border-gold/20 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        selectedUser.role === 'admin' ? 'bg-gold/20' : 'bg-white/10'
                      }`}>
                        {selectedUser.avatar_url ? (
                          <img src={selectedUser.avatar_url} alt={selectedUser.name} className="w-full h-full rounded-full object-cover" />
                        ) : selectedUser.role === 'admin' ? (
                          <Crown className="text-gold" size={24} />
                        ) : (
                          <User className="text-white/60" size={24} />
                        )}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-white">{selectedUser.name || 'Unknown'}</h2>
                        <p className="text-white/60 text-sm">{selectedUser.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedUser(null)}
                      className="p-2 text-white/60 hover:text-white transition-colors"
                    >
                      <X size={24} />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                    {/* User Stats */}
                    {userStats && (
                      <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-white/5 rounded-lg p-4 text-center">
                          <ShoppingBag className="w-6 h-6 text-gold mx-auto mb-2" />
                          <p className="text-2xl font-bold text-white">{userStats.ordersCount}</p>
                          <p className="text-white/60 text-sm">Orders</p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-4 text-center">
                          <MessageSquare className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                          <p className="text-2xl font-bold text-white">{userStats.complaintsCount}</p>
                          <p className="text-white/60 text-sm">Complaints</p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-4 text-center">
                          <Activity className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                          <p className="text-2xl font-bold text-white">{userStats.activitiesCount}</p>
                          <p className="text-white/60 text-sm">Activities</p>
                        </div>
                      </div>
                    )}

                    {/* User Info */}
                    <div className="bg-white/5 rounded-lg p-4 mb-6">
                      <h3 className="text-lg font-semibold text-white mb-4">User Information</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-white/60 text-sm">Phone</p>
                          <p className="text-white">{selectedUser.phone || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-white/60 text-sm">Role</p>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                            selectedUser.role === 'admin' 
                              ? 'bg-gold/20 text-gold' 
                              : 'bg-white/10 text-white/80'
                          }`}>
                            {selectedUser.role}
                          </span>
                        </div>
                        <div>
                          <p className="text-white/60 text-sm">Joined</p>
                          <p className="text-white">{new Date(selectedUser.created_at).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-white/60 text-sm">Last Updated</p>
                          <p className="text-white">{selectedUser.updated_at ? new Date(selectedUser.updated_at).toLocaleDateString() : 'Never'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Activity Timeline */}
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
                      {activitiesLoading ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="w-8 h-8 text-gold animate-spin" />
                        </div>
                      ) : userActivities.length === 0 ? (
                        <p className="text-white/60 text-center py-8">No recent activity</p>
                      ) : (
                        <div className="space-y-3">
                          {userActivities.map((activity) => {
                            const ActivityIcon = getActivityIcon(activity.activity_type)
                            const colorClass = getActivityColor(activity.activity_type)
                            return (
                              <motion.div
                                key={activity.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex items-start space-x-3 bg-white/5 rounded-lg p-3"
                              >
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                                  <ActivityIcon size={16} />
                                </div>
                                <div className="flex-1">
                                  <p className="text-white font-medium">{activity.activity_title}</p>
                                  <p className="text-white/60 text-sm">{activity.activity_description}</p>
                                  <p className="text-white/40 text-xs mt-1">
                                    {new Date(activity.created_at).toLocaleString()}
                                  </p>
                                </div>
                              </motion.div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Pagination */}
          {filteredUsers.length > itemsPerPage && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gold/20">
              <span className="text-white/50 text-sm">
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length} users
              </span>
              <div className="flex items-center space-x-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 bg-white/5 rounded-lg text-white/60 hover:text-white disabled:opacity-30 transition-colors"
                >
                  <ChevronLeft size={20} />
                </motion.button>
                <span className="text-white/60 text-sm px-3">
                  Page {currentPage} of {Math.ceil(filteredUsers.length / itemsPerPage)}
                </span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentPage(p => Math.min(Math.ceil(filteredUsers.length / itemsPerPage), p + 1))}
                  disabled={currentPage === Math.ceil(filteredUsers.length / itemsPerPage)}
                  className="p-2 bg-white/5 rounded-lg text-white/60 hover:text-white disabled:opacity-30 transition-colors"
                >
                  <ChevronRight size={20} />
                </motion.button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
