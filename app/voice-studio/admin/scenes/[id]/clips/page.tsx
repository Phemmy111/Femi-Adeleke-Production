'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Plus, Upload, Edit, Trash2, Video, ArrowLeft, X } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

// Extract YouTube video ID from various URL formats
function getYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([^&\n?#]+)/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

// Generate YouTube embed URL with parameters to hide controls
function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${videoId}?` +
    `rel=0&` + // Don't show related videos
    `modestbranding=1&` + // Minimal YouTube branding
    `controls=0&` + // Hide video controls
    `disablekb=1&` + // Disable keyboard controls
    `fs=0&` + // Disable fullscreen
    `iv_load_policy=3&` + // Hide annotations
    `showinfo=0&` + // Hide video info
    `playsinline=1` // Play inline on mobile
}

export default function VideoClipsPage() {
  const params = useParams()
  const [clips, setClips] = useState<any[]>([])
  const [scene, setScene] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showPreview, setShowPreview] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    clip_number: 1,
    title: '',
    description: '',
    video_url: '',
    duration_seconds: 0,
  })

  useEffect(() => {
    loadClips()
  }, [params.id])

  const loadClips = async () => {
    try {
      const scData = await fetch(`/api/voice-studio/scenes/${params.id}`).then(r => r.json())
      setScene(scData)

      const clData = await fetch(`/api/voice-studio/scenes/${params.id}/clips`).then(r => r.json())
      setClips(Array.isArray(clData) ? clData : [])
    } catch (error) {
      console.error('Failed to load clips:', error)
      setClips([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)
    try {
      const youtubeId = getYouTubeId(formData.video_url)
      if (!youtubeId) {
        alert('Please enter a valid YouTube URL')
        setUploading(false)
        return
      }

      if (editingId) {
        const res = await fetch(`/api/voice-studio/clips/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!res.ok) {
          const errorData = await res.json()
          alert('Failed to update clip: ' + (errorData.error || 'Unknown error'))
          return
        }
      } else {
        const res = await fetch(`/api/voice-studio/scenes/${params.id}/clips`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formData,
            scene_id: params.id,
            video_url: formData.video_url,
          }),
        })

        if (!res.ok) {
          const errorData = await res.json()
          alert('Failed to create clip: ' + (errorData.error || 'Unknown error'))
          return
        }
      }

      setShowModal(false)
      setEditingId(null)
      setFormData({ clip_number: formData.clip_number + 1, title: '', description: '', video_url: '', duration_seconds: 0 })
      loadClips()
    } catch (error) {
      console.error('Failed to save clip:', error)
      alert('Failed to save clip. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const handleEdit = (clip: any) => {
    setEditingId(clip.id)
    setFormData({
      clip_number: clip.clip_number,
      title: clip.title,
      description: clip.description || '',
      video_url: clip.video_url,
      duration_seconds: clip.duration_seconds,
    })
    setShowModal(true)
  }

  const handleDelete = async (clipId: string) => {
    try {
      const res = await fetch(`/api/voice-studio/clips/${clipId}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const errorData = await res.json()
        alert('Failed to delete clip: ' + (errorData.error || 'Unknown error'))
        return
      }
      setDeleteConfirm(null)
      loadClips()
    } catch (error) {
      console.error('Failed to delete clip:', error)
      alert('Failed to delete clip. Please try again.')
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
            <Link href={`/voice-studio/admin/episodes/${scene?.episode_id}/scenes`} className="text-slate-400 hover:text-white mb-2 inline-block">
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              Back to Scenes
            </Link>
            <h1 className="text-3xl font-bold">{scene?.title}</h1>
            <p className="text-slate-400">Video Clips</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
          >
            <Upload className="w-4 h-4" />
            Add Clip
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {clips.map((clip) => {
            const youtubeId = getYouTubeId(clip.video_url)
            return (
              <div key={clip.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-16 h-16 bg-pink-500/20 rounded-lg flex items-center justify-center text-pink-400">
                    <Video className="w-8 h-8" />
                  </div>
                  <span className="px-3 py-1 bg-slate-500/20 text-slate-400 text-xs rounded-full">
                    Clip {clip.clip_number}
                  </span>
                </div>
                <h3 className="text-xl font-semibold mb-2">{clip.title}</h3>
                <p className="text-sm text-slate-400 mb-2">{clip.description}</p>
                <p className="text-sm text-slate-500 mb-4">Duration: {clip.duration_seconds}s</p>

                {youtubeId && (
                  <div className="relative aspect-video bg-black rounded-lg mb-4 overflow-hidden">
                    <iframe
                      src={getYouTubeEmbedUrl(youtubeId)}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                    {/* Transparent overlay to prevent clicking through to YouTube */}
                    <div className="absolute inset-0 bg-transparent pointer-events-none" />
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => setShowPreview(clip.id)}
                    className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors"
                  >
                    Preview
                  </button>
                  <button
                    onClick={() => handleEdit(clip)}
                    className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(clip.id)}
                    className="px-3 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Video Clip' : 'Add Video Clip'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Clip Number *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.clip_number}
                    onChange={(e) => setFormData({ ...formData, clip_number: parseInt(e.target.value) })}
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
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">YouTube URL *</label>
                  <input
                    type="url"
                    required
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={formData.video_url}
                    onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-xs text-slate-500 mt-1">Paste the YouTube link from your manually uploaded video</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Duration (seconds) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.1"
                    value={formData.duration_seconds}
                    onChange={(e) => setFormData({ ...formData, duration_seconds: parseFloat(e.target.value) })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setEditingId(null)
                    }}
                    disabled={uploading}
                    className="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
                  >
                    {uploading ? 'Saving...' : (editingId ? 'Update Clip' : 'Add Clip')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">Delete Video Clip</h2>
              <p className="text-slate-400 mb-6">
                Are you sure you want to delete this video clip? This will also delete all dialogue lines associated with it.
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
