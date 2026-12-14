'use client'

import { useState, useEffect, useRef } from 'react'
import { Upload, Play, Pause, Trash2, Search, Music, Loader2 } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function LoopLibraryPage() {
  const [loops, setLoops] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [playingLoop, setPlayingLoop] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    loadCategories()
    loadLoops()
  }, [selectedCategory, searchQuery])

  const loadCategories = async () => {
    try {
      const response = await fetch('/api/voice-studio/loops/categories')
      const data = await response.json()
      if (response.ok) {
        setCategories(data)
      }
    } catch (error) {
      console.error('Error loading categories:', error)
    }
  }

  const loadLoops = async () => {
    try {
      const params = new URLSearchParams()
      if (selectedCategory) params.append('categoryId', selectedCategory)
      if (searchQuery) params.append('search', searchQuery)

      const response = await fetch(`/api/voice-studio/loops?${params}`)
      const data = await response.json()
      if (response.ok) {
        setLoops(data)
      }
    } catch (error) {
      console.error('Error loading loops:', error)
    }
  }

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsUploading(true)

    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File

    if (!file) {
      alert('Please select a file')
      setIsUploading(false)
      return
    }

    try {
      const response = await fetch('/api/voice-studio/loops', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Failed to upload loop')
      }

      e.currentTarget.reset()
      loadLoops()
    } catch (error) {
      console.error('Error uploading loop:', error)
      alert('Failed to upload loop')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this loop?')) return

    try {
      const response = await fetch(`/api/voice-studio/loops/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete loop')
      }

      loadLoops()
    } catch (error) {
      console.error('Error deleting loop:', error)
      alert('Failed to delete loop')
    }
  }

  const handlePlayPause = (loop: any) => {
    if (playingLoop === loop.id) {
      audioRef.current?.pause()
      setPlayingLoop(null)
    } else {
      if (audioRef.current) {
        audioRef.current.src = loop.file_url
        audioRef.current.play()
        setPlayingLoop(loop.id)
      }
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Loop Library</h1>
        <p className="text-slate-400">
          Manage audio loops for mixing - upload, preview, and organize by category
        </p>
      </div>

      {/* Upload Form */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4">Upload New Loop</h2>
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Audio File</label>
              <input
                type="file"
                name="file"
                accept="audio/*"
                required
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <input
                type="text"
                name="name"
                required
                placeholder="e.g., Upbeat Drum Loop"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                name="categoryId"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-slate-800">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Duration (seconds)</label>
              <input
                type="number"
                name="duration"
                step="0.1"
                required
                placeholder="e.g., 10.5"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">BPM (optional)</label>
              <input
                type="number"
                name="bpm"
                placeholder="e.g., 120"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Key (optional)</label>
              <input
                type="text"
                name="keySignature"
                placeholder="e.g., C major"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              name="description"
              rows={2}
              placeholder="Describe this loop..."
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Tags (comma-separated)</label>
            <input
              type="text"
              name="tags"
              placeholder="e.g., upbeat, drums, electronic"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            disabled={isUploading}
            className="w-full px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload Loop
              </>
            )}
          </button>
        </form>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search loops..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id} className="bg-slate-800">
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Loops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loops.map((loop) => (
          <div
            key={loop.id}
            className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-medium">{loop.name}</h3>
                {loop.category && (
                  <span
                    className="inline-block px-2 py-0.5 text-xs rounded-full mt-1"
                    style={{
                      backgroundColor: `${loop.category.color}20`,
                      color: loop.category.color,
                    }}
                  >
                    {loop.category.name}
                  </span>
                )}
              </div>
              <button
                onClick={() => handleDelete(loop.id)}
                className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4 text-red-400" />
              </button>
            </div>

            {loop.description && (
              <p className="text-sm text-slate-400 line-clamp-2">{loop.description}</p>
            )}

            <div className="flex items-center gap-4 text-sm text-slate-400">
              {loop.duration_seconds && (
                <span>{formatDuration(loop.duration_seconds)}</span>
              )}
              {loop.bpm && <span>{loop.bpm} BPM</span>}
              {loop.key_signature && <span>{loop.key_signature}</span>}
            </div>

            {loop.tags && loop.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {loop.tags.map((tag: string, idx: number) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 text-xs bg-white/10 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <button
              onClick={() => handlePlayPause(loop)}
              className="w-full px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {playingLoop === loop.id ? (
                <>
                  <Pause className="w-4 h-4" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Preview
                </>
              )}
            </button>
          </div>
        ))}
      </div>

      {loops.length === 0 && (
        <div className="text-center py-12">
          <Music className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-400">No loops found. Upload your first loop to get started!</p>
        </div>
      )}

      <audio ref={audioRef} onEnded={() => setPlayingLoop(null)} />
    </div>
  )
}
