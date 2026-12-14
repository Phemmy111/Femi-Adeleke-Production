'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Music, Save, AlertCircle } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function AudioProfilesPage() {
  const [characters, setCharacters] = useState<any[]>([])
  const [presets, setPresets] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [profiles, setProfiles] = useState<Record<string, string>>({})

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setIsLoading(true)
    
    const [charactersData, presetsData, profilesData] = await Promise.all([
      supabase.from('voice_characters').select('*').order('name'),
      supabase.from('voice_mixing_presets').select('*').order('name'),
      supabase.from('voice_character_audio_profiles').select('*'),
    ])

    if (charactersData.error) console.error('Error loading characters:', charactersData.error)
    if (presetsData.error) console.error('Error loading presets:', presetsData.error)
    if (profilesData.error) console.error('Error loading profiles:', profilesData.error)

    setCharacters(charactersData.data || [])
    setPresets(presetsData.data || [])

    const profileMap: Record<string, string> = {}
    profilesData.data?.forEach((profile: any) => {
      profileMap[profile.character_id] = profile.preset_id
    })
    setProfiles(profileMap)
    setIsLoading(false)
  }

  const handleProfileChange = async (characterId: string, presetId: string) => {
    setProfiles({ ...profiles, [characterId]: presetId })

    try {
      const { error } = await supabase
        .from('voice_character_audio_profiles')
        .upsert({
          character_id: characterId,
          preset_id: presetId,
        })

      if (error) {
        console.error('Error saving profile:', error)
        alert('Failed to save profile')
      }
    } catch (error) {
      console.error('Error saving profile:', error)
      alert('Failed to save profile')
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Character Audio Profiles</h1>
        <p className="text-slate-400">Assign default mixing profiles to characters</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-400">Loading audio profiles...</div>
      ) : characters.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
          <Music className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Characters Found</h3>
          <p className="text-slate-400">
            Create characters in your productions first, then you can assign audio profiles to them.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {characters.map((character) => (
            <div key={character.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">{character.name}</h3>
                  {character.description && (
                    <p className="text-sm text-slate-400 mb-4">{character.description}</p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium mb-2">Default Mixing Preset</label>
                <select
                  value={profiles[character.id] || ''}
                  onChange={(e) => handleProfileChange(character.id, e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">No default preset</option>
                  {presets.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.name} {preset.is_global && '(Global)'}
                    </option>
                  ))}
                </select>
              </div>

              {profiles[character.id] && (
                <div className="mt-4 flex items-start gap-2 text-sm text-emerald-400">
                  <Save className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>Profile saved and will be applied to all {character.name} recordings by default</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {presets.length === 0 && !isLoading && (
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-orange-300 mb-1">No Presets Available</p>
            <p className="text-orange-200/70">
              Create mixing presets first in the Presets page, then return here to assign them to characters.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
