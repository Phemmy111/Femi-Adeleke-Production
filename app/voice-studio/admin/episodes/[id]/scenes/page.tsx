'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Plus, Edit, Trash2, Film, ArrowLeft, Video } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function ScenesPage() {
  const params = useParams()
  const [scenes, setScenes] = useState<any[]>([])
  const [episode, setEpisode] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    scene_number: 1,
    title: '',
    description: '',
    video_url: '',
  })

  useEffect(() => {
    loadScenes()
  }, [params.id])

  const loadScenes = async () => {
    try {
      const epRes = await fetch(`/api/voice-studio/episodes/${params.id}`)
      const epData = await epRes.json()
      if (epRes.ok) setEpisode(epData)

      const scRes = await fetch(`/api/voice-studio/episodes/${params.id}/scenes`)
      const scData = await scRes.json()
      if (scRes.ok) setScenes(Array.isArray(scData) ? scData : [])
    } catch (error) {
      console.error('Failed to load scenes:', error)
      setScenes([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingId) {
        const res = await fetch(`/api/voice-studio/scenes/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!res.ok) {
          const errorData = await res.json()
          alert('Failed to update scene: ' + (errorData.error || 'Unknown error'))
          return
        }
      } else {
        const res = await fetch(`/api/voice-studio/episodes/${params.id}/scenes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formData,
            episode_id: params.id,
          }),
        })
        if (!res.ok) {
          const errorData = await res.json()
          alert('Failed to create scene: ' + (errorData.error || 'Unknown error'))
          return
        }
      }
      setShowModal(false)
      setEditingId(null)
      setFormData({ scene_number: formData.scene_number + 1, title: '', description: '', video_url: '' })
      loadScenes()
    } catch (error) {
      console.error('Failed to save scene:', error)
      alert('Failed to save scene. Please try again.')
    }
  }

  const handleEdit = (scene: any) => {
    setEditingId(scene.id)
    setFormData({
      scene_number: scene.scene_number,
      title: scene.title,
      description: scene.description || '',
      video_url: scene.video_url || '',
    })
    setShowModal(true)
  }

  const handleDelete = async (sceneId: string) => {
    try {
      const res = await fetch(`/api/voice-studio/scenes/${sceneId}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const errorData = await res.json()
        alert('Failed to delete scene: ' + (errorData.error || 'Unknown error'))
        return
      }
      setDeleteConfirm(null)
      loadScenes()
    } catch (error) {
      console.error('Failed to delete scene:', error)
      alert('Failed to delete scene. Please try again.')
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
            <Link href={`/voice-studio/admin/productions/${episode?.production_id}/episodes`} className="text-slate-400 hover:text-white mb-2 inline-block">
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              Back to Episodes
            </Link>
            <h1 className="text-3xl font-bold">{episode?.title}</h1>
            <p className="text-slate-400">Scenes</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Scene
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {scenes.map((scene) => (
            <div key={scene.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-16 h-16 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400">
                  <Film className="w-8 h-8" />
                </div>
                <div className="flex flex-col gap-2">
                  <span className="px-3 py-1 bg-slate-500/20 text-slate-400 text-xs rounded-full">
                    Scene {scene.scene_number}
                  </span>
                  {scene.video_url && (
                    <span className="px-3 py-1 bg-amber-500/20 text-amber-400 text-xs rounded-full flex items-center gap-1">
                      <Video className="w-3 h-3" />
                      Video
                    </span>
                  )}
                </div>
              </div>
              <h3 className="text-xl font-semibold mb-2">{scene.title}</h3>
              <p className="text-sm text-slate-400 mb-4">{scene.description}</p>
              <div className="flex gap-2">
                <Link
                  href={`/voice-studio/admin/scenes/${scene.id}/clips`}
                  className="flex-1 text-center px-3 py-2 bg-pink-600 hover:bg-pink-500 rounded-lg text-sm font-medium transition-colors"
                >
                  Video Clips
                </Link>
                <button
                  onClick={() => handleEdit(scene)}
                  className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(scene.id)}
                  className="px-3 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Scene' : 'New Scene'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Scene Number *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.scene_number}
                    onChange={(e) => setFormData({ ...formData, scene_number: parseInt(e.target.value) })}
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
                <div>
                  <label className="block text-sm font-medium mb-2">Video URL (YouTube)</label>
                  <input
                    type="text"
                    value={formData.video_url}
                    onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-xs text-slate-400 mt-1">
                    This video will be used for all dialogue lines in this scene
                  </p>
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setEditingId(null)
                    }}
                    className="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
                  >
                    {editingId ? 'Update Scene' : 'Create Scene'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">Delete Scene</h2>
              <p className="text-slate-400 mb-6">
                Are you sure you want to delete this scene? This will also delete all video clips and dialogue lines within it.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg font-medium transition-colors"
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
