import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RefreshCw, MessageSquare, CheckCircle, Clock, AlertCircle, Eye, Mail, ExternalLink, X } from 'lucide-react'
import { getComplaints, updateComplaintStatus, subscribeToComplaints, unsubscribeFromComplaints } from '../../lib/complaintService'

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [selectedComplaint, setSelectedComplaint] = useState(null)

  useEffect(() => {
    fetchComplaints()

    // Subscribe to real-time updates
    const subscription = subscribeToComplaints((payload) => {
      if (payload.eventType === 'INSERT') {
        setComplaints(prev => [payload.new, ...prev])
      } else if (payload.eventType === 'UPDATE') {
        setComplaints(prev => 
          prev.map(c => c.id === payload.new.id ? payload.new : c)
        )
      }
    })

    return () => {
      unsubscribeFromComplaints(subscription)
    }
  }, [])

  const fetchComplaints = async () => {
    setLoading(true)
    const result = await getComplaints()
    
    if (result.success) {
      setComplaints(result.data)
      setError('')
    } else {
      setError(result.error || 'Failed to fetch complaints')
    }
    
    setLoading(false)
  }

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id)
    const result = await updateComplaintStatus(id, newStatus)
    
    if (result.success) {
      setComplaints(prev => 
        prev.map(c => c.id === id ? { ...c, status: newStatus } : c)
      )
    } else {
      setError(result.error || 'Failed to update status')
    }
    
    setUpdatingId(null)
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (status) => {
    if (status === 'resolved') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
          <CheckCircle size={12} className="mr-1" />
          Resolved
        </span>
      )
    }
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
        <Clock size={12} className="mr-1" />
        Pending
      </span>
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">Complaints Management</h1>
          <p className="text-white/60">View and manage user complaints</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={fetchComplaints}
          disabled={loading}
          className="flex items-center px-4 py-2 bg-gold/10 border border-gold/30 rounded-lg text-gold hover:bg-gold/20 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={18} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </motion.button>
      </div>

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

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="premium-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm mb-1">Total Complaints</p>
              <p className="text-3xl font-bold text-white">{complaints.length}</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center">
              <MessageSquare className="text-gold" size={24} />
            </div>
          </div>
        </div>

        <div className="premium-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm mb-1">Pending</p>
              <p className="text-3xl font-bold text-yellow-400">
                {complaints.filter(c => c.status === 'pending').length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center">
              <Clock className="text-yellow-400" size={24} />
            </div>
          </div>
        </div>

        <div className="premium-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm mb-1">Resolved</p>
              <p className="text-3xl font-bold text-green-400">
                {complaints.filter(c => c.status === 'resolved').length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
              <CheckCircle className="text-green-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="premium-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
          </div>
        ) : complaints.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-white/40">
            <MessageSquare size={48} className="mb-4 opacity-50" />
            <p>No complaints yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gold/20">
                  <th className="px-6 py-4 text-left text-gold font-semibold text-sm">Name</th>
                  <th className="px-6 py-4 text-left text-gold font-semibold text-sm">Email</th>
                  <th className="px-6 py-4 text-left text-gold font-semibold text-sm">Message</th>
                  <th className="px-6 py-4 text-left text-gold font-semibold text-sm">Status</th>
                  <th className="px-6 py-4 text-left text-gold font-semibold text-sm">Date</th>
                  <th className="px-6 py-4 text-left text-gold font-semibold text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((complaint, index) => (
                  <tr 
                    key={complaint.id}
                    className="border-b border-white/10 last:border-b-0 hover:bg-white/5 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <span className="text-white font-medium">{complaint.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-white/60 text-sm">{complaint.email}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-white/70 text-sm max-w-xs truncate block">
                        {complaint.message}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(complaint.status)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-white/60 text-sm">{formatDate(complaint.created_at)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => setSelectedComplaint(complaint)}
                          className="p-2 text-white/60 hover:text-gold transition-colors"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => {
                            const subject = `Re: Your Complaint - ${complaint.name}`
                            const body = `Hello ${complaint.name},%0D%0A%0D%0AThank you for reaching out to us regarding:%0D%0A%0D%0A"${complaint.message}"%0D%0A%0D%0AWe have reviewed your complaint and would like to inform you that:%0D%0A%0D%0A`
                            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(complaint.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
                            window.open(gmailUrl, '_blank')
                          }}
                          className="p-2 text-white/60 hover:text-blue-400 transition-colors"
                          title="Reply via Gmail"
                        >
                          <Mail size={18} />
                        </motion.button>
                        <select
                          value={complaint.status}
                          onChange={(e) => handleStatusChange(complaint.id, e.target.value)}
                          disabled={updatingId === complaint.id}
                          className="bg-white/5 border border-gold/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold disabled:opacity-50"
                        >
                          <option value="pending">Pending</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Complaint Detail Modal */}
      <AnimatePresence>
        {selectedComplaint && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedComplaint(null)}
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
                  <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center">
                    <MessageSquare className="text-gold" size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Complaint Details</h2>
                    <p className="text-white/60 text-sm">From: {selectedComplaint.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedComplaint(null)}
                  className="p-2 text-white/60 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                <div className="mb-6">
                  <h3 className="text-white/60 text-sm mb-2">Customer Information</h3>
                  <div className="bg-white/5 rounded-lg p-4 space-y-2">
                    <p className="text-white"><span className="text-white/60">Name:</span> {selectedComplaint.name}</p>
                    <p className="text-white"><span className="text-white/60">Email:</span> {selectedComplaint.email}</p>
                    <p className="text-white"><span className="text-white/60">Received:</span> {formatDate(selectedComplaint.created_at)}</p>
                    <p className="text-white"><span className="text-white/60">Status:</span> {getStatusBadge(selectedComplaint.status)}</p>
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-white/60 text-sm mb-2">Complaint Message</h3>
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-white leading-relaxed whitespace-pre-wrap">{selectedComplaint.message}</p>
                  </div>
                </div>

                {selectedComplaint.complaint_type && (
                  <div className="mb-6">
                    <h3 className="text-white/60 text-sm mb-2">Complaint Type</h3>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gold/20 text-gold border border-gold/30">
                      {selectedComplaint.complaint_type}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      const subject = `Re: Your Complaint - ${selectedComplaint.name}`
                      const body = `Hello ${selectedComplaint.name},%0D%0A%0D%0AThank you for reaching out to us regarding:%0D%0A%0D%0A"${selectedComplaint.message}"%0D%0A%0D%0AWe have reviewed your complaint and would like to inform you that:%0D%0A%0D%0A`
                      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(selectedComplaint.email)}&su=${encodeURIComponent(subject)}&body=${body}`
                      window.open(gmailUrl, '_blank')
                    }}
                    className="flex items-center space-x-2 px-6 py-3 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                  >
                    <Mail size={18} />
                    <span>Reply via Gmail</span>
                    <ExternalLink size={14} />
                  </motion.button>

                  {selectedComplaint.status !== 'resolved' && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        handleStatusChange(selectedComplaint.id, 'resolved')
                        setSelectedComplaint(prev => prev ? { ...prev, status: 'resolved' } : null)
                      }}
                      disabled={updatingId === selectedComplaint.id}
                      className="flex items-center space-x-2 px-6 py-3 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors disabled:opacity-50"
                    >
                      {updatingId === selectedComplaint.id ? (
                        <RefreshCw className="animate-spin" size={18} />
                      ) : (
                        <CheckCircle size={18} />
                      )}
                      <span>Mark as Resolved</span>
                    </motion.button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
