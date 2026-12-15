'use client'

import { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, MessageSquare, ArrowLeft, ChevronDown, ChevronRight, Film, FolderOpen, FileText, Video } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function DialoguePage() {
  const [dialogueLines, setDialogueLines] = useState<any[]>([])
  const [characters, setCharacters] = useState<any[]>([])
  const [productions, setProductions] = useState<any[]>([])
  const [episodes, setEpisodes] = useState<any[]>([])
  const [scenes, setScenes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [showSceneVideoModal, setShowSceneVideoModal] = useState(false)
  const [editingSceneId, setEditingSceneId] = useState<string | null>(null)
  const [expandedProductions, setExpandedProductions] = useState<Set<string>>(new Set())
  const [expandedEpisodes, setExpandedEpisodes] = useState<Set<string>>(new Set())
  const [expandedScenes, setExpandedScenes] = useState<Set<string>>(new Set())
  const [formData, setFormData] = useState({
    character_id: '',
    scene_id: '',
    yoruba_dialogue: '',
    english_interpretation: '',
    acting_instructions: '',
    emotion: '',
    start_timestamp: 0,
    end_timestamp: 1,
  })
  const [sceneVideoUrl, setSceneVideoUrl] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const prodRes = await fetch('/api/voice-studio/productions')
      const prodData = await prodRes.json()
      if (prodRes.ok) setProductions(Array.isArray(prodData) ? prodData : [])

      const charRes = await fetch('/api/voice-studio/characters')
      const charData = await charRes.json()
      if (charRes.ok) setCharacters(Array.isArray(charData) ? charData : [])

      const dialogueRes = await fetch('/api/voice-studio/dialogue')
      const dialogueData = await dialogueRes.json()
      if (dialogueRes.ok) {
        setDialogueLines(Array.isArray(dialogueData) ? dialogueData : [])
        console.log('Loaded dialogues:', dialogueData.length)
      }

      // Load all episodes and scenes from database (not just from dialogues)
      const episodesRes = await fetch('/api/voice-studio/episodes')
      const episodesData = await episodesRes.json()
      if (episodesRes.ok) {
        setEpisodes(Array.isArray(episodesData) ? episodesData : [])
        console.log('Loaded episodes:', episodesData.length)
      }

      const scenesRes = await fetch('/api/voice-studio/scenes')
      const scenesData = await scenesRes.json()
      if (scenesRes.ok) {
        setScenes(Array.isArray(scenesData) ? scenesData : [])
        console.log('Loaded scenes:', scenesData.length)
      }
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
      const scene = scenes.find((s: any) => s.id === formData.scene_id)
      const character = characters.find((c: any) => c.id === formData.character_id)

      const dialogueData = {
        ...formData,
        production_id: character?.production_id,
        episode_id: scene?.episode_id,
        scene_id: formData.scene_id,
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
        scene_id: '',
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
      scene_id: line.scene_id,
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

  const handleEditSceneVideo = (scene: any) => {
    setEditingSceneId(scene.id)
    setSceneVideoUrl(scene.video_url || '')
    setShowSceneVideoModal(true)
  }

  const handleSaveSceneVideo = async () => {
    try {
      const res = await fetch(`/api/voice-studio/scenes/${editingSceneId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_url: sceneVideoUrl }),
      })
      if (!res.ok) {
        alert('Failed to update scene video')
        return
      }
      setShowSceneVideoModal(false)
      setEditingSceneId(null)
      setSceneVideoUrl('')
      loadData()
    } catch (error) {
      console.error('Failed to save scene video:', error)
      alert('Failed to save scene video. Please try again.')
    }
  }

  const toggleProduction = (productionId: string) => {
    const newExpanded = new Set(expandedProductions)
    if (newExpanded.has(productionId)) {
      newExpanded.delete(productionId)
    } else {
      newExpanded.add(productionId)
    }
    setExpandedProductions(newExpanded)
  }

  const toggleEpisode = (episodeId: string) => {
    const newExpanded = new Set(expandedEpisodes)
    if (newExpanded.has(episodeId)) {
      newExpanded.delete(episodeId)
    } else {
      newExpanded.add(episodeId)
    }
    setExpandedEpisodes(newExpanded)
  }

  const toggleScene = (sceneId: string) => {
    const newExpanded = new Set(expandedScenes)
    if (newExpanded.has(sceneId)) {
      newExpanded.delete(sceneId)
    } else {
      newExpanded.add(sceneId)
    }
    setExpandedScenes(newExpanded)
  }

  // Group dialogues by production, episode, and scene
  const groupedDialogues = productions.map((production) => {
    const productionDialogues = dialogueLines.filter((d) => d.production_id === production.id)
    const productionEpisodes = episodes.filter((e) => e.production_id === production.id)

    return {
      production,
      episodes: productionEpisodes.map((episode) => {
        const episodeDialogues = productionDialogues.filter((d) => d.episode_id === episode.id)
        const episodeScenes = scenes.filter((s) => s.episode_id === episode.id)

        return {
          episode,
          scenes: episodeScenes.map((scene) => {
            const sceneDialogues = episodeDialogues.filter((d) => d.scene_id === scene.id)
            return {
              scene,
              dialogues: sceneDialogues,
            }
          }),
        }
      }),
    }
  })

  // Find dialogues that don't fit the hierarchy (missing production, episode, or scene)
  const unassignedDialogues = dialogueLines.filter((d) => !d.production_id || !d.episode_id || !d.scene_id)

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
            <p className="text-slate-400 text-sm mt-1">Organized by Production → Episode → Scene</p>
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
          {/* Unassigned Dialogues Section */}
          {unassignedDialogues.length > 0 && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl overflow-hidden">
              <div className="px-6 py-4 bg-red-500/20">
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-red-400" />
                  <span className="text-lg font-semibold text-red-400">
                    Unassigned Dialogues ({unassignedDialogues.length})
                  </span>
                </div>
                <p className="text-sm text-red-300 mt-1">
                  These dialogues are missing production, episode, or scene information and need to be fixed.
                </p>
              </div>
              <div className="p-4 space-y-3">
                {unassignedDialogues.map((line) => (
                  <div key={line.id} className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full">
                            {line.character?.name || 'Unknown Character'}
                          </span>
                          <span className="text-xs text-slate-400">
                            Missing: {!line.production_id && 'Production'} {!line.episode_id && 'Episode'} {!line.scene_id && 'Scene'}
                          </span>
                        </div>
                        <p className="text-lg font-semibold text-red-400 mb-1">
                          {line.yoruba_dialogue}
                        </p>
                        <p className="text-slate-400 text-sm mb-1">{line.english_interpretation}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(line)}
                          className="p-2 hover:bg-white/10 rounded transition-colors"
                          title="Edit to fix"
                        >
                          <Edit className="w-4 h-4 text-slate-400" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(line.id)}
                          className="p-2 hover:bg-white/10 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {groupedDialogues.map(({ production, episodes }) => (
            <div key={production.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
              {/* Production Header */}
              <button
                onClick={() => toggleProduction(production.id)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Film className="w-5 h-5 text-emerald-400" />
                  <span className="text-xl font-semibold">{production.title}</span>
                  <span className="text-sm text-slate-400">
                    ({episodes.reduce((sum, e) => sum + e.scenes.length, 0)} scenes)
                  </span>
                </div>
                {expandedProductions.has(production.id) ? (
                  <ChevronDown className="w-5 h-5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                )}
              </button>

              {expandedProductions.has(production.id) && (
                <div className="border-t border-white/10">
                  {episodes.map(({ episode, scenes }) => (
                    <div key={episode.id} className="border-b border-white/10 last:border-b-0">
                      {/* Episode Header */}
                      <button
                        onClick={() => toggleEpisode(episode.id)}
                        className="w-full px-6 py-3 flex items-center justify-between hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <FolderOpen className="w-4 h-4 text-blue-400" />
                          <span className="font-medium">{episode.title}</span>
                          <span className="text-sm text-slate-400">({scenes.length} scenes)</span>
                        </div>
                        {expandedEpisodes.has(episode.id) ? (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        )}
                      </button>

                      {expandedEpisodes.has(episode.id) && (
                        <div className="border-t border-white/10">
                          {scenes.map(({ scene, dialogues }) => (
                            <div key={scene.id} className="border-b border-white/10 last:border-b-0">
                              {/* Scene Header */}
                              <button
                                onClick={() => toggleScene(scene.id)}
                                className="w-full px-6 py-3 flex items-center justify-between hover:bg-white/5 transition-colors"
                              >
                                <div className="flex items-center gap-3">
                                  <FileText className="w-4 h-4 text-purple-400" />
                                  <span className="font-medium">Scene {scene.scene_number}: {scene.title}</span>
                                  <span className="text-sm text-slate-400">({dialogues.length} lines)</span>
                                  {scene.video_url && (
                                    <Video className="w-4 h-4 text-amber-400" />
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleEditSceneVideo(scene)
                                    }}
                                    className="p-1 hover:bg-white/10 rounded transition-colors"
                                    title="Edit Scene Video"
                                  >
                                    <Video className="w-4 h-4 text-slate-400 hover:text-amber-400" />
                                  </button>
                                  {expandedScenes.has(scene.id) ? (
                                    <ChevronDown className="w-4 h-4 text-slate-400" />
                                  ) : (
                                    <ChevronRight className="w-4 h-4 text-slate-400" />
                                  )}
                                </div>
                              </button>

                              {expandedScenes.has(scene.id) && (
                                <div className="border-t border-white/10 p-4 space-y-3">
                                  {dialogues.length === 0 ? (
                                    <p className="text-slate-500 text-sm text-center py-4">No dialogue lines in this scene</p>
                                  ) : (
                                    dialogues.map((line) => (
                                      <div key={line.id} className="bg-white/5 border border-white/10 rounded-lg p-4">
                                        <div className="flex items-start justify-between mb-3">
                                          <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs rounded-full">
                                                {line.character?.name}
                                              </span>
                                              <span className="text-xs text-slate-400">
                                                {line.start_timestamp}s - {line.end_timestamp}s
                                              </span>
                                            </div>
                                            <p className="text-lg font-semibold text-emerald-400 mb-1">
                                              {line.yoruba_dialogue}
                                            </p>
                                            <p className="text-slate-400 text-sm mb-1">{line.english_interpretation}</p>
                                            <p className="text-slate-500 text-xs italic mb-2">
                                              {line.acting_instructions}
                                            </p>
                                            {line.emotion && (
                                              <span className="text-xs text-purple-400">Emotion: {line.emotion}</span>
                                            )}
                                          </div>
                                          <div className="flex gap-2">
                                            <button
                                              onClick={() => handleEdit(line)}
                                              className="p-2 hover:bg-white/10 rounded transition-colors"
                                              title="Edit"
                                            >
                                              <Edit className="w-4 h-4 text-slate-400" />
                                            </button>
                                            <button
                                              onClick={() => setDeleteConfirm(line.id)}
                                              className="p-2 hover:bg-white/10 rounded transition-colors"
                                              title="Delete"
                                            >
                                              <Trash2 className="w-4 h-4 text-red-400" />
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    ))
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Add/Edit Dialogue Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900 border border-white/10 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-6">{editingId ? 'Edit Dialogue' : 'Add Dialogue'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Character</label>
                  <select
                    value={formData.character_id}
                    onChange={(e) => setFormData({ ...formData, character_id: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg focus:outline-none focus:border-emerald-500"
                    required
                  >
                    <option value="">Select a character</option>
                    {characters.map((char) => (
                      <option key={char.id} value={char.id}>
                        {char.name} ({productions.find((p) => p.id === char.production_id)?.title})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Scene</label>
                  <select
                    value={formData.scene_id}
                    onChange={(e) => setFormData({ ...formData, scene_id: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg focus:outline-none focus:border-emerald-500"
                    required
                  >
                    <option value="">Select a scene</option>
                    {scenes.map((scene) => {
                      const episode = episodes.find((e) => e.id === scene.episode_id)
                      const production = productions.find((p) => p.id === episode?.production_id)
                      return (
                        <option key={scene.id} value={scene.id}>
                          {production?.title} → {episode?.title} → Scene {scene.scene_number}: {scene.title}
                        </option>
                      )
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Yoruba Dialogue</label>
                  <textarea
                    value={formData.yoruba_dialogue}
                    onChange={(e) => setFormData({ ...formData, yoruba_dialogue: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg focus:outline-none focus:border-emerald-500"
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">English Interpretation</label>
                  <textarea
                    value={formData.english_interpretation}
                    onChange={(e) => setFormData({ ...formData, english_interpretation: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg focus:outline-none focus:border-emerald-500"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Acting Instructions</label>
                  <textarea
                    value={formData.acting_instructions}
                    onChange={(e) => setFormData({ ...formData, acting_instructions: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg focus:outline-none focus:border-emerald-500"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Emotion</label>
                  <input
                    type="text"
                    value={formData.emotion}
                    onChange={(e) => setFormData({ ...formData, emotion: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Start Timestamp (seconds)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.start_timestamp}
                      onChange={(e) => setFormData({ ...formData, start_timestamp: parseFloat(e.target.value) })}
                      className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">End Timestamp (seconds)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.end_timestamp}
                      onChange={(e) => setFormData({ ...formData, end_timestamp: parseFloat(e.target.value) })}
                      className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setEditingId(null)
                      setFormData({
                        character_id: '',
                        scene_id: '',
                        yoruba_dialogue: '',
                        english_interpretation: '',
                        acting_instructions: '',
                        emotion: '',
                        start_timestamp: 0,
                        end_timestamp: 1,
                      })
                    }}
                    className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
                  >
                    {editingId ? 'Update' : 'Add'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Scene Video Modal */}
        {showSceneVideoModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900 border border-white/10 rounded-xl p-6 w-full max-w-lg">
              <h2 className="text-2xl font-bold mb-6">Edit Scene Video</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Video URL (YouTube)</label>
                  <input
                    type="text"
                    value={sceneVideoUrl}
                    onChange={(e) => setSceneVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg focus:outline-none focus:border-emerald-500"
                  />
                  <p className="text-xs text-slate-400 mt-1">
                    This video will be used for all dialogue lines in this scene
                  </p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setShowSceneVideoModal(false)
                      setEditingSceneId(null)
                      setSceneVideoUrl('')
                    }}
                    className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveSceneVideo}
                    className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900 border border-white/10 rounded-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Delete Dialogue</h2>
              <p className="text-slate-400 mb-6">Are you sure you want to delete this dialogue line? This action cannot be undone.</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg font-medium transition-colors"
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
