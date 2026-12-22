'use client'

import { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, User, ToggleLeft, ToggleRight, ChevronDown, ChevronRight, Film } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export default function CharactersPage() {
  const [characters, setCharacters] = useState<any[]>([])
  const [productions, setProductions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [expandedProductions, setExpandedProductions] = useState<Set<string>>(new Set())
  const [formData, setFormData] = useState({
    production_id: '',
    name: '',
    description: '',
    reference_image_url: '',
    voice_description: '',
    age_range: '',
    vocal_personality: '',
    speaking_style: '',
    acting_instructions: '',
    character_details: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      console.log('Loading productions...')
      const prodRes = await fetch('/api/voice-studio/productions')
      const prodData = await prodRes.json()
      console.log('Productions response:', prodRes.status, prodData)
      if (prodRes.ok) {
        setProductions(Array.isArray(prodData) ? prodData : [])
        console.log('Productions loaded:', Array.isArray(prodData) ? prodData.length : 0)
      } else {
        console.error('Failed to load productions:', prodData)
        alert('Failed to load productions: ' + (prodData.error || 'Unknown error'))
      }

      const charRes = await fetch('/api/voice-studio/characters')
      const charData = await charRes.json()
      if (charRes.ok) {
        setCharacters(Array.isArray(charData) ? charData : [])
      } else {
        console.error('Failed to load characters:', charData)
      }
    } catch (error) {
      console.error('Failed to load data:', error)
      alert('Failed to load data. Please check console for details.')
    } finally {
      setLoading(false)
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingId) {
        const res = await fetch(`/api/voice-studio/characters/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!res.ok) {
          const errorData = await res.json()
          alert('Failed to update character: ' + (errorData.error || 'Unknown error'))
          return
        }
      } else {
        const res = await fetch('/api/voice-studio/characters', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!res.ok) {
          const errorData = await res.json()
          alert('Failed to create character: ' + (errorData.error || 'Unknown error'))
          return
        }
      }
      setShowModal(false)
      setEditingId(null)
      setFormData({
        production_id: '',
        name: '',
        description: '',
        reference_image_url: '',
        voice_description: '',
        age_range: '',
        vocal_personality: '',
        speaking_style: '',
        acting_instructions: '',
        character_details: '',
      })
      loadData()
    } catch (error) {
      console.error('Failed to save character:', error)
      alert('Failed to save character. Please try again.')
    }
  }

  const handleEdit = (character: any) => {
    setEditingId(character.id)
    setFormData({
      production_id: character.production_id,
      name: character.name,
      description: character.description || '',
      reference_image_url: character.reference_image_url || '',
      voice_description: character.voice_description || '',
      age_range: character.age_range || '',
      vocal_personality: character.vocal_personality || '',
      speaking_style: character.speaking_style || '',
      acting_instructions: character.acting_instructions || '',
      character_details: character.character_details || '',
    })
    setShowModal(true)
  }

  const handleDelete = async (characterId: string) => {
    try {
      const res = await fetch(`/api/voice-studio/characters/${characterId}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const errorData = await res.json()
        alert('Failed to delete character: ' + (errorData.error || 'Unknown error'))
        return
      }
      setDeleteConfirm(null)
      loadData()
    } catch (error) {
      console.error('Failed to delete character:', error)
      alert('Failed to delete character. Please try again.')
    }
  }

  const toggleAvailableForApplication = async (characterId: string, currentValue: boolean) => {
    try {
      const { error } = await supabase
        .from('voice_characters')
        .update({ is_available_for_application: !currentValue })
        .eq('id', characterId)

      if (error) {
        alert('Failed to update character availability')
        return
      }
      loadData()
    } catch (error) {
      console.error('Failed to toggle availability:', error)
      alert('Failed to update character availability')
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
              ← Back to Admin
            </Link>
            <h1 className="text-3xl font-bold">Characters</h1>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Character
          </button>
        </div>

        {productions.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center">
            <Film className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No productions yet</h3>
            <p className="text-slate-400 mb-4">Create a production first before adding characters</p>
            <Link
              href="/voice-studio/admin/productions"
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Production
            </Link>
          </div>
        ) : characters.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center">
            <User className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No characters yet</h3>
            <p className="text-slate-400 mb-4">Create characters to define the voices for your productions</p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create First Character
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {productions.map((production) => {
              const productionCharacters = characters.filter((c: any) => c.production_id === production.id)
              const isExpanded = expandedProductions.has(production.id)

              return (
                <div key={production.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                  <button
                    onClick={() => toggleProduction(production.id)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {isExpanded ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
                      <Film className="w-5 h-5 text-emerald-400" />
                      <div>
                        <h3 className="font-semibold">{production.title}</h3>
                        <p className="text-sm text-slate-400">{productionCharacters.length} character{productionCharacters.length !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-white/10 p-4">
                      {productionCharacters.length === 0 ? (
                        <div className="text-center py-8 text-slate-400">
                          No characters in this production yet
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {productionCharacters.map((character) => (
                            <div key={character.id} className="bg-white/5 border border-white/10 rounded-xl p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400">
                                  <User className="w-6 h-6" />
                                </div>
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => toggleAvailableForApplication(character.id, character.is_available_for_application || false)}
                                    className={`px-2 py-1 rounded-lg text-xs transition-colors ${character.is_available_for_application ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-slate-600 hover:bg-slate-500'}`}
                                    title={character.is_available_for_application ? 'Disable applications' : 'Enable applications'}
                                  >
                                    {character.is_available_for_application ? <ToggleRight className="w-3 h-3" /> : <ToggleLeft className="w-3 h-3" />}
                                  </button>
                                  <button
                                    onClick={() => handleEdit(character)}
                                    className="px-2 py-1 bg-slate-600 hover:bg-slate-500 rounded-lg text-xs transition-colors"
                                    title="Edit character"
                                  >
                                    <Edit className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirm(character.id)}
                                    className="px-2 py-1 bg-red-600 hover:bg-red-500 rounded-lg text-xs transition-colors"
                                    title="Delete character"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                              <h4 className="font-semibold mb-1">{character.name}</h4>
                              {character.is_available_for_application && (
                                <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full text-xs mb-2">
                                  <ToggleRight className="w-2 h-2" />
                                  Available
                                </div>
                              )}
                              <p className="text-sm text-slate-500 mb-2 line-clamp-2">{character.description}</p>
                              
                              <div className="space-y-1 text-xs">
                                <div className="flex justify-between">
                                  <span className="text-slate-400">Voice:</span>
                                  <span className="text-slate-300 line-clamp-1">{character.voice_description}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-400">Age:</span>
                                  <span className="text-slate-300">{character.age_range}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-400">Style:</span>
                                  <span className="text-slate-300 line-clamp-1">{character.speaking_style}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-2xl w-full my-8">
              <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Character' : 'New Character'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Production *</label>
                  <select
                    required
                    value={formData.production_id}
                    onChange={(e) => setFormData({ ...formData, production_id: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="" className="text-slate-400">Select production</option>
                    {productions.map((prod) => (
                      <option key={prod.id} value={prod.id} className="text-white">{prod.title}</option>
                    ))}
                  </select>
                  {productions.length === 0 && (
                    <p className="text-xs text-slate-500 mt-1">
                      No productions yet. <Link href="/voice-studio/admin/productions" className="text-emerald-400 hover:underline">Create a production first</Link>
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Character Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                  <label className="block text-sm font-medium mb-2">Voice Description</label>
                  <textarea
                    value={formData.voice_description}
                    onChange={(e) => setFormData({ ...formData, voice_description: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Age Range</label>
                    <input
                      type="text"
                      value={formData.age_range}
                      onChange={(e) => setFormData({ ...formData, age_range: e.target.value })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Speaking Style</label>
                    <input
                      type="text"
                      value={formData.speaking_style}
                      onChange={(e) => setFormData({ ...formData, speaking_style: e.target.value })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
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
                  <label className="block text-sm font-medium mb-2">Character Details (Visible to Volunteers)</label>
                  <textarea
                    value={formData.character_details}
                    onChange={(e) => setFormData({ ...formData, character_details: e.target.value })}
                    placeholder="Add detailed information about this character that volunteers should know before applying..."
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    rows={4}
                  />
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
                    {editingId ? 'Update Character' : 'Create Character'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">Delete Character</h2>
              <p className="text-slate-400 mb-6">
                Are you sure you want to delete this character? This will also delete all associated dialogue lines and assignments.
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
