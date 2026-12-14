'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Music, Play, Pause, RotateCcw, Save, Sliders, Volume2, Upload, Download } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function MixingStudioPage() {
  const [recordings, setRecordings] = useState<any[]>([])
  const [selectedRecording, setSelectedRecording] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [processing, setProcessing] = useState(false)

  // Mixing parameters
  const [params, setParams] = useState({
    // Denoise
    denoiseEnabled: false,
    denoiseStrength: 50,
    
    // EQ
    eqEnabled: false,
    highPass: 80,
    lowFreq: 100,
    lowMid: 500,
    midrange: 1000,
    presence: 3000,
    highFreq: 8000,
    
    // Reverb
    reverbEnabled: false,
    roomSize: 30,
    decayTime: 1.5,
    wetDryMix: 20,
    preDelay: 20,
    reverbLevel: 50,
    
    // Air/Presence
    airEnabled: false,
    airIntensity: 30,
    
    // Saturation
    saturationEnabled: false,
    saturationDrive: 20,
    saturationMix: 50,
    saturationOutput: 0,
    
    // Compression
    compressionEnabled: false,
    compressionThreshold: -20,
    compressionRatio: 4,
    compressionAttack: 10,
    compressionRelease: 100,
    compressionMakeupGain: 0,
    compressionKnee: 2,
    
    // De-esser
    deEsserEnabled: false,
    deEsserFreq: 6000,
    deEsserThreshold: -30,
    deEsserReduction: 50,
    
    // Limiter
    limiterEnabled: false,
    limiterCeiling: -1,
    limiterInputGain: 0,
    
    // Noise Gate
    noiseGateEnabled: false,
    noiseGateThreshold: -40,
    noiseGateAttack: 5,
    noiseGateHold: 100,
    noiseGateRelease: 200,
    
    // Master
    masterGain: 0,
  })

  useEffect(() => {
    loadRecordings()
  }, [])

  const loadRecordings = async () => {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('voice_recording_takes')
      .select(`
        *,
        dialogue_line:voice_dialogue_lines(
          *,
          character:voice_characters(*),
          episode:voice_episodes(*)
        )
      `)
      .in('status', ['saved', 'submitted', 'under_review'])
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) {
      console.error('Error loading recordings:', error)
    } else {
      setRecordings(data || [])
    }
    setIsLoading(false)
  }

  const handleProcess = async () => {
    if (!selectedRecording) return
    
    setProcessing(true)
    try {
      // In a real implementation, this would call an audio processing API
      // For now, we'll simulate processing
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      alert('Audio processing complete! (Simulation - actual processing requires backend implementation)')
    } catch (error) {
      console.error('Processing error:', error)
      alert('Failed to process audio')
    } finally {
      setProcessing(false)
    }
  }

  const handleSavePreset = async () => {
    const presetName = prompt('Enter preset name:')
    if (!presetName) return

    try {
      const { error } = await supabase
        .from('voice_mixing_presets')
        .insert({
          name: presetName,
          description: 'Custom mixing preset',
          dsp_config: params,
          is_global: false,
        })

      if (error) {
        console.error('Error saving preset:', error)
        alert('Failed to save preset')
      } else {
        alert('Preset saved successfully!')
      }
    } catch (error) {
      console.error('Error saving preset:', error)
      alert('Failed to save preset')
    }
  }

  const handleReset = () => {
    setParams({
      denoiseEnabled: false,
      denoiseStrength: 50,
      eqEnabled: false,
      highPass: 80,
      lowFreq: 100,
      lowMid: 500,
      midrange: 1000,
      presence: 3000,
      highFreq: 8000,
      reverbEnabled: false,
      roomSize: 30,
      decayTime: 1.5,
      wetDryMix: 20,
      preDelay: 20,
      reverbLevel: 50,
      airEnabled: false,
      airIntensity: 30,
      saturationEnabled: false,
      saturationDrive: 20,
      saturationMix: 50,
      saturationOutput: 0,
      compressionEnabled: false,
      compressionThreshold: -20,
      compressionRatio: 4,
      compressionAttack: 10,
      compressionRelease: 100,
      compressionMakeupGain: 0,
      compressionKnee: 2,
      deEsserEnabled: false,
      deEsserFreq: 6000,
      deEsserThreshold: -30,
      deEsserReduction: 50,
      limiterEnabled: false,
      limiterCeiling: -1,
      limiterInputGain: 0,
      noiseGateEnabled: false,
      noiseGateThreshold: -40,
      noiseGateAttack: 5,
      noiseGateHold: 100,
      noiseGateRelease: 200,
      masterGain: 0,
    })
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Mixing Studio</h1>
          <p className="text-slate-400">Professional audio processing for voice recordings</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSavePreset}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg text-sm font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Preset
          </button>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg text-sm font-medium transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recording Selection */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <Music className="w-5 h-5" />
              Select Recording
            </h2>
            {isLoading ? (
              <div className="text-center py-8 text-slate-400">Loading recordings...</div>
            ) : recordings.length === 0 ? (
              <div className="text-center py-8 text-slate-400">No recordings available</div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {recordings.map((recording) => (
                  <button
                    key={recording.id}
                    onClick={() => setSelectedRecording(recording)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedRecording?.id === recording.id
                        ? 'bg-emerald-500/20 border border-emerald-500/30'
                        : 'bg-white/5 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    <div className="font-medium text-sm mb-1">
                      {recording.dialogue_line?.character?.name}
                    </div>
                    <div className="text-xs text-slate-400">
                      {recording.dialogue_line?.episode?.title}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {selectedRecording && (
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <h3 className="font-semibold mb-3">Recording Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Character:</span>
                  <span>{selectedRecording.dialogue_line?.character?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Episode:</span>
                  <span>{selectedRecording.dialogue_line?.episode?.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span className="capitalize">{selectedRecording.status}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mixing Controls */}
        <div className="lg:col-span-2 space-y-4">
          {!selectedRecording ? (
            <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center">
              <Music className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Recording Selected</h3>
              <p className="text-slate-400">Select a recording from the list to start mixing</p>
            </div>
          ) : (
            <>
              {/* Audio Player */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-12 h-12 bg-emerald-600 hover:bg-emerald-500 rounded-full flex items-center justify-center transition-colors"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>
                  <div className="flex-1">
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 w-1/3" />
                    </div>
                  </div>
                  <Volume2 className="w-5 h-5 text-slate-400" />
                </div>
              </div>

              {/* Processing Modules */}
              <div className="space-y-4">
                {/* Denoise */}
                <ModuleCard
                  title="Denoise"
                  icon={<Sliders className="w-5 h-5" />}
                  enabled={params.denoiseEnabled}
                  onToggle={() => setParams({ ...params, denoiseEnabled: !params.denoiseEnabled })}
                >
                  <Slider
                    label="Strength"
                    value={params.denoiseStrength}
                    onChange={(v) => setParams({ ...params, denoiseStrength: v })}
                    min={0}
                    max={100}
                  />
                </ModuleCard>

                {/* EQ */}
                <ModuleCard
                  title="Equalizer"
                  icon={<Sliders className="w-5 h-5" />}
                  enabled={params.eqEnabled}
                  onToggle={() => setParams({ ...params, eqEnabled: !params.eqEnabled })}
                >
                  <div className="grid grid-cols-2 gap-4">
                    <Slider label="High Pass" value={params.highPass} onChange={(v) => setParams({ ...params, highPass: v })} min={20} max={200} />
                    <Slider label="Low Freq" value={params.lowFreq} onChange={(v) => setParams({ ...params, lowFreq: v })} min={50} max={200} />
                    <Slider label="Low Mid" value={params.lowMid} onChange={(v) => setParams({ ...params, lowMid: v })} min={200} max={1000} />
                    <Slider label="Midrange" value={params.midrange} onChange={(v) => setParams({ ...params, midrange: v })} min={500} max={3000} />
                    <Slider label="Presence" value={params.presence} onChange={(v) => setParams({ ...params, presence: v })} min={2000} max={6000} />
                    <Slider label="High Freq" value={params.highFreq} onChange={(v) => setParams({ ...params, highFreq: v })} min={4000} max={16000} />
                  </div>
                </ModuleCard>

                {/* Reverb */}
                <ModuleCard
                  title="Reverb"
                  icon={<Sliders className="w-5 h-5" />}
                  enabled={params.reverbEnabled}
                  onToggle={() => setParams({ ...params, reverbEnabled: !params.reverbEnabled })}
                >
                  <div className="grid grid-cols-2 gap-4">
                    <Slider label="Room Size" value={params.roomSize} onChange={(v) => setParams({ ...params, roomSize: v })} min={0} max={100} />
                    <Slider label="Decay Time" value={params.decayTime} onChange={(v) => setParams({ ...params, decayTime: v })} min={0.1} max={5} step={0.1} />
                    <Slider label="Wet/Dry Mix" value={params.wetDryMix} onChange={(v) => setParams({ ...params, wetDryMix: v })} min={0} max={100} />
                    <Slider label="Pre-Delay" value={params.preDelay} onChange={(v) => setParams({ ...params, preDelay: v })} min={0} max={100} />
                    <Slider label="Reverb Level" value={params.reverbLevel} onChange={(v) => setParams({ ...params, reverbLevel: v })} min={0} max={100} />
                  </div>
                </ModuleCard>

                {/* Air/Presence */}
                <ModuleCard
                  title="Air & Presence"
                  icon={<Sliders className="w-5 h-5" />}
                  enabled={params.airEnabled}
                  onToggle={() => setParams({ ...params, airEnabled: !params.airEnabled })}
                >
                  <Slider
                    label="Intensity"
                    value={params.airIntensity}
                    onChange={(v) => setParams({ ...params, airIntensity: v })}
                    min={0}
                    max={100}
                  />
                </ModuleCard>

                {/* Saturation */}
                <ModuleCard
                  title="Saturation"
                  icon={<Sliders className="w-5 h-5" />}
                  enabled={params.saturationEnabled}
                  onToggle={() => setParams({ ...params, saturationEnabled: !params.saturationEnabled })}
                >
                  <div className="grid grid-cols-2 gap-4">
                    <Slider label="Drive" value={params.saturationDrive} onChange={(v) => setParams({ ...params, saturationDrive: v })} min={0} max={100} />
                    <Slider label="Mix" value={params.saturationMix} onChange={(v) => setParams({ ...params, saturationMix: v })} min={0} max={100} />
                    <Slider label="Output" value={params.saturationOutput} onChange={(v) => setParams({ ...params, saturationOutput: v })} min={-20} max={20} />
                  </div>
                </ModuleCard>

                {/* Compression */}
                <ModuleCard
                  title="Compression"
                  icon={<Sliders className="w-5 h-5" />}
                  enabled={params.compressionEnabled}
                  onToggle={() => setParams({ ...params, compressionEnabled: !params.compressionEnabled })}
                >
                  <div className="grid grid-cols-2 gap-4">
                    <Slider label="Threshold" value={params.compressionThreshold} onChange={(v) => setParams({ ...params, compressionThreshold: v })} min={-60} max={0} />
                    <Slider label="Ratio" value={params.compressionRatio} onChange={(v) => setParams({ ...params, compressionRatio: v })} min={1} max={20} />
                    <Slider label="Attack" value={params.compressionAttack} onChange={(v) => setParams({ ...params, compressionAttack: v })} min={0} max={100} />
                    <Slider label="Release" value={params.compressionRelease} onChange={(v) => setParams({ ...params, compressionRelease: v })} min={10} max={1000} />
                    <Slider label="Makeup Gain" value={params.compressionMakeupGain} onChange={(v) => setParams({ ...params, compressionMakeupGain: v })} min={0} max={24} />
                    <Slider label="Knee" value={params.compressionKnee} onChange={(v) => setParams({ ...params, compressionKnee: v })} min={0} max={10} />
                  </div>
                </ModuleCard>

                {/* De-esser */}
                <ModuleCard
                  title="De-esser"
                  icon={<Sliders className="w-5 h-5" />}
                  enabled={params.deEsserEnabled}
                  onToggle={() => setParams({ ...params, deEsserEnabled: !params.deEsserEnabled })}
                >
                  <div className="grid grid-cols-2 gap-4">
                    <Slider label="Frequency" value={params.deEsserFreq} onChange={(v) => setParams({ ...params, deEsserFreq: v })} min={2000} max={12000} />
                    <Slider label="Threshold" value={params.deEsserThreshold} onChange={(v) => setParams({ ...params, deEsserThreshold: v })} min={-60} max={0} />
                    <Slider label="Reduction" value={params.deEsserReduction} onChange={(v) => setParams({ ...params, deEsserReduction: v })} min={0} max={100} />
                  </div>
                </ModuleCard>

                {/* Limiter */}
                <ModuleCard
                  title="Limiter"
                  icon={<Sliders className="w-5 h-5" />}
                  enabled={params.limiterEnabled}
                  onToggle={() => setParams({ ...params, limiterEnabled: !params.limiterEnabled })}
                >
                  <div className="grid grid-cols-2 gap-4">
                    <Slider label="Ceiling" value={params.limiterCeiling} onChange={(v) => setParams({ ...params, limiterCeiling: v })} min={-20} max={0} />
                    <Slider label="Input Gain" value={params.limiterInputGain} onChange={(v) => setParams({ ...params, limiterInputGain: v })} min={-20} max={20} />
                  </div>
                </ModuleCard>

                {/* Noise Gate */}
                <ModuleCard
                  title="Noise Gate"
                  icon={<Sliders className="w-5 h-5" />}
                  enabled={params.noiseGateEnabled}
                  onToggle={() => setParams({ ...params, noiseGateEnabled: !params.noiseGateEnabled })}
                >
                  <div className="grid grid-cols-2 gap-4">
                    <Slider label="Threshold" value={params.noiseGateThreshold} onChange={(v) => setParams({ ...params, noiseGateThreshold: v })} min={-80} max={0} />
                    <Slider label="Attack" value={params.noiseGateAttack} onChange={(v) => setParams({ ...params, noiseGateAttack: v })} min={0} max={50} />
                    <Slider label="Hold" value={params.noiseGateHold} onChange={(v) => setParams({ ...params, noiseGateHold: v })} min={0} max={500} />
                    <Slider label="Release" value={params.noiseGateRelease} onChange={(v) => setParams({ ...params, noiseGateRelease: v })} min={10} max={1000} />
                  </div>
                </ModuleCard>

                {/* Master Output */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Volume2 className="w-5 h-5" />
                    Master Output
                  </h3>
                  <Slider
                    label="Gain"
                    value={params.masterGain}
                    onChange={(v) => setParams({ ...params, masterGain: v })}
                    min={-20}
                    max={20}
                  />
                </div>

                {/* Process Button */}
                <button
                  onClick={handleProcess}
                  disabled={processing}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {processing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Sliders className="w-5 h-5" />
                      Apply Processing
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function ModuleCard({ title, icon, enabled, onToggle, children }: any) {
  return (
    <div className={`bg-white/5 border rounded-xl p-4 transition-colors ${enabled ? 'border-emerald-500/30' : 'border-white/10'}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${enabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/10 text-slate-400'}`}>
            {icon}
          </div>
          <h3 className="font-semibold">{title}</h3>
        </div>
        <button
          onClick={onToggle}
          className={`w-12 h-6 rounded-full transition-colors ${enabled ? 'bg-emerald-500' : 'bg-white/10'}`}
        >
          <div className={`w-5 h-5 bg-white rounded-full transition-transform ${enabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
        </button>
      </div>
      {enabled && <div className="space-y-4">{children}</div>}
    </div>
  )
}

function Slider({ label, value, onChange, min, max, step = 1 }: any) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm text-slate-400">{label}</label>
        <span className="text-sm font-medium">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
      />
    </div>
  )
}
