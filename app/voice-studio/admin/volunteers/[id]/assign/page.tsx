'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Save, ArrowLeft, User, Check, ChevronDown, ChevronRight, Film } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function VolunteerAssignPage() {
  const params = useParams()
  const router = useRouter()
  const [volunteerId, setVolunteerId] = useState<string>('')
  const [volunteer, setVolunteer] = useState<any>(null)
  const [characters, setCharacters] = useState<any[]>([])
  const [productions, setProductions] = useState<any[]>([])
  const [assignedCharacterIds, setAssignedCharacterIds] = useState<Set<string>>(new Set())
  const [expandedProductions, setExpandedProductions] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    // Handle async params in Next.js 15+
    const resolveParams = async () => {
      const resolvedParams = await Promise.resolve(params)
      const id = resolvedParams.id as string
      console.log('Resolved volunteerId:', id)
      setVolunteerId(id)
    }
    resolveParams()
  }, [params])

  useEffect(() => {
    if (volunteerId) {
      loadVolunteer()
      loadCharacters()
      loadProductions()
    }
  }, [volunteerId])

  const loadVolunteer = async () => {
    try {
      const res = await fetch('/api/voice-studio/volunteers')
      const data = await res.json()
      if (res.ok) {
        const found = data.find((v: any) => v.id === volunteerId)
        setVolunteer(found)
      }
    } catch (error) {
      console.error('Failed to load volunteer:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCharacters = async () => {
    try {
      const res = await fetch('/api/voice-studio/characters')
      const data = await res.json()
      if (res.ok) {
        setCharacters(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error('Failed to load characters:', error)
    }
  }

  const loadProductions = async () => {
    try {
      const res = await fetch('/api/voice-studio/productions')
      const data = await res.json()
      if (res.ok) {
        setProductions(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error('Failed to load productions:', error)
    }
  }

  const loadExistingAssignments = async () => {
    try {
      const res = await fetch('/api/voice-studio/assignments')
      const data = await res.json()
      if (res.ok) {
        const volunteerAssignments = data.filter((a: any) => a.volunteer_id === volunteerId)
        const ids = new Set(volunteerAssignments.map((a: any) => a.character_id))
        setAssignedCharacterIds(ids)
      }
    } catch (error) {
      console.error('Failed to load assignments:', error)
    }
  }

  useEffect(() => {
    if (volunteer) {
      loadExistingAssignments()
    }
  }, [volunteer])

  const toggleCharacter = (characterId: string) => {
    const newSet = new Set(assignedCharacterIds)
    if (newSet.has(characterId)) {
      newSet.delete(characterId)
    } else {
      newSet.add(characterId)
    }
    setAssignedCharacterIds(newSet)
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

  const handleSave = async () => {
    setSaving(true)
    try {
      console.log('Saving assignments - volunteerId:', volunteerId)
      console.log('Saving assignments - assignedCharacterIds:', Array.from(assignedCharacterIds))

      // Delete existing assignments for this volunteer
      const deleteRes = await fetch(`/api/voice-studio/assignments/volunteer/${volunteerId}`, {
        method: 'DELETE',
      })

      if (!deleteRes.ok) {
        const errorData = await deleteRes.json()
        console.error('Failed to delete assignments:', errorData)
        alert(`Failed to update assignments: ${errorData.error || 'Unknown error'}`)
        setSaving(false)
        return
      }

      // Create new assignments
      const characterIdsArray = Array.from(assignedCharacterIds)
      console.log('Character IDs to assign:', characterIdsArray)

      for (let i = 0; i < characterIdsArray.length; i++) {
        const charId = characterIdsArray[i]
        console.log(`Creating assignment ${i + 1}/${characterIdsArray.length} for character:`, charId, 'volunteer:', volunteerId)

        try {
          const body = {
            character_id: charId,
            volunteer_id: volunteerId,
          }
          console.log('Request body:', body)

          const createRes = await fetch('/api/voice-studio/assignments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          })

          if (!createRes.ok) {
            const errorText = await createRes.text()
            console.error('Failed to create assignment - status:', createRes.status, 'response:', errorText)
            let errorData
            try {
              errorData = JSON.parse(errorText)
            } catch {
              errorData = { error: errorText || 'Unknown error' }
            }
            alert(`Failed to save assignment: ${errorData.error || 'Unknown error'}`)
            setSaving(false)
            return
          }
        } catch (loopError) {
          console.error('Error in assignment loop:', loopError)
          alert(`Error creating assignment: ${loopError}`)
          setSaving(false)
          return
        }
      }

      alert('Assignments saved successfully!')
      router.push('/voice-studio/admin/volunteers')
    } catch (error) {
      console.error('Failed to save assignments:', error)
      alert('Failed to save assignments. Please try again.')
    } finally {
      setSaving(false)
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

  if (!volunteer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Volunteer not found</h2>
          <Link
            href="/voice-studio/admin/volunteers"
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
          >
            Back to Volunteers
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/voice-studio/admin/volunteers" className="text-slate-400 hover:text-white mb-2 inline-block">
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              Back to Volunteers
            </Link>
            <h1 className="text-3xl font-bold">Assign Characters</h1>
            <p className="text-slate-400">{volunteer.full_name}</p>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Select Characters</h2>
          <p className="text-sm text-slate-400 mb-4">
            Choose which characters this volunteer will voice. They will see dialogue lines for assigned characters in the recording studio.
          </p>

          {productions.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              No productions with characters available
            </div>
          ) : (
            <div className="space-y-4">
              {productions.map((production) => {
                const productionCharacters = characters.filter((c: any) => c.production_id === production.id)
                const isExpanded = expandedProductions.has(production.id)
                const assignedCount = productionCharacters.filter((c: any) => assignedCharacterIds.has(c.id)).length

                if (productionCharacters.length === 0) return null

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
                          <p className="text-sm text-slate-400">
                            {assignedCount} of {productionCharacters.length} character{productionCharacters.length !== 1 ? 's' : ''} assigned
                          </p>
                        </div>
                      </div>
                      {assignedCount > 0 && (
                        <div className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-sm">
                          <Check className="w-3 h-3" />
                          {assignedCount}
                        </div>
                      )}
                    </button>

                    {isExpanded && (
                      <div className="border-t border-white/10 p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {productionCharacters.map((character) => (
                            <button
                              key={character.id}
                              onClick={() => toggleCharacter(character.id)}
                              className={`p-4 rounded-xl border-2 text-left transition-colors ${
                                assignedCharacterIds.has(character.id)
                                  ? 'bg-emerald-500/20 border-emerald-500'
                                  : 'bg-white/5 border-white/10 hover:bg-white/10'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h3 className="font-semibold mb-1">{character.name}</h3>
                                  <p className="text-sm text-slate-400 line-clamp-2">{character.description}</p>
                                </div>
                                {assignedCharacterIds.has(character.id) && (
                                  <Check className="w-5 h-5 text-emerald-400 flex-shrink-0 ml-2" />
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex gap-3 justify-end">
          <Link
            href="/voice-studio/admin/volunteers"
            className="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg font-medium transition-colors"
          >
            Cancel
          </Link>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 disabled:cursor-not-allowed rounded-lg font-medium transition-colors"
          >
            {saving ? 'Saving...' : (
              <>
                <Save className="w-4 h-4 inline mr-2" />
                Save Assignments
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
