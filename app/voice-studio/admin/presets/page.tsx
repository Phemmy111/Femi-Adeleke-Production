'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Settings, Plus, Edit, Trash2, Copy, CheckCircle } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function PresetsPage() {
  const [presets, setPresets] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingPreset, setEditingPreset] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    dsp_config: {},
  })

  useEffect(() => {
    loadPresets()
  }, [])

  const loadPresets = async () => {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('voice_mixing_presets')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error loading presets:', error)
    } else {
      setPresets(data || [])
    }
    setIsLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (editingPreset) {
      const { error } = await supabase
        .from('voice_mixing_presets')
        .update({
          name: formData.name,
          description: formData.description,
          dsp_config: formData.dsp_config,
        })
        .eq('id', editingPreset.id)

      if (error) {
        console.error('Error updating preset:', error)
        alert('Failed to update preset')
        return
      }
    } else {
      const { error } = await supabase
        .from('voice_mixing_presets')
        .insert({
          name: formData.name,
          description: formData.description,
          dsp_config: formData.dsp_config,
          is_global: false,
        })

      if (error) {
        console.error('Error creating preset:', error)
        alert('Failed to create preset')
        return
      }
    }

    handleCloseModal()
    loadPresets()
  }

  const handleEdit = (preset: any) => {
    setEditingPreset(preset)
    setFormData({
      name: preset.name,
      description: preset.description || '',
      dsp_config: preset.dsp_config || {},
    })
    setShowCreateModal(true)
  }

  const handleDuplicate = async (preset: any) => {
    const newName = prompt('Enter name for duplicate preset:', `${preset.name} (Copy)`)
    if (!newName) return

    const { error } = await supabase
      .from('voice_mixing_presets')
      .insert({
        name: newName,
        description: preset.description,
        dsp_config: preset.dsp_config,
        is_global: false,
      })

    if (error) {
      console.error('Error duplicating preset:', error)
      alert('Failed to duplicate preset')
    } else {
      loadPresets()
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this preset?')) {
      return
    }

    const { error } = await supabase
      .from('voice_mixing_presets')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting preset:', error)
      alert('Failed to delete preset')
      return
    }

    loadPresets()
  }

  const handleCloseModal = () => {
    setShowCreateModal(false)
    setEditingPreset(null)
    setFormData({
      name: '',
      description: '',
      dsp_config: {},
    })
  }

  // Default presets to create
  const defaultPresets = [
    {
      name: 'Clean Studio Voice',
      description: 'Natural, balanced and clear dialogue with light denoise and gentle EQ',
      dsp_config: {
        denoiseEnabled: true,
        denoiseStrength: 30,
        eqEnabled: true,
        highPass: 80,
        lowFreq: 100,
        lowMid: 500,
        midrange: 1000,
        presence: 3000,
        highFreq: 8000,
        compressionEnabled: true,
        compressionThreshold: -20,
        compressionRatio: 4,
        compressionAttack: 10,
        compressionRelease: 100,
        compressionMakeupGain: 2,
      },
    },
    {
      name: 'Cinematic Dialogue',
      description: 'Rich, polished film dialogue with presence enhancement and subtle reverb',
      dsp_config: {
        denoiseEnabled: true,
        denoiseStrength: 40,
        eqEnabled: true,
        highPass: 100,
        lowFreq: 120,
        lowMid: 400,
        midrange: 1500,
        presence: 4000,
        highFreq: 10000,
        airEnabled: true,
        airIntensity: 40,
        saturationEnabled: true,
        saturationDrive: 15,
        saturationMix: 30,
        compressionEnabled: true,
        compressionThreshold: -18,
        compressionRatio: 6,
        compressionAttack: 15,
        compressionRelease: 150,
        compressionMakeupGain: 4,
        reverbEnabled: true,
        roomSize: 25,
        decayTime: 1.2,
        wetDryMix: 15,
        preDelay: 15,
        reverbLevel: 30,
      },
    },
    {
      name: 'Warm Intimate Voice',
      description: 'Close, warm and expressive delivery with smooth high frequencies',
      dsp_config: {
        denoiseEnabled: true,
        denoiseStrength: 25,
        eqEnabled: true,
        highPass: 60,
        lowFreq: 150,
        lowMid: 600,
        midrange: 1200,
        presence: 2500,
        highFreq: 6000,
        compressionEnabled: true,
        compressionThreshold: -16,
        compressionRatio: 3,
        compressionAttack: 20,
        compressionRelease: 200,
        compressionMakeupGain: 3,
      },
    },
    {
      name: 'Powerful Character Voice',
      description: 'Strong and forward dialogue with controlled low-mid frequencies',
      dsp_config: {
        denoiseEnabled: true,
        denoiseStrength: 45,
        eqEnabled: true,
        highPass: 90,
        lowFreq: 130,
        lowMid: 450,
        midrange: 1800,
        presence: 4500,
        highFreq: 9000,
        airEnabled: true,
        airIntensity: 35,
        saturationEnabled: true,
        saturationDrive: 25,
        saturationMix: 40,
        compressionEnabled: true,
        compressionThreshold: -15,
        compressionRatio: 8,
        compressionAttack: 12,
        compressionRelease: 120,
        compressionMakeupGain: 5,
      },
    },
    {
      name: 'Natural Yoruba Dialogue',
      description: 'Preserve the natural character of Yoruba speech with clear articulation',
      dsp_config: {
        denoiseEnabled: true,
        denoiseStrength: 35,
        eqEnabled: true,
        highPass: 70,
        lowFreq: 110,
        lowMid: 550,
        midrange: 1400,
        presence: 3200,
        highFreq: 7500,
        compressionEnabled: true,
        compressionThreshold: -22,
        compressionRatio: 3.5,
        compressionAttack: 15,
        compressionRelease: 180,
        compressionMakeupGain: 2,
        deEsserEnabled: true,
        deEsserFreq: 6500,
        deEsserThreshold: -25,
        deEsserReduction: 40,
      },
    },
    {
      name: 'Raw / No Processing',
      description: 'Export the original recording without any effects',
      dsp_config: {
        denoiseEnabled: false,
        eqEnabled: false,
        reverbEnabled: false,
        airEnabled: false,
        saturationEnabled: false,
        compressionEnabled: false,
        deEsserEnabled: false,
        limiterEnabled: false,
        noiseGateEnabled: false,
        masterGain: 0,
      },
    },
  ]

  const createDefaultPreset = async (preset: any) => {
    const { error } = await supabase
      .from('voice_mixing_presets')
      .insert({
        name: preset.name,
        description: preset.description,
        dsp_config: preset.dsp_config,
        is_global: true,
      })

    if (error) {
      console.error('Error creating default preset:', error)
      alert('Failed to create preset')
    } else {
      loadPresets()
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Mixing Presets</h1>
          <p className="text-slate-400">Create and manage audio processing presets</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/25"
        >
          <Plus className="w-5 h-5" />
          New Preset
        </button>
      </div>

      {/* Default Presets */}
      <section>
        <h2 className="text-xl font-bold mb-4">Recommended Presets</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {defaultPresets.map((preset) => (
            <div
              key={preset.name}
              className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-emerald-500/30 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold">{preset.name}</h3>
                  <p className="text-sm text-slate-400 mt-1">{preset.description}</p>
                </div>
                <CheckCircle className="w-5 h-5 text-emerald-400" />
              </div>
              <button
                onClick={() => createDefaultPreset(preset)}
                className="w-full py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-sm font-medium rounded-lg transition-colors"
              >
                Add to Library
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Custom Presets */}
      <section>
        <h2 className="text-xl font-bold mb-4">Your Presets</h2>
        {isLoading ? (
          <div className="text-center py-12 text-slate-400">Loading presets...</div>
        ) : presets.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
            <Settings className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Custom Presets Yet</h3>
            <p className="text-slate-400 mb-6">Create your own presets or add recommended ones above</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all"
            >
              <Plus className="w-5 h-5" />
              Create Preset
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {presets.map((preset) => (
              <PresetCard
                key={preset.id}
                preset={preset}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">
              {editingPreset ? 'Edit Preset' : 'New Preset'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Preset Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g., My Custom Preset"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[100px]"
                  placeholder="Describe this preset..."
                />
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <p className="text-sm text-slate-400 mb-2">
                  DSP configuration will be imported from the Mixing Studio. For now, this creates an empty preset.
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all"
                >
                  {editingPreset ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function PresetCard({ preset, onEdit, onDuplicate, onDelete }: any) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-emerald-500/30 transition-all">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold">{preset.name}</h3>
            {preset.is_global && (
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs rounded-full">Global</span>
            )}
          </div>
          {preset.description && (
            <p className="text-sm text-slate-400 line-clamp-2">{preset.description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onEdit(preset)}
          className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-white text-sm font-medium rounded-lg transition-colors"
        >
          Edit
        </button>
        <button
          onClick={() => onDuplicate(preset)}
          className="p-2 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg transition-colors"
          title="Duplicate"
        >
          <Copy className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(preset.id)}
          className="p-2 bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded-lg transition-colors"
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
