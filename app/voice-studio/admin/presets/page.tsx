'use client'

import { useState } from 'react'
import { CheckCircle, Construction } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function PresetsPage() {
  const handleDuplicate = (preset: any) => {
    alert('Preset management requires Supabase connection.')
  }

  const defaultPresets = [
    {
      name: 'Clean Studio Voice',
      description: 'Natural, balanced and clear dialogue with light denoise and gentle EQ',
    },
    {
      name: 'Cinematic Dialogue',
      description: 'Rich, polished film dialogue with presence enhancement and subtle reverb',
    },
    {
      name: 'Warm Intimate Voice',
      description: 'Close, warm and expressive delivery with smooth high frequencies',
    },
    {
      name: 'Powerful Character Voice',
      description: 'Strong and forward dialogue with controlled low-mid frequencies',
    },
    {
      name: 'Natural Yoruba Dialogue',
      description: 'Preserve the natural character of Yoruba speech with clear articulation',
    },
    {
      name: 'Raw / No Processing',
      description: 'Export the original recording without any effects',
    },
  ]

  const createDefaultPreset = (preset: any) => {
    alert('Preset management requires Supabase connection. Feature coming soon.')
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Mixing Presets</h1>
        <p className="text-slate-400">View recommended audio processing presets</p>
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
        <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
          <Construction className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Custom Presets Coming Soon</h3>
          <p className="text-slate-400 mb-6">Custom preset management requires Supabase connection. This feature will be available after environment configuration.</p>
        </div>
      </section>

      {/* Info Banner */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 flex items-start gap-3">
        <Construction className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-medium text-blue-300 mb-1">Supabase Connection Required</p>
          <p className="text-blue-200/70">
            Full preset management (create, edit, delete, save) requires Supabase connection. For now, you can view the recommended presets above which will be available for use in the Mixing Studio once Supabase is configured.
          </p>
        </div>
      </div>
    </div>
  )
}
