'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Plus, X, Upload, Trash2, Play, Save, Settings } from 'lucide-react'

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
  const [slider, setSlider] = useState<Slider | null>(null)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  // Form state
  const [targetPage, setTargetPage] = useState('homepage')
  const [transitionType, setTransitionType] = useState('fade')
  const [slideDuration, setSlideDuration] = useState(5000)
  const [altText, setAltText] = useState('')

  useEffect(() => {
    checkAdmin()
    loadOrCreateSlider()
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

  const loadOrCreateSlider = async () => {
    try {
      // Try to load existing homepage slider
      const response = await fetch('/api/admin/media-sliders')
      const data = await response.json()
      
      console.log('Loaded sliders:', data.sliders)
      
      if (data.sliders && data.sliders.length > 0) {
        // Find homepage slider
        const homepageSlider = data.sliders.find((s: Slider) => s.target_page === 'homepage')
        if (homepageSlider) {
          console.log('Found homepage slider:', homepageSlider)
          setSlider(homepageSlider)
          setTargetPage(homepageSlider.target_page)
          setTransitionType(homepageSlider.transition_type)
          setSlideDuration(homepageSlider.slide_duration)
          return
        }
      }

      // Create new homepage slider if none exists
      const createResponse = await fetch('/api/admin/media-sliders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Homepage Hero',
          target_page: 'homepage',
          transition_type: 'fade',
          slide_duration: 5000,
          is_active: true,
        }),
      }).then(res => res.json())

      if (createResponse.slider) {
        console.log('Created new slider:', createResponse.slider)
        setSlider(createResponse.slider)
      }
    } catch (error) {
      console.error('Failed to load/create slider:', error)
    }
  }

  const handleSave = async () => {
    if (!slider) return

    setSaving(true)
    try {
      const response = await fetch(`/api/admin/media-sliders/${slider.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_page: targetPage,
          transition_type: transitionType,
          slide_duration: slideDuration,
        }),
      }).then(res => res.json())

      if (response.slider || response.success) {
        await loadOrCreateSlider()
        alert('Slider saved successfully!')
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      setSelectedFiles(files)
      setPreviewUrls(files.map(file => URL.createObjectURL(file)))
    }
  }

  const handleAddMedia = async () => {
    if (selectedFiles.length === 0 || !slider || !slider.id) return

    setUploading(true)
    try {
      let successCount = 0
      let errorCount = 0

      for (const file of selectedFiles) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('altText', altText)

        const response = await fetch(`/api/admin/media-sliders/${slider.id}/items`, {
          method: 'POST',
          body: formData,
        })

        if (response.ok) {
          successCount++
        } else {
          errorCount++
        }
      }

      setSelectedFiles([])
      setPreviewUrls([])
      setAltText('')
      
      // Clear the file input value
      const fileInput = document.getElementById('fileInput') as HTMLInputElement
      if (fileInput) {
        fileInput.value = ''
      }
      
      // Reload the slider to get all items
      await loadOrCreateSlider()
      
      if (errorCount === 0) {
        alert(`Successfully added ${successCount} media item(s)!`)
      } else {
        alert(`Added ${successCount} media item(s), ${errorCount} failed.`)
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteItem = async (itemId: string) => {
    if (!slider) return
    if (!confirm('Are you sure you want to delete this media item?')) return

    try {
      const response = await fetch(`/api/admin/media-sliders/${slider.id}/items/${itemId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await loadOrCreateSlider()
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
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-amber-400">Media Sliders</h1>
          <button
            onClick={() => router.push('/voice-studio/admin')}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        {/* Configure Slider */}
        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-400" />
            Configure Slider
          </h2>

          <div className="space-y-6">
            {/* Slider Settings */}
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Target Page</label>
                <select
                  value={targetPage}
                  onChange={(e) => setTargetPage(e.target.value)}
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                >
                  <option value="homepage">Homepage Hero</option>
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
            </div>

            {/* Media Items */}
            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Order: Left to Right
              </label>
              <p className="text-xs text-slate-500 mb-4">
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
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {previewUrls.length > 0 && (
              <div className="space-y-2">
                <label className="block text-sm text-slate-400 mb-2">Preview ({previewUrls.length} file(s) selected)</label>
                <div className="grid grid-cols-4 gap-2">
                  {previewUrls.map((url, index) => (
                    <div key={index} className="w-20 h-20 bg-[#0a0a1a] rounded-lg overflow-hidden">
                      {selectedFiles[index]?.type.startsWith('video') ? (
                        <video src={url} controls className="w-full h-full object-cover" />
                      ) : (
                        <img src={url} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                      )}
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">
                    Alt Text (Optional - describes media for screen readers)
                  </label>
                  <input
                    type="text"
                    value={altText}
                    onChange={(e) => setAltText(e.target.value)}
                    placeholder="e.g., Traditional Yoruba throne scene"
                    className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedFiles([])
                      setPreviewUrls([])
                      setAltText('')
                      const fileInput = document.getElementById('fileInput') as HTMLInputElement
                      if (fileInput) {
                        fileInput.value = ''
                      }
                    }}
                    className="flex-1 bg-[#2a2a4a] hover:bg-[#3a3a5a] rounded-lg transition-colors"
                  >
                    Clear
                  </button>
                  <button
                    onClick={handleAddMedia}
                    disabled={uploading}
                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {uploading ? 'Uploading...' : `Add ${previewUrls.length} Media`}
                  </button>
                </div>
              </div>
            )}

            {slider && slider.media_slider_items && slider.media_slider_items.length > 0 && (
              <div className="space-y-2">
                <label className="block text-sm text-slate-400 mb-2">Current Media ({slider.media_slider_items.length} items)</label>
                <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
                  {slider.media_slider_items.map((item) => (
                    <div key={item.id} className="relative group">
                      <div className="w-20 h-20 bg-[#0a0a1a] rounded overflow-hidden">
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
                      <div className="absolute bottom-1 left-1 bg-black/50 text-xs px-1 py-0.5 rounded">
                        {item.order_index + 1}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-4 pt-4 border-t border-[#2a2a4a]">
              <button
                onClick={() => {
                  setSelectedFiles([])
                  setPreviewUrls([])
                  setAltText('')
                  // Clear the file input value
                  const fileInput = document.getElementById('fileInput') as HTMLInputElement
                  if (fileInput) {
                    fileInput.value = ''
                  }
                  router.push('/voice-studio/admin')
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
                {saving ? 'Saving...' : 'Save Slider'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
