'use client'

import { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, Video, ArrowLeft, Calendar, Clock, ExternalLink } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function RehearsalsPage() {
  const [rehearsals, setRehearsals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    scheduled_at: '',
    jitsi_room_url: '',
  })

  const generateJitsiUrl = (title: string) => {
    // Generate a room name from the title (lowercase, replace spaces with hyphens)
    const roomName = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .substring(0, 50) // Limit to 50 characters
    const randomSuffix = Math.random().toString(36).substring(2, 8)
    return `https://meet.jit.si/${roomName}-${randomSuffix}`
  }

  useEffect(() => {
    loadRehearsals()
  }, [])

  const loadRehearsals = async () => {
    try {
      const res = await fetch('/api/voice-studio/rehearsals')
      const data = await res.json()
      if (res.ok) setRehearsals(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Failed to load rehearsals:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingId) {
        const res = await fetch(`/api/voice-studio/rehearsals/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!res.ok) {
          const errorData = await res.json()
          alert('Failed to update rehearsal: ' + (errorData.error || 'Unknown error'))
          return
        }
      } else {
        const res = await fetch('/api/voice-studio/rehearsals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!res.ok) {
          const errorData = await res.json()
          alert('Failed to create rehearsal: ' + (errorData.error || 'Unknown error'))
          return
        }
      }

      setShowModal(false)
      setEditingId(null)
      setFormData({
        title: '',
        description: '',
        scheduled_at: '',
        jitsi_room_url: '',
      })
      loadRehearsals()
    } catch (error) {
      console.error('Failed to save rehearsal:', error)
      alert('Failed to save rehearsal. Please try again.')
    }
  }

  const handleTitleChange = (value: string) => {
    setFormData({ ...formData, title: value })
    // Auto-generate Jitsi URL only when creating new rehearsal (not editing)
    if (!editingId && value) {
      setFormData({ ...formData, title: value, jitsi_room_url: generateJitsiUrl(value) })
    }
  }

  const handleEdit = (rehearsal: any) => {
    setEditingId(rehearsal.id)
    setFormData({
      title: rehearsal.title,
      description: rehearsal.description || '',
      scheduled_at: rehearsal.scheduled_at ? new Date(rehearsal.scheduled_at).toISOString().slice(0, 16) : '',
      jitsi_room_url: rehearsal.jitsi_room_url,
    })
    setShowModal(true)
  }

  const handleDelete = async (rehearsalId: string) => {
    try {
      const res = await fetch(`/api/voice-studio/rehearsals/${rehearsalId}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const errorData = await res.json()
        alert('Failed to delete rehearsal: ' + (errorData.error || 'Unknown error'))
        return
      }
      setDeleteConfirm(null)
      loadRehearsals()
    } catch (error) {
      console.error('Failed to delete rehearsal:', error)
      alert('Failed to delete rehearsal. Please try again.')
    }
  }

  const handleJoin = (jitsiUrl: string) => {
    window.open(jitsiUrl, '_blank')
  }

  const handleStart = async (rehearsalId: string) => {
    try {
      const res = await fetch(`/api/voice-studio/rehearsals/${rehearsalId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'in_progress' }),
      })
      if (res.ok) loadRehearsals()
    } catch (error) {
      console.error('Failed to start rehearsal:', error)
    }
  }

  const handleComplete = async (rehearsalId: string) => {
    try {
      const res = await fetch(`/api/voice-studio/rehearsals/${rehearsalId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' }),
      })
      if (res.ok) loadRehearsals()
    } catch (error) {
      console.error('Failed to complete rehearsal:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-500/20 text-blue-400'
      case 'in_progress':
        return 'bg-green-500/20 text-green-400'
      case 'completed':
        return 'bg-slate-500/20 text-slate-400'
      case 'cancelled':
        return 'bg-red-500/20 text-red-400'
      default:
        return 'bg-slate-500/20 text-slate-400'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/voice-studio/admin" className="text-slate-400 hover:text-white mb-2 inline-block">
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              Back to Admin
            </Link>
            <h1 className="text-3xl font-bold">Live Rehearsals</h1>
            <p className="text-slate-400">Manage rehearsal events with Jitsi</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Rehearsal
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rehearsals.map((rehearsal) => (
            <div key={rehearsal.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-16 h-16 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400">
                  <Video className="w-8 h-8" />
                </div>
                <span className={`px-3 py-1 text-xs rounded-full ${getStatusColor(rehearsal.status)}`}>
                  {rehearsal.status}
                </span>
              </div>
              <h3 className="text-xl font-semibold mb-2">{rehearsal.title}</h3>
              <p className="text-sm text-slate-400 mb-4">{rehearsal.description}</p>
              <div className="flex items-center gap-2 text-sm text-slate-400 mb-4">
                <Calendar className="w-4 h-4" />
                <span>{new Date(rehearsal.scheduled_at).toLocaleDateString()}</span>
                <Clock className="w-4 h-4 ml-2" />
                <span>{new Date(rehearsal.scheduled_at).toLocaleTimeString()}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleJoin(rehearsal.jitsi_room_url)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  Join
                </button>
                {rehearsal.status === 'scheduled' && (
                  <button
                    onClick={() => handleStart(rehearsal.id)}
                    className="px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm transition-colors"
                  >
                    Start
                  </button>
                )}
                {rehearsal.status === 'in_progress' && (
                  <button
                    onClick={() => handleComplete(rehearsal.id)}
                    className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm transition-colors"
                  >
                    End
                  </button>
                )}
                <button
                  onClick={() => handleEdit(rehearsal)}
                  className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(rehearsal.id)}
                  className="px-3 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {rehearsals.length === 0 && (
          <div className="text-center py-12">
            <Video className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No rehearsals scheduled yet</p>
          </div>
        )}

        {/* Add/Edit Rehearsal Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Rehearsal' : 'New Rehearsal'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    rows={3}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Scheduled Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.scheduled_at}
                    onChange={(e) => setFormData({ ...formData, scheduled_at: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Jitsi Room URL *</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={formData.jitsi_room_url}
                      onChange={(e) => setFormData({ ...formData, jitsi_room_url: e.target.value })}
                      placeholder="https://meet.jit.si/your-room-name"
                      className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    {!editingId && (
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, jitsi_room_url: generateJitsiUrl(formData.title) })}
                        className="px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl text-sm transition-colors"
                        title="Regenerate URL"
                      >
                        🔄
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Auto-generated from title. Click 🔄 to regenerate. This will open in a new tab for longer calls.
                  </p>
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setEditingId(null)
                      setFormData({
                        title: '',
                        description: '',
                        scheduled_at: '',
                        jitsi_room_url: '',
                      })
                    }}
                    className="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
                  >
                    {editingId ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">Delete Rehearsal</h2>
              <p className="text-slate-400 mb-6">
                Are you sure you want to delete this rehearsal? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg font-medium transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
