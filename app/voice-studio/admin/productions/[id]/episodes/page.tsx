'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Plus, Edit, Trash2, PlayCircle, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function EpisodesPage() {
  const params = useParams()
  const router = useRouter()
  const [episodes, setEpisodes] = useState<any[]>([])
  const [production, setProduction] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    episode_number: 1,
    title: '',
    description: '',
  })

  useEffect(() => {
    loadEpisodes()
  }, [params.id])

  const loadEpisodes = async () => {
    try {
      const prodRes = await fetch(`/api/voice-studio/productions/${params.id}`)
      const prodData = await prodRes.json()
      if (prodRes.ok) {
        setProduction(prodData)
      } else {
        console.error('Failed to load production:', prodData)
      }

      const epRes = await fetch(`/api/voice-studio/productions/${params.id}/episodes`)
      const epData = await epRes.json()
      if (epRes.ok) {
        setEpisodes(Array.isArray(epData) ? epData : [])
      } else {
        console.error('Failed to load episodes:', epData)
        setEpisodes([])
      }
    } catch (error) {
      console.error('Failed to load episodes:', error)
      setEpisodes([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch(`/api/voice-studio/productions/${params.id}/episodes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          production_id: params.id,
        }),
      })
      if (!res.ok) {
        const errorData = await res.json()
        console.error('Failed to create episode:', errorData)
        alert('Failed to create episode: ' + (errorData.error || 'Unknown error'))
        return
      }
      setShowModal(false)
      setFormData({ episode_number: formData.episode_number + 1, title: '', description: '' })
      loadEpisodes()
    } catch (error) {
      console.error('Failed to create episode:', error)
      alert('Failed to create episode. Please try again.')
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
            <Link href="/voice-studio/admin/productions" className="text-slate-400 hover:text-white mb-2 inline-block">
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              Back to Productions
            </Link>
            <h1 className="text-3xl font-bold">{production?.title}</h1>
            <p className="text-slate-400">Episodes</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Episode
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.isArray(episodes) && episodes.map((episode) => (
            <div key={episode.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-16 h-16 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400">
                  <PlayCircle className="w-8 h-8" />
                </div>
                <span className="px-3 py-1 bg-slate-500/20 text-slate-400 text-xs rounded-full">
                  Episode {episode.episode_number}
                </span>
              </div>
              <h3 className="text-xl font-semibold mb-2">{episode.title}</h3>
              <p className="text-sm text-slate-400 mb-4">{episode.description}</p>
              <div className="flex gap-2">
                <Link
                  href={`/voice-studio/admin/episodes/${episode.id}/scenes`}
                  className="flex-1 text-center px-3 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-sm font-medium transition-colors"
                >
                  Scenes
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
              <h2 className="text-xl font-bold mb-4">New Episode</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Episode Number *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.episode_number}
                    onChange={(e) => setFormData({ ...formData, episode_number: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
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
                    Create Episode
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
