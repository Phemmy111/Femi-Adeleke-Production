'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Plus, X, Upload, Trash2, Edit, ChevronRight, Settings, Play, Save, Film } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface SliderItem {
  id: string
  media_type: 'image' | 'video'
  file_path: string
  file_name: string
  order_index: number
  url?: string
  alt_text?: string
}

interface Slider {
  id: string
  name: string
  target_page: string
  transition_type: string
  slide_duration: number
  is_active: boolean
  media_slider_items: SliderItem[]
}

export default function MediaSlidersManagement() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sliders, setSliders] = useState<Slider[]>([])
  const [editingSlider, setEditingSlider] = useState<Slider | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  // Form state
  const [name, setName] = useState('')
  const [targetPage, setTargetPage] = useState('homepage')
  const [transitionType, setTransitionType] = useState('fade')
  const [slideDuration, setSlideDuration] = useState(5000)
  const [isActive, setIsActive] = useState(true)
  const [altText, setAltText] = useState('')

  useEffect(() => {
    checkAdmin()
    loadSliders()
  }, [userId])

  const checkAdmin = async () => {
    try {
      if (!userId) {
        router.push('/sign-in?redirect_url=/voice-studio/admin/media-sliders')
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

  const loadSliders = async () => {
    try {
      const response = await fetch('/api/admin/media-sliders')
      const data = await response.json()
      if (data.sliders) {
        setSliders(data.sliders)
      }
    } catch (error) {
      console.error('Failed to load sliders:', error)
    }
  }

  const handleCreateNew = () => {
    setIsCreating(true)
    setEditingSlider({} as Slider) // Temporary placeholder for editing
    setName('')
    setTargetPage('homepage')
    setTransitionType('fade')
    setSlideDuration(5000)
    setIsActive(true)
  }

  const handleEdit = (slider: Slider) => {
    setEditingSlider(slider)
    setIsCreating(false)
    setName(slider.name)
    setTargetPage(slider.target_page)
    setTransitionType(slider.transition_type)
    setSlideDuration(slider.slide_duration)
    setIsActive(slider.is_active)
  }

  const handleCancel = () => {
    setIsCreating(false)
    setEditingSlider(null)
    setName('')
    setTargetPage('homepage')
    setTransitionType('fade')
    setSlideDuration(5000)
    setIsActive(true)
    setSelectedFile(null)
    setPreviewUrl(null)
    setAltText('')
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const url = isCreating ? '/api/admin/media-sliders' : `/api/admin/media-sliders/${editingSlider?.id}`
      const method = isCreating ? 'POST' : 'PATCH'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          target_page: targetPage,
          transition_type: transitionType,
          slide_duration: slideDuration,
          is_active: isActive,
        }),
      }).then(res => res.json())

      if (response.slider || response.success) {
        await loadSliders()
        
        if (isCreating && response.slider) {
          // If creating new, switch to edit mode to allow adding media
          setEditingSlider(response.slider)
          setIsCreating(false)
          alert('Slider created! Now you can add media to it.')
        } else {
          handleCancel()
          alert('Slider saved successfully!')
        }
      } else {
        alert(response.error || 'Save failed')
      }
    } catch (error) {
      console.error('Save error:', error)
      alert('Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this slider?')) return

    try {
      const response = await fetch(`/api/admin/media-sliders/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await loadSliders()
        alert('Slider deleted successfully')
      } else {
        alert('Failed to delete slider')
      }
    } catch (error) {
      console.error('Delete error:', error)
      alert('Failed to delete slider')
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleAddMedia = async () => {
    if (!selectedFile || !editingSlider || !editingSlider.id) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('altText', altText)

      const response = await fetch(`/api/admin/media-sliders/${editingSlider.id}/items`, {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (response.ok) {
        setSelectedFile(null)
        setPreviewUrl(null)
        setAltText('')
        await loadSliders()
        // Reload the editing slider
        const updatedSlider = sliders.find(s => s.id === editingSlider.id)
        if (updatedSlider) {
          setEditingSlider(updatedSlider)
        }
        alert('Media added successfully!')
      } else {
        alert(data.error || 'Upload failed')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteItem = async (itemId: string) => {
    if (!editingSlider) return
    if (!confirm('Are you sure you want to delete this media item?')) return

    try {
      const response = await fetch(`/api/admin/media-sliders/${editingSlider.id}/items/${itemId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await loadSliders()
        const updatedSlider = sliders.find(s => s.id === editingSlider.id)
        if (updatedSlider) {
          setEditingSlider(updatedSlider)
        }
        alert('Media deleted successfully')
      } else {
        alert('Failed to delete media')
      }
    } catch (error) {
      console.error('Delete item error:', error)
      alert('Failed to delete media')
    }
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
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-amber-400">Media Sliders</h1>
          <button
            onClick={() => router.push('/voice-studio/admin')}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Manage Sliders */}
        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Settings className="w-5 h-5 text-amber-400" />
              Manage Sliders
            </h2>
            <button
              onClick={handleCreateNew}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Slider
            </button>
          </div>

          <div className="grid gap-4">
            {sliders.map((slider) => (
              <div key={slider.id} className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-amber-400">{slider.name}</h3>
                    <p className="text-sm text-slate-400 mt-1">
                      {slider.target_page.charAt(0).toUpperCase() + slider.target_page.slice(1)} • {slider.transition_type.toUpperCase()} • {(slider.slide_duration / 1000).toFixed(1)}s • {slider.media_slider_items?.length || 0} ITEMS
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-1 rounded ${slider.is_active ? 'bg-green-500/20 text-green-400' : 'bg-slate-500/20 text-slate-400'}`}>
                      {slider.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <button
                      onClick={() => handleEdit(slider)}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(slider.id)}
                      className="text-red-400 hover:text-red-300 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Thumbnails */}
                {slider.media_slider_items && slider.media_slider_items.length > 0 && (
                  <div className="flex gap-2 mt-4 overflow-x-auto">
                    {slider.media_slider_items.map((item) => (
                      <div key={item.id} className="w-16 h-16 bg-[#0a0a1a] rounded flex-shrink-0 overflow-hidden">
                        {item.media_type === 'video' ? (
                          <div className="w-full h-full flex items-center justify-center">
                            <Play className="w-4 h-4 text-white" />
                          </div>
                        ) : item.url ? (
                          <img src={item.url} alt={item.alt_text || ''} className="w-full h-full object-cover" />
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sliders.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                No sliders created yet. Click "New Slider" to create one.
              </div>
            )}
          </div>
        </div>

        {/* Configure Slider */}
        {(isCreating || editingSlider) && (
          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Settings className="w-5 h-5 text-amber-400" />
              {isCreating ? 'Configure New Slider' : 'Configure Slider'}
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Slider Settings */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Slider Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Homepage Hero"
                    className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-2">Target Page</label>
                  <select
                    value={targetPage}
                    onChange={(e) => setTargetPage(e.target.value)}
                    className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                  >
                    <option value="homepage">Homepage</option>
                    <option value="about">About</option>
                    <option value="productions">Productions</option>
                    <option value="voice-studio">Voice Studio</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-2">Transition Animation</label>
                  <select
                    value={transitionType}
                    onChange={(e) => setTransitionType(e.target.value)}
                    className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                  >
                    <option value="fade">Fade</option>
                    <option value="slide">Slide</option>
                    <option value="zoom">Zoom</option>
                    <option value="blur">Blur</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-2">Slide Duration (ms)</label>
                  <input
                    type="number"
                    value={slideDuration}
                    onChange={(e) => setSlideDuration(parseInt(e.target.value))}
                    min="1000"
                    step="500"
                    className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="accent-amber-500"
                  />
                  <label htmlFor="isActive" className="text-sm text-slate-400">Active</label>
                </div>
              </div>

              {/* Media Items */}
              {editingSlider && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">
                      Order: Left to Right
                    </label>
                    <p className="text-xs text-slate-500 mb-2">
                      Maximum file size: up to 50MB (Images & MP4 Videos)
                    </p>
                    <button
                      onClick={() => document.getElementById('fileInput')?.click()}
                      className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-[#2a2a4a] hover:border-amber-400 rounded-lg p-8 transition-colors"
                    >
                      <Plus className="w-5 h-5 text-amber-400" />
                      <span className="text-amber-400">Add Media</span>
                    </button>
                    <input
                      id="fileInput"
                      type="file"
                      accept="image/*,video/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </div>

                  {previewUrl && (
                    <div className="space-y-2">
                      <label className="block text-sm text-slate-400 mb-2">Preview</label>
                      <div className="aspect-video bg-[#0a0a1a] rounded-lg overflow-hidden">
                        {selectedFile?.type.startsWith('video') ? (
                          <video src={previewUrl} controls className="w-full h-full object-cover" />
                        ) : (
                          <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Alt Text</label>
                        <input
                          type="text"
                          value={altText}
                          onChange={(e) => setAltText(e.target.value)}
                          placeholder="Describe the media for accessibility"
                          className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                        />
                      </div>
                      <button
                        onClick={handleAddMedia}
                        disabled={uploading}
                        className="w-full bg-amber-500 hover:bg-amber-600 text-black font-semibold px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {uploading ? 'Uploading...' : 'Add to Slider'}
                      </button>
                    </div>
                  )}

                  {editingSlider.media_slider_items && editingSlider.media_slider_items.length > 0 && (
                    <div className="space-y-2">
                      <label className="block text-sm text-slate-400 mb-2">Current Media ({editingSlider.media_slider_items.length} items)</label>
                      <div className="grid grid-cols-3 gap-2">
                        {editingSlider.media_slider_items.map((item) => (
                          <div key={item.id} className="relative group">
                            <div className="aspect-video bg-[#0a0a1a] rounded overflow-hidden">
                              {item.media_type === 'video' ? (
                                <video src={item.url} className="w-full h-full object-cover" />
                              ) : item.url ? (
                                <img src={item.url} alt={item.alt_text || ''} className="w-full h-full object-cover" />
                              ) : null}
                            </div>
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                            <div className="absolute bottom-1 left-1 bg-black/50 text-xs px-1 rounded">
                              {item.order_index + 1}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4 mt-6">
              <button
                onClick={handleCancel}
                className="px-6 py-2 bg-[#2a2a4a] hover:bg-[#3a3a5a] rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !name}
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Slider'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
