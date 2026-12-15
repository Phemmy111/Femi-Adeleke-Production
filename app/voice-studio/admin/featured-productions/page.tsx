'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Plus, X, Save, Settings, Youtube } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface FeaturedProduction {
  id: string
  title: string
  subtitle: string | null
  description: string | null
  youtube_video_id: string | null
  episode_number: number | null
  cta_text: string
  cta_link: string | null
  is_active: boolean
}

export default function FeaturedProductionsManagement() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [productions, setProductions] = useState<FeaturedProduction[]>([])
  const [editingProduction, setEditingProduction] = useState<FeaturedProduction | null>(null)
  const [saving, setSaving] = useState(false)

  // Form state
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [description, setDescription] = useState('')
  const [youtubeVideoId, setYoutubeVideoId] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [episodeNumber, setEpisodeNumber] = useState('')
  const [ctaText, setCtaText] = useState('Watch Now')
  const [ctaLink, setCtaLink] = useState('')
  const [isActive, setIsActive] = useState(true)

  useEffect(() => {
    checkAdmin()
    loadProductions()
  }, [userId])

  const checkAdmin = async () => {
    try {
      if (!userId) {
        router.push('/sign-in?redirect_url=/voice-studio/admin/featured-productions')
        return
      }

      const email = user?.emailAddresses?.[0]?.emailAddress

      // Temporary client-side fallback
      if (email === 'femiadeleke2020@gmail.com') {
        console.log('Client-side admin fallback triggered')
        setIsAdmin(true)
        setLoading(false)
        return
      }

      const response = await fetch('/api/admin/check-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, email }),
      }).then(res => res.json())

      if (response.isAdmin) {
        setIsAdmin(true)
      } else {
        router.push('/voice-studio/admin')
      }
    } catch (error) {
      console.error('Auth check error:', error)
      router.push('/voice-studio/admin')
    } finally {
      setLoading(false)
    }
  }

  const loadProductions = async () => {
    try {
      const response = await fetch('/api/admin/featured-productions')
      const data = await response.json()

      console.log('Loaded productions:', data.productions)

      if (data.productions) {
        setProductions(data.productions)
      }
    } catch (error) {
      console.error('Failed to load productions:', error)
    }
  }

  const handleCreateProduction = async () => {
    try {
      const createResponse = await fetch('/api/admin/featured-productions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title || 'New Production',
          subtitle: subtitle || null,
          description: description || null,
          youtube_video_id: youtubeVideoId || null,
          episode_number: episodeNumber ? parseInt(episodeNumber) : null,
          cta_text: ctaText || 'Watch Now',
          cta_link: ctaLink || null,
          is_active: isActive,
        }),
      }).then(res => res.json())

      if (createResponse.production) {
        await loadProductions()
        setEditingProduction(createResponse.production)
        resetForm()
      } else {
        alert('Failed to create production: ' + (createResponse.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Failed to create production:', error)
      alert('Failed to create production')
    }
  }

  const handleEditProduction = (production: FeaturedProduction) => {
    setEditingProduction(production)
    setTitle(production.title)
    setSubtitle(production.subtitle || '')
    setDescription(production.description || '')
    setYoutubeVideoId(production.youtube_video_id || '')
    setYoutubeUrl(production.youtube_video_id ? `https://www.youtube.com/watch?v=${production.youtube_video_id}` : '')
    setEpisodeNumber(production.episode_number?.toString() || '')
    setCtaText(production.cta_text)
    setCtaLink(production.cta_link || '')
    setIsActive(production.is_active)
  }

  const handleDeleteProduction = async (productionId: string) => {
    if (!confirm('Are you sure you want to delete this featured production?')) return

    try {
      const response = await fetch(`/api/admin/featured-productions/${productionId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await loadProductions()
        if (editingProduction?.id === productionId) {
          setEditingProduction(null)
          resetForm()
        }
        alert('Production deleted successfully')
      } else {
        alert('Failed to delete production')
      }
    } catch (error) {
      console.error('Delete production error:', error)
      alert('Failed to delete production')
    }
  }

  const handleSave = async () => {
    if (!editingProduction) return

    setSaving(true)
    try {
      const payload = {
        title,
        subtitle: subtitle || null,
        description: description || null,
        youtube_video_id: youtubeVideoId || null,
        episode_number: episodeNumber ? parseInt(episodeNumber) : null,
        cta_text: ctaText,
        cta_link: ctaLink || null,
        is_active: isActive,
      }

      console.log('Saving production with payload:', payload)

      const response = await fetch(`/api/admin/featured-productions/${editingProduction.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      console.log('Save response:', data)

      if (response.ok && (data.production || data.success)) {
        await loadProductions()
        if (data.production) {
          setEditingProduction(data.production)
        }
        alert('Production saved successfully!')
      } else {
        console.error('Save failed with error:', data.error)
        alert('Save failed: ' + (data.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Save error:', error)
      alert('Save failed: ' + (error as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const resetForm = () => {
    setTitle('')
    setSubtitle('')
    setDescription('')
    setYoutubeVideoId('')
    setYoutubeUrl('')
    setEpisodeNumber('')
    setCtaText('Watch Now')
    setCtaLink('')
    setIsActive(true)
  }

  const extractYoutubeId = (url: string): string => {
    if (!url) return ''
    const match = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)
    return match ? match[1] : url
  }

  const handleYoutubeUrlChange = (url: string) => {
    setYoutubeUrl(url)
    setYoutubeVideoId(extractYoutubeId(url))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      {/* Header */}
      <div className="bg-[#12122a] border-b border-[#2a2a4a] p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-amber-400">Featured Productions</h1>
          <button
            onClick={() => editingProduction ? setEditingProduction(null) : router.push('/voice-studio/admin')}
            className="text-slate-400 hover:text-white transition-colors"
          >
            {editingProduction ? 'Back' : <X className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        {!editingProduction ? (
          /* List View */
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">All Featured Productions</h2>
              <button
                onClick={handleCreateProduction}
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                New Production
              </button>
            </div>

            {productions.length === 0 ? (
              <div className="bg-[#12122a] border border-[#2a2a4a] rounded-lg p-8 text-center text-slate-400">
                No featured productions created yet. Click "New Production" to create one.
              </div>
            ) : (
              <div className="space-y-3">
                {productions.map((production) => (
                  <div key={production.id} className="bg-[#12122a] border border-[#2a2a4a] rounded-lg p-4 flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-white">{production.title}</h3>
                      <div className="flex gap-4 text-sm text-slate-400 mt-1">
                        <span>{production.subtitle || 'No subtitle'}</span>
                        {production.episode_number && <span>Episode {production.episode_number}</span>}
                        <span className={production.is_active ? 'text-green-400' : 'text-red-400'}>
                          {production.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditProduction(production)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-black rounded-lg transition-colors text-sm font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProduction(production.id)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors text-sm font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Edit View */
          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Settings className="w-5 h-5 text-amber-400" />
              {editingProduction.id ? 'Edit Production' : 'New Production'}
            </h2>

            <div className="space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">Production Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                  placeholder="e.g., ASÁN"
                />
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">Subtitle</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                  placeholder="e.g., THE SHADOW OF THE CROWN"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white min-h-[100px]"
                  placeholder="Short description of the production"
                />
              </div>

              {/* YouTube Video URL */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">YouTube Video URL</label>
                <div className="flex gap-2">
                  <Youtube className="w-5 h-5 text-red-500 mt-3" />
                  <input
                    type="text"
                    value={youtubeUrl}
                    onChange={(e) => handleYoutubeUrlChange(e.target.value)}
                    className="flex-1 bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  The video ID will be automatically extracted from the URL.
                  {youtubeVideoId && <span className="text-amber-400 ml-2">Extracted ID: {youtubeVideoId}</span>}
                </p>
              </div>

              {/* Episode Number */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">Episode Number (Optional)</label>
                <input
                  type="number"
                  value={episodeNumber}
                  onChange={(e) => setEpisodeNumber(e.target.value)}
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                  placeholder="e.g., 2"
                />
              </div>

              {/* CTA Text */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">Button Text</label>
                <input
                  type="text"
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                  placeholder="e.g., Watch Episode 2"
                />
              </div>

              {/* CTA Link */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">Button Link (Optional)</label>
                <input
                  type="text"
                  value={ctaLink}
                  onChange={(e) => setCtaLink(e.target.value)}
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                  placeholder="e.g., /productions/asan"
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-5 h-5 rounded"
                />
                <label htmlFor="isActive" className="text-sm text-slate-400">
                  Active (show on homepage)
                </label>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-4 pt-4 border-t border-[#2a2a4a]">
                <button
                  onClick={() => {
                    setEditingProduction(null)
                    resetForm()
                  }}
                  className="px-6 py-2 bg-[#2a2a4a] hover:bg-[#3a3a5a] rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Production'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
