import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { RefreshCw, Mail, CheckCircle, Clock, AlertCircle, Eye, Trash2, MessageSquare } from 'lucide-react'
import { getComplaints, updateComplaintStatus, subscribeToComplaints, unsubscribeFromComplaints } from '../../lib/complaintService'

export default function AdminContact() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [selectedContact, setSelectedContact] = useState(null)

  useEffect(() => {
    fetchContacts()

    // Subscribe to real-time updates
    const subscription = subscribeToComplaints((payload) => {
      if (payload.eventType === 'INSERT') {
        setContacts(prev => [payload.new, ...prev])
      } else if (payload.eventType === 'UPDATE') {
        setContacts(prev => 
          prev.map(c => c.id === payload.new.id ? payload.new : c)
        )
      }
    })

    return () => {
      unsubscribeFromComplaints(subscription)
    }
  }, [])

  const fetchContacts = async () => {
    setLoading(true)
    const result = await getComplaints()
    
    if (result.success) {
      // Filter to show only contact messages (no type field means it's from contact form)
      const contactMessages = result.data?.filter(c => !c.complaint_type || c.complaint_type === 'general') || []
      setContacts(contactMessages)
      setError('')
    } else {
      setError(result.error || 'Failed to fetch contact messages')
    }
    
    setLoading(false)
  }

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id)
    const result = await updateComplaintStatus(id, newStatus)
    
    if (result.success) {
      setContacts(prev => 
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
          Replied
        </span>
      )
    }
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
        <Clock size={12} className="mr-1" />
        New
      </span>
    )
  }

  const unreadCount = contacts.filter(c => c.status !== 'resolved').length

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">Contact Messages</h1>
          <p className="text-white/60">Messages from Contact Us page</p>
        </div>
        <div className="flex items-center space-x-4">
          {unreadCount > 0 && (
            <span className="px-4 py-2 bg-gold/20 text-gold rounded-full text-sm">
              {unreadCount} New Messages
            </span>
          )}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchContacts}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </motion.button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white/5 border border-gold/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Total Messages</p>
              <p className="text-3xl font-bold text-white">{contacts.length}</p>
            </div>
            <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center">
              <Mail className="text-gold" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 border border-yellow-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">New Messages</p>
              <p className="text-3xl font-bold text-yellow-400">{unreadCount}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center">
              <Clock className="text-yellow-400" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 border border-green-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Replied</p>
              <p className="text-3xl font-bold text-green-400">{contacts.filter(c => c.status === 'resolved').length}</p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
              <CheckCircle className="text-green-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center space-x-3"
        >
          <AlertCircle className="text-red-400" size={20} />
          <p className="text-red-400">{error}</p>
        </motion.div>
      )}

      {/* Contact Messages Table */}
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 px-6 text-white/60 font-medium">Sender</th>
                <th className="text-left py-4 px-6 text-white/60 font-medium">Message</th>
                <th className="text-left py-4 px-6 text-white/60 font-medium">Date</th>
                <th className="text-left py-4 px-6 text-white/60 font-medium">Status</th>
                <th className="text-left py-4 px-6 text-white/60 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center">
                    <RefreshCw className="animate-spin mx-auto text-gold" size={32} />
                    <p className="text-white/60 mt-4">Loading messages...</p>
                  </td>
                </tr>
              ) : contacts.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center">
                    <MessageSquare className="mx-auto text-white/30" size={48} />
                    <p className="text-white/60 mt-4">No contact messages yet</p>
                  </td>
                </tr>
              ) : (
                contacts.map((contact) => (
                  <motion.tr
                    key={contact.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gold/20 rounded-full flex items-center justify-center">
                          <span className="text-gold font-semibold">{contact.name?.charAt(0) || '?'}</span>
                        </div>
                        <div>
                          <p className="text-white font-medium">{contact.name || 'Anonymous'}</p>
                          <p className="text-white/60 text-sm">{contact.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-white/80 line-clamp-2">{contact.complaint || contact.message}</p>
                    </td>
                    <td className="py-4 px-6 text-white/60 text-sm">
                      {formatDate(contact.created_at)}
                    </td>
                    <td className="py-4 px-6">
                      {getStatusBadge(contact.status)}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => setSelectedContact(contact)}
                          className="p-2 text-white/60 hover:text-gold transition-colors"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </motion.button>
                        {contact.status !== 'resolved' && (
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleStatusChange(contact.id, 'resolved')}
                            disabled={updatingId === contact.id}
                            className="p-2 text-white/60 hover:text-green-400 transition-colors"
                            title="Mark as Replied"
                          >
                            {updatingId === contact.id ? (
                              <RefreshCw className="animate-spin" size={18} />
                            ) : (
                              <CheckCircle size={18} />
                            )}
                          </motion.button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contact Detail Modal */}
      {selectedContact && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedContact(null)}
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
                  <Mail className="text-gold" size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Contact Message</h2>
                  <p className="text-white/60 text-sm">From: {selectedContact.email}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedContact(null)}
                className="p-2 text-white/60 hover:text-white transition-colors"
              >
                <span className="text-2xl">&times;</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              <div className="mb-6">
                <h3 className="text-white/60 text-sm mb-2">Sender Information</h3>
                <div className="bg-white/5 rounded-lg p-4 space-y-2">
                  <p className="text-white"><span className="text-white/60">Name:</span> {selectedContact.name || 'Anonymous'}</p>
                  <p className="text-white"><span className="text-white/60">Email:</span> {selectedContact.email}</p>
                  <p className="text-white"><span className="text-white/60">Received:</span> {formatDate(selectedContact.created_at)}</p>
                  <p className="text-white"><span className="text-white/60">Status:</span> {getStatusBadge(selectedContact.status)}</p>
                </div>
              </div>

              <div>
                <h3 className="text-white/60 text-sm mb-2">Message</h3>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white leading-relaxed whitespace-pre-wrap">
                    {selectedContact.complaint || selectedContact.message}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <a
                  href={`mailto:${selectedContact.email}?subject=Re: Your message to VASHTRAM&body=Hello ${selectedContact.name || 'there'},%0D%0A%0D%0AThank you for contacting us.%0D%0A%0D%0A`}
                  className="px-4 py-2 bg-gold/20 text-gold rounded-lg hover:bg-gold hover:text-black transition-colors flex items-center space-x-2"
                >
                  <Mail size={18} />
                  <span>Reply via Email</span>
                </a>
                {selectedContact.status !== 'resolved' && (
                  <button
                    onClick={() => {
                      handleStatusChange(selectedContact.id, 'resolved')
                      setSelectedContact(null)
                    }}
                    disabled={updatingId === selectedContact.id}
                    className="px-4 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors flex items-center space-x-2 disabled:opacity-50"
                  >
                    {updatingId === selectedContact.id ? (
                      <RefreshCw className="animate-spin" size={18} />
                    ) : (
                      <CheckCircle size={18} />
                    )}
                    <span>Mark as Replied</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
