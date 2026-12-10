'use client'

import { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, PlayCircle, X } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function ProductionsPage() {
  const [productions, setProductions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    artwork_url: '',
  })

  useEffect(() => {
    loadProductions()
  }, [])

  const loadProductions = async () => {
    try {
      const response = await fetch('/api/voice-studio/productions')
      const data = await response.json()
      setProductions(data || [])
    } catch (error) {
      console.error('Failed to load productions:', error)
      setError('Failed to load productions')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      if (editingId) {
        // Edit existing production
        const response = await fetch(`/api/voice-studio/productions/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!response.ok) throw new Error('Failed to update production')
      } else {
        // Create new production
        const response = await fetch('/api/voice-studio/productions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            artwork_url: formData.artwork_url,
            is_published: false,
          }),
        })
        if (!response.ok) throw new Error('Failed to create production')
      }
      setShowModal(false)
      setEditingId(null)
      setFormData({ title: '', description: '', artwork_url: '' })
      loadProductions()
    } catch (error) {
      console.error('Failed to save production:', error)
      setError(editingId ? 'Failed to update production' : 'Failed to create production')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (production: any) => {
    setEditingId(production.id)
    setFormData({
      title: production.title,
      description: production.description || '',
      artwork_url: production.artwork_url || '',
    })
    setShowModal(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this production?')) return

    try {
      const response = await fetch(`/api/voice-studio/productions/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete production')
      loadProductions()
    } catch (error) {
      console.error('Failed to delete production:', error)
      setError('Failed to delete production')
    }
  }

  const handleTogglePublish = async (id: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/voice-studio/productions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_published: !currentStatus }),
      })
      if (!response.ok) throw new Error('Failed to update production')
      loadProductions()
    } catch (error) {
      console.error('Failed to toggle publish status:', error)
      setError('Failed to update production')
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
              ← Back to Admin
            </Link>
            <h1 className="text-3xl font-bold">Productions</h1>
          </div>
          <button
            onClick={() => {
              setEditingId(null)
              setFormData({ title: '', description: '', artwork_url: '' })
              setShowModal(true)
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Production
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400">
            {error}
            <button onClick={() => setError('')} className="ml-2 float-right">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {productions.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center">
            <PlayCircle className="w-16 h-16 text-slate-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Productions Yet</h3>
            <p className="text-slate-400 mb-4">Create your first production to get started</p>
            <button
              onClick={() => {
                setEditingId(null)
                setFormData({ title: '', description: '', artwork_url: '' })
                setShowModal(true)
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Production
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {productions.map((production) => (
              <div key={production.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-16 h-16 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                    <PlayCircle className="w-8 h-8" />
                  </div>
                  <button
                    onClick={() => handleTogglePublish(production.id, production.is_published)}
                    className={`px-2 py-1 text-xs rounded-full transition-colors ${
                      production.is_published 
                        ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' 
                        : 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'
                    }`}
                  >
                    {production.is_published ? 'Published' : 'Draft'}
                  </button>
                </div>
                <h3 className="text-xl font-semibold mb-2">{production.title}</h3>
                <p className="text-sm text-slate-400 mb-4 line-clamp-2">{production.description || 'No description'}</p>
                <div className="flex gap-2">
                  <Link
                    href={`/voice-studio/admin/productions/${production.id}/episodes`}
                    className="flex-1 text-center px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors"
                  >
                    Episodes
                  </Link>
                  <button
                    onClick={() => handleEdit(production)}
                    className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(production.id)}
                    className="px-3 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">{editingId ? 'Edit Production' : 'New Production'}</h2>
                <button
                  onClick={() => {
                    setShowModal(false)
                    setEditingId(null)
                    setFormData({ title: '', description: '', artwork_url: '' })
                  }}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
                    {error}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-2">Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g., ASÁN"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    rows={3}
                    placeholder="Brief description of the production"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Artwork URL</label>
                  <input
                    type="url"
                    value={formData.artwork_url}
                    onChange={(e) => setFormData({ ...formData, artwork_url: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="https://example.com/artwork.jpg"
                  />
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setEditingId(null)
                      setFormData({ title: '', description: '', artwork_url: '' })
                    }}
                    className="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg font-medium transition-colors"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors disabled:opacity-50"
                    disabled={submitting}
                  >
                    {submitting ? 'Saving...' : editingId ? 'Update Production' : 'Create Production'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
