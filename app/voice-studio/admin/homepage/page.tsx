'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Upload, Image as ImageIcon, Video, Save, Eye, Trash2, X, Film, Settings, ChevronRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface MediaItem {
  id: string
  file_name: string
  media_type: 'image' | 'video'
  file_path: string
  url?: string
  alt_text?: string
  created_at: string
}

interface SectionConfig {
  section_key: string
  section_name: string
  media_type: 'image' | 'video'
  display_settings: any
  is_published: boolean
  homepage_media_library?: MediaItem
}

export default function HomepageMediaManagement() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [mediaLibrary, setMediaLibrary] = useState<MediaItem[]>([])
  const [sections, setSections] = useState<SectionConfig[]>([])
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [altText, setAltText] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    checkAdmin()
    loadMediaLibrary()
    loadSections()
  }, [userId])

  const checkAdmin = async () => {
    try {
      if (!userId) {
        router.push('/sign-in?redirect_url=/voice-studio/admin/homepage')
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

  const loadMediaLibrary = async () => {
    try {
      const response = await fetch('/api/admin/homepage/media-library')
      const data = await response.json()
      if (data.media) {
        setMediaLibrary(data.media)
      }
    } catch (error) {
      console.error('Failed to load media library:', error)
    }
  }

  const loadSections = async () => {
    try {
      const response = await fetch('/api/admin/homepage/sections')
      const data = await response.json()
      if (data.sections) {
        setSections(data.sections)
      }
    } catch (error) {
      console.error('Failed to load sections:', error)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('altText', altText)
      formData.append('description', description)

      const response = await fetch('/api/admin/homepage/media-library', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (response.ok) {
        setSelectedFile(null)
        setPreviewUrl(null)
        setAltText('')
        setDescription('')
        await loadMediaLibrary()
        alert('Media uploaded successfully!')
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

  const handleDeleteMedia = async (id: string) => {
    if (!confirm('Are you sure you want to delete this media?')) return

    try {
      const response = await fetch(`/api/admin/homepage/media-library/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await loadMediaLibrary()
        alert('Media deleted successfully')
      } else {
        alert('Failed to delete media')
      }
    } catch (error) {
      console.error('Delete error:', error)
      alert('Failed to delete media')
    }
  }

  const handleUpdateSection = async (sectionKey: string, updates: any) => {
    setSaving(true)
    try {
      const response = await fetch('/api/admin/homepage/sections', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section_key,
          ...updates,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        await loadSections()
        alert('Section updated successfully!')
      } else {
        alert(data.error || 'Update failed')
      }
    } catch (error) {
      console.error('Update error:', error)
      alert('Update failed')
    } finally {
      setSaving(false)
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
          <h1 className="text-2xl font-bold text-amber-400">Homepage Media Management</h1>
          <button
            onClick={() => router.push('/voice-studio/admin')}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Upload New Media */}
        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Upload className="w-5 h-5 text-amber-400" />
            Upload New Media
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-2">Select File</label>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileSelect}
                className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
              />
            </div>

            {previewUrl && (
              <div className="mt-4">
                <label className="block text-sm text-slate-400 mb-2">Preview</label>
                {selectedFile?.type.startsWith('video') ? (
                  <video src={previewUrl} controls className="w-full max-h-64 rounded-lg" />
                ) : (
                  <img src={previewUrl} alt="Preview" className="w-full max-h-64 object-contain rounded-lg" />
                )}
              </div>
            )}

            <div>
              <label className="block text-sm text-slate-400 mb-2">Alt Text</label>
              <input
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Describe the image for accessibility"
                className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description"
                rows={3}
                className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
              />
            </div>

            <button
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="bg-amber-500 hover:bg-amber-600 text-black font-semibold px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {uploading ? 'Uploading...' : 'Upload Media'}
            </button>
          </div>
        </div>

        {/* Media Library */}
        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-amber-400" />
            Media Library
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {mediaLibrary.map((media) => (
              <div key={media.id} className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg overflow-hidden">
                <div className="aspect-video bg-[#0a0a1a] relative">
                  {media.media_type === 'video' ? (
                    <Video className="w-4 h-4 absolute top-2 right-2 text-white" />
                  ) : (
                    <ImageIcon className="w-4 h-4 absolute top-2 right-2 text-white" />
                  )}
                  {media.url && media.media_type === 'image' && (
                    <img src={media.url} alt={media.alt_text || ''} className="w-full h-full object-cover" />
                  )}
                  {media.url && media.media_type === 'video' && (
                    <video src={media.url} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium truncate">{media.file_name}</p>
                  <p className="text-xs text-slate-400 mt-1">{media.media_type}</p>
                  <button
                    onClick={() => handleDeleteMedia(media.id)}
                    className="mt-2 text-red-400 hover:text-red-300 text-xs flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section Configuration */}
        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-400" />
            Section Configuration
          </h2>

          <div className="space-y-6">
            {sections.map((section) => (
              <div key={section.section_key} className="border-b border-[#2a2a4a] pb-6 last:border-0 last:pb-0">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-amber-400">{section.section_name}</h3>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={section.is_published}
                      onChange={(e) => handleUpdateSection(section.section_key, { is_published: e.target.checked })}
                      className="accent-amber-500"
                    />
                    Published
                  </label>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Current Media Preview */}
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Current Media</label>
                    <div className="aspect-video bg-[#0a0a1a] border border-[#2a2a4a] rounded-lg overflow-hidden">
                      {section.homepage_media_library?.url ? (
                        section.media_type === 'video' ? (
                          <video src={section.homepage_media_library.url} controls className="w-full h-full object-cover" />
                        ) : (
                          <img
                            src={section.homepage_media_library.url}
                            alt={section.homepage_media_library.alt_text || ''}
                            className="w-full h-full object-cover"
                            style={{ objectPosition: section.display_settings?.objectPosition || 'center center' }}
                          />
                        )
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-500">
                          No media set
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Media Selection */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">Media Type</label>
                      <select
                        value={section.media_type}
                        onChange={(e) => handleUpdateSection(section.section_key, { media_type: e.target.value })}
                        className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                      >
                        <option value="image">Image</option>
                        <option value="video">Video</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm text-slate-400 mb-2">Select Media</label>
                      <select
                        value={section.media_library_id || ''}
                        onChange={(e) => handleUpdateSection(section.section_key, { media_library_id: e.target.value || null })}
                        className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                      >
                        <option value="">None</option>
                        {mediaLibrary
                          .filter(m => m.media_type === section.media_type)
                          .map((media) => (
                            <option key={media.id} value={media.id}>{media.file_name}</option>
                          ))}
                      </select>
                    </div>

                    {section.media_type === 'image' && (
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Image Position</label>
                        <select
                          value={section.display_settings?.objectPosition || 'center center'}
                          onChange={(e) => handleUpdateSection(section.section_key, { 
                            display_settings: { ...section.display_settings, objectPosition: e.target.value }
                          })}
                          className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg p-3 text-white"
                        >
                          <option value="center center">Center</option>
                          <option value="top center">Top</option>
                          <option value="bottom center">Bottom</option>
                          <option value="left center">Left</option>
                          <option value="right center">Right</option>
                          <option value="top left">Top Left</option>
                          <option value="top right">Top Right</option>
                          <option value="bottom left">Bottom Left</option>
                          <option value="bottom right">Bottom Right</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={() => router.push('/voice-studio/admin')}
              className="bg-[#2a2a4a] hover:bg-[#3a3a5a] text-white px-6 py-2 rounded-lg transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
