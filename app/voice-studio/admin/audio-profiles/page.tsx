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

    // Build profiles map
    const profileMap: Record<string, string> = {}
    profilesData.data?.forEach((profile: any) => {
      profileMap[profile.character_id] = profile.preset_id
    })
    setProfiles(profileMap)

    setIsLoading(false)
  }

  const handleSave = async (characterId: string, presetId: string) => {
    // Check if profile exists
    const { data: existingProfile } = await supabase
      .from('voice_character_audio_profiles')
      .select('*')
      .eq('character_id', characterId)
      .single()

    if (existingProfile) {
      // Update existing
      const { error } = await supabase
        .from('voice_character_audio_profiles')
        .update({ preset_id: presetId })
        .eq('character_id', characterId)

      if (error) {
        console.error('Error updating profile:', error)
        alert('Failed to update profile')
        return
      }
    } else {
      // Create new
      const { error } = await supabase
        .from('voice_character_audio_profiles')
        .insert({
          character_id: characterId,
          preset_id: presetId,
        })

      if (error) {
        console.error('Error creating profile:', error)
        alert('Failed to create profile')
        return
      }
    }

    setProfiles({ ...profiles, [characterId]: presetId })
    alert('Profile saved successfully!')
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Character Audio Profiles</h1>
        <p className="text-slate-400">
          Assign default mixing profiles to characters for consistent sound across episodes
        </p>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-medium text-blue-300 mb-1">How Audio Profiles Work</p>
          <p className="text-blue-200/70">
            When a character has an assigned audio profile, all new recordings for that character will automatically use the selected mixing preset as the default. This ensures consistent vocal character across different episodes and recording sessions.
          </p>
        </div>
      </div>

      {/* Character Profiles */}
      {isLoading ? (
        <div className="text-center py-12 text-slate-400">Loading characters...</div>
      ) : characters.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
          <Music className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Characters Yet</h3>
          <p className="text-slate-400">Create characters first in the Productions section</p>
        </div>
      ) : (
        <div className="space-y-4">
          {characters.map((character) => (
            <CharacterProfileCard
              key={character.id}
              character={character}
              presets={presets}
              selectedPresetId={profiles[character.id]}
              onSave={handleSave}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function CharacterProfileCard({ character, presets, selectedPresetId, onSave }: any) {
  const [localPresetId, setLocalPresetId] = useState(selectedPresetId || '')

  const handleSave = () => {
    if (!localPresetId) {
      alert('Please select a preset')
      return
    }
    onSave(character.id, localPresetId)
  }

  const characterProfiles = {
    'Elderly King': {
      description: 'Warm, rich, authoritative voice with controlled low frequencies',
      recommendedPreset: 'Warm Intimate Voice',
    },
    'Young Male Character': {
      description: 'Clear, forward, natural presence with controlled sibilance',
      recommendedPreset: 'Clean Studio Voice',
    },
    'Market Woman': {
      description: 'Natural vocal texture with clear speech and light compression',
      recommendedPreset: 'Natural Yoruba Dialogue',
    },
    'Ifá Priest': {
      description: 'Warm, resonant, composed voice with subtle ambience',
      recommendedPreset: 'Cinematic Dialogue',
    },
  }

  const profileInfo = characterProfiles[character.name as keyof typeof characterProfiles]

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-lg mb-1">{character.name}</h3>
          {character.voice_description && (
            <p className="text-sm text-slate-400">{character.voice_description}</p>
          )}
        </div>
        {selectedPresetId && (
          <div className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-sm rounded-full">
            Profile Assigned
          </div>
        )}
      </div>

      {profileInfo && (
        <div className="bg-white/5 border border-white/10 rounded-lg p-3 mb-4">
          <p className="text-sm text-slate-300 mb-1">
            <span className="font-medium">Suggested:</span> {profileInfo.description}
          </p>
          <p className="text-xs text-slate-400">
            Recommended preset: <span className="text-emerald-400">{profileInfo.recommendedPreset}</span>
          </p>
        </div>
      )}

      <div className="flex items-center gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-2">Default Mixing Preset</label>
          <select
            value={localPresetId}
            onChange={(e) => setLocalPresetId(e.target.value)}
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">Select a preset...</option>
            {presets.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name} {preset.is_global ? '(Global)' : ''}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={handleSave}
          disabled={!localPresetId}
          className="mt-6 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          Save
        </button>
      </div>
    </div>
  )
}
