'use client'

import { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, PlayCircle } from 'lucide-react'
import Link from 'next/link'
import { getProductions, createProduction } from '@/lib/voice-studio'

export const dynamic = 'force-dynamic'

export default function ProductionsPage() {
  const [productions, setProductions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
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
      const data = await getProductions(true)
      setProductions(data || [])
    } catch (error) {
      console.error('Failed to load productions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createProduction({
        title: formData.title,
        description: formData.description,
        artwork_url: formData.artwork_url,
        is_published: false,
      })
      setShowModal(false)
      setFormData({ title: '', description: '', artwork_url: '' })
      loadProductions()
    } catch (error) {
      console.error('Failed to create production:', error)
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
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Production
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {productions.map((production) => (
            <div key={production.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-16 h-16 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                  <PlayCircle className="w-8 h-8" />
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  production.is_published 
                    ? 'bg-emerald-500/20 text-emerald-400' 
                    : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {production.is_published ? 'Published' : 'Draft'}
                </span>
              </div>
              <h3 className="text-xl font-semibold mb-2">{production.title}</h3>
              <p className="text-sm text-slate-400 mb-4">{production.description}</p>
              <div className="flex gap-2">
                <Link
                  href={`/voice-studio/admin/productions/${production.id}/episodes`}
                  className="flex-1 text-center px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors"
                >
                  Episodes
                </Link>
                <button className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm transition-colors">
                  <Edit className="w-4 h-4" />
                </button>
                <button className="px-3 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">New Production</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
                  <label className="block text-sm font-medium mb-2">Artwork URL</label>
                  <input
                    type="url"
                    value={formData.artwork_url}
                    onChange={(e) => setFormData({ ...formData, artwork_url: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
                  >
                    Create Production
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
