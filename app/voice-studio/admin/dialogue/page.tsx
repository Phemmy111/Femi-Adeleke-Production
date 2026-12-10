'use client'

import { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, MessageSquare, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function DialoguePage() {
  const [dialogueLines, setDialogueLines] = useState<any[]>([])
  const [characters, setCharacters] = useState<any[]>([])
  const [clips, setClips] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    character_id: '',
    video_clip_id: '',
    yoruba_dialogue: '',
    english_interpretation: '',
    acting_instructions: '',
    emotion: '',
    start_timestamp: 0,
    end_timestamp: 1,
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const charRes = await fetch('/api/voice-studio/characters')
      const charData = await charRes.json()
      if (charRes.ok) setCharacters(Array.isArray(charData) ? charData : [])

      const clipRes = await fetch('/api/voice-studio/clips')
      const clipData = await clipRes.json()
      if (clipRes.ok) setClips(Array.isArray(clipData) ? clipData : [])

      const dialogueRes = await fetch('/api/voice-studio/dialogue')
      const dialogueData = await dialogueRes.json()
      if (dialogueRes.ok) setDialogueLines(Array.isArray(dialogueData) ? dialogueData : [])
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate timestamps
    if (formData.end_timestamp <= formData.start_timestamp) {
      alert('End timestamp must be greater than start timestamp')
      return
    }

    try {
      const clip = clips.find((c: any) => c.id === formData.video_clip_id)
      const character = characters.find((c: any) => c.id === formData.character_id)

      const dialogueData = {
        ...formData,
        production_id: character?.production_id,
        episode_id: clip?.scene?.episode_id,
        scene_id: clip?.scene_id,
      }

      if (editingId) {
        const res = await fetch(`/api/voice-studio/dialogue/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dialogueData),
        })
        if (!res.ok) {
          const errorData = await res.json()
          alert('Failed to update dialogue: ' + (errorData.error || 'Unknown error'))
          return
        }
      } else {
        const res = await fetch('/api/voice-studio/dialogue', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dialogueData),
        })
        if (!res.ok) {
          const errorData = await res.json()
          alert('Failed to create dialogue: ' + (errorData.error || 'Unknown error'))
          return
        }
      }

      setShowModal(false)
      setEditingId(null)
      setFormData({
        character_id: '',
        video_clip_id: '',
        yoruba_dialogue: '',
        english_interpretation: '',
        acting_instructions: '',
        emotion: '',
        start_timestamp: 0,
        end_timestamp: 1,
      })
      loadData()
    } catch (error) {
      console.error('Failed to save dialogue:', error)
      alert('Failed to save dialogue. Please try again.')
    }
  }

  const handleEdit = (line: any) => {
    setEditingId(line.id)
    setFormData({
      character_id: line.character_id,
      video_clip_id: line.video_clip_id,
      yoruba_dialogue: line.yoruba_dialogue,
      english_interpretation: line.english_interpretation || '',
      acting_instructions: line.acting_instructions || '',
      emotion: line.emotion || '',
      start_timestamp: line.start_timestamp,
      end_timestamp: line.end_timestamp || line.start_timestamp + 1,
    })
    setShowModal(true)
  }

  const handleDelete = async (lineId: string) => {
    try {
      const res = await fetch(`/api/voice-studio/dialogue/${lineId}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const errorData = await res.json()
        alert('Failed to delete dialogue: ' + (errorData.error || 'Unknown error'))
        return
      }
      setDeleteConfirm(null)
      loadData()
    } catch (error) {
      console.error('Failed to delete dialogue:', error)
      alert('Failed to delete dialogue. Please try again.')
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
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              Back to Admin
            </Link>
            <h1 className="text-3xl font-bold">Dialogue Lines</h1>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Dialogue
          </button>
        </div>

        <div className="space-y-4">
          {dialogueLines.map((line) => (
            <div key={line.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-2">
                    <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded-full">
                      {line.character?.name}
                    </span>
                    <span className="text-sm text-slate-400">
                      {line.episode?.title} • Scene {line.scene?.scene_number}
                    </span>
                  </div>
                  <p className="text-2xl font-semibold text-emerald-400 mb-2">
                    {line.yoruba_dialogue}
                  </p>
                  <p className="text-slate-400 mb-2">{line.english_interpretation}</p>
                  <p className="text-sm text-slate-500 italic mb-2">
                    {line.acting_instructions}
                  </p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-slate-400">Emotion: {line.emotion}</span>
                    <span className="text-slate-400">
                      Timestamp: {line.start_timestamp}s - {line.end_timestamp}s
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(line)}
                    className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(line.id)}
                    className="px-3 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-2xl w-full my-8">
              <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Dialogue Line' : 'Add Dialogue Line'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Character *</label>
                    <select
                      required
                      value={formData.character_id}
                      onChange={(e) => setFormData({ ...formData, character_id: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="" className="text-slate-400">Select character</option>
                      {characters.map((char) => (
                        <option key={char.id} value={char.id} className="text-white">
                          {char.name} {char.voice_description ? `- ${char.voice_description}` : ''}
                        </option>
                      ))}
                    </select>
                    {characters.length === 0 && (
                      <p className="text-xs text-slate-500 mt-1">
                        No characters yet. <Link href="/voice-studio/admin/characters" className="text-emerald-400 hover:underline">Create characters first</Link>
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Video Clip *</label>
                    <select
                      required
                      value={formData.video_clip_id}
                      onChange={(e) => setFormData({ ...formData, video_clip_id: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="" className="text-slate-400">Select clip</option>
                      {clips.map((clip) => (
                        <option key={clip.id} value={clip.id} className="text-white">
                          {clip.title} ({clip.duration_seconds}s)
                        </option>
                      ))}
                    </select>
                    {clips.length === 0 && (
                      <p className="text-xs text-slate-500 mt-1">
                        No clips yet. Create productions, episodes, scenes, and clips first.
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Yoruba Dialogue *</label>
                  <input
                    type="text"
                    required
                    value={formData.yoruba_dialogue}
                    onChange={(e) => setFormData({ ...formData, yoruba_dialogue: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">English Interpretation</label>
                  <input
                    type="text"
                    value={formData.english_interpretation}
                    onChange={(e) => setFormData({ ...formData, english_interpretation: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Acting Instructions</label>
                  <textarea
                    value={formData.acting_instructions}
                    onChange={(e) => setFormData({ ...formData, acting_instructions: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Emotion</label>
                  <select
                    value={formData.emotion}
                    onChange={(e) => setFormData({ ...formData, emotion: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="" className="text-slate-400">Select emotion</option>
                    <option value="happy" className="text-white">Happy</option>
                    <option value="sad" className="text-white">Sad</option>
                    <option value="angry" className="text-white">Angry</option>
                    <option value="determined" className="text-white">Determined</option>
                    <option value="confident" className="text-white">Confident</option>
                    <option value="fearful" className="text-white">Fearful</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Start Timestamp (s) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.1"
                      value={formData.start_timestamp}
                      onChange={(e) => setFormData({ ...formData, start_timestamp: parseFloat(e.target.value) })}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">End Timestamp (s) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.1"
                      value={formData.end_timestamp}
                      onChange={(e) => setFormData({ ...formData, end_timestamp: parseFloat(e.target.value) })}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <p className="text-xs text-slate-500 mt-1">Must be greater than start timestamp</p>
                  </div>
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
                    {editingId ? 'Update Dialogue' : 'Add Dialogue'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">Delete Dialogue Line</h2>
              <p className="text-slate-400 mb-6">
                Are you sure you want to delete this dialogue line?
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
