import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { User, Camera, Save, Loader2, AlertCircle, CheckCircle, MessageSquare, Clock, CheckCheck } from 'lucide-react'
import { getUserProfile, updateUserProfile, uploadAvatar } from '../../lib/userDashboardService'
import { getUserComplaints } from '../../lib/complaintService'

export default function Profile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  })
  const fileInputRef = useRef(null)

  // Complaints state
  const [complaints, setComplaints] = useState([])
  const [complaintsLoading, setComplaintsLoading] = useState(false)

  useEffect(() => {
    fetchProfile()
  }, [])

  // Fetch complaints when profile loads
  useEffect(() => {
    if (profile?.email) {
      fetchUserComplaints()
    }
  }, [profile?.email])

  const fetchUserComplaints = async () => {
    console.log('Fetching complaints for email:', profile.email)
    setComplaintsLoading(true)
    const result = await getUserComplaints(profile.email)
    console.log('Complaints fetch result:', result)
    if (result.success) {
      setComplaints(result.data)
    } else {
      console.error('Failed to fetch complaints:', result.error)
    }
    setComplaintsLoading(false)
  }

  const fetchProfile = async () => {
    setLoading(true)
    const result = await getUserProfile()
    
    if (result.success) {
      setProfile(result.data)
      setFormData({
        name: result.data.name || '',
        email: result.data.email || '',
        phone: result.data.phone || ''
      })
      setError('')
    } else {
      setError(result.error || 'Failed to load profile')
    }
    
    setLoading(false)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    const result = await updateUserProfile(formData)
    
    if (result.success) {
      setProfile(result.data)
      setSuccess('Profile updated successfully!')
      setIsEditing(false)
      setTimeout(() => setSuccess(''), 3000)
    } else {
      setError(result.error || 'Failed to update profile')
    }
    
    setSaving(false)
  }

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setSaving(true)
    setError('')

    // Upload avatar
    const uploadResult = await uploadAvatar(file)
    
    if (uploadResult.success) {
      // Update profile with new avatar URL
      const updateResult = await updateUserProfile({
        ...formData,
        avatar_url: uploadResult.url
      })
      
      if (updateResult.success) {
        setProfile(updateResult.data)
        setSuccess('Avatar updated successfully!')
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(updateResult.error || 'Failed to update avatar')
      }
    } else {
      setError(uploadResult.error || 'Failed to upload avatar')
    }
    
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-gold animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">My Profile</h1>
        <p className="text-white/60">Manage your personal information</p>
      </div>

      {/* Success Message */}
      {success && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400"
        >
          <CheckCircle size={20} className="mr-3 flex-shrink-0" />
          <span>{success}</span>
        </motion.div>
      )}

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400"
        >
          <AlertCircle size={20} className="mr-3 flex-shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      <div className="premium-card p-8">
        {/* Avatar Section */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative">
            <div className="w-28 h-28 rounded-full bg-gold/20 flex items-center justify-center border-4 border-gold/30 overflow-hidden">
              {profile?.avatar_url ? (
                <img 
                  src={profile.avatar_url} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="text-gold" size={48} />
              )}
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleAvatarClick}
              disabled={saving}
              className="absolute bottom-0 right-0 w-10 h-10 bg-gold rounded-full flex items-center justify-center text-black hover:bg-gold-light transition-colors disabled:opacity-50"
            >
              <Camera size={18} />
            </motion.button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
          <p className="text-white/60 text-sm mt-4">Click the camera icon to change avatar</p>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-white/80 text-sm mb-2">Full Name</label>
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-white/5 border border-gold/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                placeholder="Enter your name"
              />
            ) : (
              <div className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white flex justify-between items-center">
                <span>{profile?.name || 'Not set'}</span>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-gold hover:text-gold-light text-sm"
                >
                  Edit
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-white/80 text-sm mb-2">Email</label>
            <div className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white/60">
              {profile?.email || formData.email}
            </div>
            <p className="text-white/40 text-xs mt-1">Email cannot be changed</p>
          </div>

          <div>
            <label className="block text-white/80 text-sm mb-2">Phone Number</label>
            {isEditing ? (
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full bg-white/5 border border-gold/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                placeholder="Enter your phone number"
              />
            ) : (
              <div className="w-full bg-white/5 border border-gold/20 rounded-lg px-4 py-3 text-white flex justify-between items-center">
                <span>{profile?.phone || 'Not set'}</span>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-gold hover:text-gold-light text-sm"
                >
                  Edit
                </button>
              </div>
            )}
          </div>

          {isEditing && (
            <div className="flex space-x-4 pt-4">
              <motion.button
                type="submit"
                disabled={saving}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 py-3 bg-gradient-to-r from-gold to-gold-light text-black font-semibold rounded-lg hover:shadow-lg hover:shadow-gold/30 transition-all duration-300 disabled:opacity-50 flex items-center justify-center"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    Save Changes
                  </>
                )}
              </motion.button>
              <motion.button
                type="button"
                disabled={saving}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setIsEditing(false)
                  setFormData({
                    name: profile?.name || '',
                    email: profile?.email || '',
                    phone: profile?.phone || ''
                  })
                }}
                className="px-6 py-3 border border-gold/30 text-white rounded-lg hover:bg-gold/10 transition-colors disabled:opacity-50"
              >
                Cancel
              </motion.button>
            </div>
          )}
        </form>

        {/* Member Since */}
        <div className="mt-8 pt-6 border-t border-gold/20">
          <div className="flex justify-between items-center">
            <span className="text-white/60">Member Since</span>
            <span className="text-white">
              {profile?.created_at 
                ? new Date(profile.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })
                : 'N/A'
              }
            </span>
          </div>
        </div>
      </div>

      {/* My Complaints & Requests Section */}
      <div className="mt-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gold/20 rounded-xl">
            <MessageSquare className="text-gold" size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">My Complaints & Requests</h2>
            <p className="text-white/60 text-sm">Track your submitted complaints and support requests</p>
          </div>
        </div>

        {complaintsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-gold animate-spin" />
          </div>
        ) : complaints.length === 0 ? (
          <div className="premium-card p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="text-white/30" size={32} />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">No complaints yet</h3>
            <p className="text-white/60">You haven&apos;t submitted any complaints or requests.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {complaints.map((complaint) => (
              <motion.div
                key={complaint.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="premium-card p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      complaint.status === 'resolved' ? 'bg-green-500/20' : 'bg-yellow-500/20'
                    }`}>
                      {complaint.status === 'resolved' ? (
                        <CheckCheck className="text-green-400" size={18} />
                      ) : (
                        <Clock className="text-yellow-400" size={18} />
                      )}
                    </div>
                    <div>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        complaint.status === 'resolved'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {complaint.status === 'resolved' ? 'Resolved' : 'Pending'}
                      </span>
                      <p className="text-white/40 text-xs mt-1">
                        Submitted on {new Date(complaint.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/80 leading-relaxed">{complaint.message}</p>
                </div>

                {complaint.status === 'resolved' && complaint.resolved_at && (
                  <div className="mt-4 pt-4 border-t border-gold/20">
                    <p className="text-green-400 text-sm flex items-center">
                      <CheckCheck size={16} className="mr-2" />
                      Resolved on {new Date(complaint.resolved_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
