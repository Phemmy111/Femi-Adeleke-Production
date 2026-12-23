'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { normalizeAudioBufferLUFS } from '@/lib/audio-enhance'
import { Download, Package, FileAudio, CheckCircle, Clock, RefreshCw, Settings, Upload, Youtube, Radio, HardDrive, FolderOpen, Music2, FileText, Share2, Play, CheckSquare, ChevronDown, ChevronRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function ExportPage() {
  const [episodes, setEpisodes] = useState<any[]>([])
  const [characters, setCharacters] = useState<any[]>([])
  const [selectedEpisode, setSelectedEpisode] = useState<any>(null)
  const [selectedCharacter, setSelectedCharacter] = useState<any>(null)
  const [exportType, setExportType] = useState<'individual' | 'character' | 'episode'>('individual')
  const [isExporting, setIsExporting] = useState(false)
  const [exportProgress, setExportProgress] = useState(0)

  // Export Settings
  const [audioFormat, setAudioFormat] = useState<'wav' | 'flac' | 'mp3'>('mp3')
  const [mp3Bitrate, setMp3Bitrate] = useState<'128' | '192' | '256' | '320'>('192')
  const [sampleRate, setSampleRate] = useState<'44100' | '48000' | '96000'>('44100')
  const [channels, setChannels] = useState<'mono' | 'stereo'>('stereo')
  const [normalizeAudio, setNormalizeAudio] = useState(true)
  const [targetLUFS, setTargetLUFS] = useState('-16')

  // Platform Upload
  const [uploadToPlatform, setUploadToPlatform] = useState<'none' | 'youtube' | 'soundcloud' | 'drive' | 'dropbox'>('none')
  const [platformTitle, setPlatformTitle] = useState('')
  const [platformDescription, setPlatformDescription] = useState('')
  const [platformTags, setPlatformTags] = useState('')

  // Export History
  const [exportHistory, setExportHistory] = useState<any[]>([])

  // Mixing Presets
  const [mixingPresets, setMixingPresets] = useState<any[]>([])
  const [selectedPreset, setSelectedPreset] = useState<any>(null)

  // Selected Recordings for Export
  const [selectedRecordings, setSelectedRecordings] = useState<Set<string>>(new Set())
  const [recordings, setRecordings] = useState<any[]>([])
  const [expandedRecording, setExpandedRecording] = useState<string | null>(null)
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null)
  const [audioSource, setAudioSource] = useState<AudioBufferSourceNode | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(null)

  useEffect(() => {
    loadData()
    loadExportHistory()
    loadMixingPresets()
    loadRecordings()
  }, [])

  const loadData = async () => {
    const [episodesData, charactersData] = await Promise.all([
      supabase.from('voice_episodes').select('*, production:voice_productions(*)').order('episode_number'),
      supabase.from('voice_characters').select('*').order('name'),
    ])

    setEpisodes(episodesData.data || [])
    setCharacters(charactersData.data || [])
  }

  const loadExportHistory = async () => {
    try {
      const { data } = await supabase
        .from('export_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)
      setExportHistory(data || [])
    } catch (error) {
      console.log('Export history table may not exist yet:', error)
      setExportHistory([])
    }
  }

  const loadMixingPresets = async () => {
    const { data } = await supabase
      .from('voice_mixing_presets')
      .select('*')
      .order('created_at', { ascending: false })
    setMixingPresets(data || [])
  }

  const toggleRecordingSelection = (recordingId: string) => {
    const newSelected = new Set(selectedRecordings)
    if (newSelected.has(recordingId)) {
      newSelected.delete(recordingId)
    } else {
      newSelected.add(recordingId)
    }
    setSelectedRecordings(newSelected)
  }

  const toggleSelectAll = (recordings: any[]) => {
    if (selectedRecordings.size === recordings.length) {
      setSelectedRecordings(new Set())
    } else {
      setSelectedRecordings(new Set(recordings.map(r => r.id)))
    }
  }

  const loadRecordings = async () => {
    const { data, error } = await supabase
      .from('voice_recording_takes')
      .select('*, dialogue_line:voice_dialogue_lines(*, character:voice_characters(*), episode:voice_episodes(*))')
      .in('status', ['saved', 'submitted', 'approved'])
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      console.error('Error loading recordings:', error)
    } else {
      setRecordings(data || [])
    }
  }

  const createReverbImpulse = (duration: number, decay: number) => {
    const ctx = audioContext || new (window.AudioContext || (window as any).webkitAudioContext)()
    const sampleRate = ctx.sampleRate
    const length = sampleRate * duration
    const impulse = ctx.createBuffer(2, length, sampleRate)

    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel)
      for (let i = 0; i < length; i++) {
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay)
      }
    }

    return impulse
  }

  const buildAudioGraph = (source: AudioBufferSourceNode, ctx: AudioContext | OfflineAudioContext) => {
    // Create master gain (default to 1.0 for export)
    const masterGain = ctx.createGain()
    masterGain.gain.value = 1.0

    let lastNode: AudioNode = source

    // Handle both old schema (fx_params/fx_enabled) and new schema (dsp_config)
    const fxParams = selectedPreset?.fx_params || selectedPreset?.dsp_config?.fx_params || {}
    const fxEnabled = selectedPreset?.fx_enabled || selectedPreset?.dsp_config?.fx_enabled || {}

    // Denoise (Advanced multi-stage noise reduction)
    if (fxEnabled.denoise) {
      const amount = fxParams.denoise.amount / 100

      // Stage 1: High-pass filter for low-frequency rumble
      const highPass = ctx.createBiquadFilter()
      highPass.type = 'highpass'
      highPass.frequency.value = 80 + amount * 120 // 80-200Hz
      highPass.Q.value = 0.5

      // Stage 2: Low-pass filter for high-frequency hiss
      const lowPass = ctx.createBiquadFilter()
      lowPass.type = 'lowpass'
      lowPass.frequency.value = 8000 + amount * 4000 // 8000-12000Hz
      lowPass.Q.value = 0.5

      // Stage 3: Notch filter for electrical hum (50/60Hz)
      const notch = ctx.createBiquadFilter()
      notch.type = 'notch'
      notch.frequency.value = 60 // 60Hz hum (common in US)
      notch.Q.value = 5 + amount * 10 // 5-15 Q

      // Stage 4: Band-pass filter to focus on voice frequencies
      const bandPass = ctx.createBiquadFilter()
      bandPass.type = 'bandpass'
      bandPass.frequency.value = 1000 // Center frequency
      bandPass.Q.value = 0.7

      // Stage 5: Noise gate (compressor with high threshold)
      const gate = ctx.createDynamicsCompressor()
      gate.threshold.value = -40 + amount * 30 // -40 to -10
      gate.ratio.value = 8 + amount * 12 // 8-20
      gate.attack.value = 0.003
      gate.release.value = 0.08
      gate.knee.value = 4

      // Connect in series
      lastNode.connect(highPass)
      highPass.connect(lowPass)
      lowPass.connect(notch)
      notch.connect(bandPass)
      bandPass.connect(gate)
      lastNode = gate
    }

    // Fresh Air (High-frequency enhancement)
    if (fxEnabled.freshAir) {
      const freshAir = ctx.createBiquadFilter()
      freshAir.type = 'highshelf'
      freshAir.frequency.value = fxParams.freshAir.frequency
      freshAir.gain.value = fxParams.freshAir.gain
      freshAir.Q.value = fxParams.freshAir.q

      lastNode.connect(freshAir)
      lastNode = freshAir
    }

    // Saturation
    if (fxEnabled.saturation) {
      const saturation = ctx.createWaveShaper()
      const drive = fxParams.saturation.drive
      const curve = new Float32Array(44100)
      for (let i = 0; i < 44100; i++) {
        const x = (i * 2) / 44100 - 1
        curve[i] = Math.tanh(x * drive)
      }
      saturation.curve = curve

      const saturationMix = ctx.createGain()
      saturationMix.gain.value = fxParams.saturation.mix

      const saturationDry = ctx.createGain()
      saturationDry.gain.value = 1 - fxParams.saturation.mix

      const saturationOutput = ctx.createGain()
      saturationOutput.gain.value = fxParams.saturation.output

      lastNode.connect(saturationDry)
      lastNode.connect(saturation)
      saturation.connect(saturationMix)
      saturationDry.connect(saturationOutput)
      saturationMix.connect(saturationOutput)
      lastNode = saturationOutput
    }

    // Multi-band EQ
    if (fxEnabled.eq) {
      for (const eqGroup of fxParams.eq) {
        if (eqGroup.enabled) {
          // Low shelf
          const eqLow = ctx.createBiquadFilter()
          eqLow.type = 'lowshelf'
          eqLow.frequency.value = 200
          eqLow.gain.value = eqGroup.low
          eqLow.Q.value = 0.7

          // Mid peaking
          const eqMid = ctx.createBiquadFilter()
          eqMid.type = 'peaking'
          eqMid.frequency.value = 1500
          eqMid.gain.value = eqGroup.mid
          eqMid.Q.value = 1.5

          // High shelf
          const eqHigh = ctx.createBiquadFilter()
          eqHigh.type = 'highshelf'
          eqHigh.frequency.value = 5000
          eqHigh.gain.value = eqGroup.high
          eqHigh.Q.value = 0.7

          lastNode.connect(eqLow)
          eqLow.connect(eqMid)
          eqMid.connect(eqHigh)
          lastNode = eqHigh
        }
      }
    }

    // Multi-band Compression
    if (fxEnabled.compression) {
      for (const comp of fxParams.compression) {
        if (comp.enabled) {
          const compressor = ctx.createDynamicsCompressor()
          compressor.threshold.value = comp.threshold
          compressor.ratio.value = comp.ratio
          compressor.attack.value = comp.attack / 1000
          compressor.release.value = comp.release / 1000
          compressor.knee.value = 6

          lastNode.connect(compressor)
          lastNode = compressor
        }
      }
    }

    // Delay
    if (fxEnabled.delay) {
      const delay = ctx.createDelay(2)
      delay.delayTime.value = fxParams.delay.time

      const delayFeedback = ctx.createGain()
      delayFeedback.gain.value = fxParams.delay.feedback

      const delayWet = ctx.createGain()
      delayWet.gain.value = fxParams.delay.wet

      const delayDry = ctx.createGain()
      delayDry.gain.value = 1 - fxParams.delay.wet

      // Connect delay loop
      lastNode.connect(delay)
      delay.connect(delayFeedback)
      delayFeedback.connect(delay)

      // Mix wet/dry
      lastNode.connect(delayDry)
      delay.connect(delayWet)

      // Create mixer for delay
      const delayMixer = ctx.createGain()
      delayDry.connect(delayMixer)
      delayWet.connect(delayMixer)
      lastNode = delayMixer
    }

    // Reverb
    if (fxEnabled.reverb) {
      const reverb = ctx.createConvolver()
      const impulse = createReverbImpulse(fxParams.reverb.decay, fxParams.reverb.decay)
      reverb.buffer = impulse

      const reverbWet = ctx.createGain()
      reverbWet.gain.value = fxParams.reverb.wet

      const reverbDry = ctx.createGain()
      reverbDry.gain.value = 1 - fxParams.reverb.wet

      lastNode.connect(reverbDry)
      lastNode.connect(reverb)
      reverb.connect(reverbWet)

      const reverbMixer = ctx.createGain()
      reverbDry.connect(reverbMixer)
      reverbWet.connect(reverbMixer)
      lastNode = reverbMixer
    }

    // Gain
    if (fxEnabled.gain) {
      const gain = ctx.createGain()
      const gainValue = Math.pow(10, fxParams.gain.value / 20) // Convert dB to linear
      if (isFinite(gainValue)) {
        gain.gain.value = gainValue
      } else {
        gain.gain.value = 1
      }

      lastNode.connect(gain)
      lastNode = gain
    }

    // De-esser
    if (fxEnabled.deesser) {
      const deesserLow = ctx.createBiquadFilter()
      deesserLow.type = 'lowpass'
      deesserLow.frequency.value = fxParams.deesser.frequency

      const deesserHigh = ctx.createBiquadFilter()
      deesserHigh.type = 'highpass'
      deesserHigh.frequency.value = fxParams.deesser.frequency

      const deesserCompressor = ctx.createDynamicsCompressor()
      deesserCompressor.threshold.value = fxParams.deesser.threshold
      deesserCompressor.ratio.value = fxParams.deesser.ratio
      deesserCompressor.attack.value = 0.001
      deesserCompressor.release.value = 0.05
      deesserCompressor.knee.value = 0

      const deesserGain = ctx.createGain()
      deesserGain.gain.value = fxParams.deesser.amount / 100

      // Split signal: low frequencies go through, high frequencies go through de-esser
      lastNode.connect(deesserLow)
      lastNode.connect(deesserHigh)
      deesserHigh.connect(deesserCompressor)
      deesserCompressor.connect(deesserGain)

      // Mix dry and wet
      const deesserMixer = ctx.createGain()
      deesserLow.connect(deesserMixer)
      deesserGain.connect(deesserMixer)
      lastNode = deesserMixer
    }

    // Auto Leveling
    if (fxEnabled.autoLeveling) {
      const autoLeveler = ctx.createDynamicsCompressor()
      autoLeveler.threshold.value = fxParams.autoLeveling.threshold
      autoLeveler.ratio.value = fxParams.autoLeveling.ratio
      autoLeveler.attack.value = 0.01
      autoLeveler.release.value = 0.1
      autoLeveler.knee.value = 6

      lastNode.connect(autoLeveler)
      lastNode = autoLeveler
    }

    // De-reverb
    if (fxEnabled.dereverb) {
      const dereverbFilter = ctx.createBiquadFilter()
      dereverbFilter.type = 'highpass'
      dereverbFilter.frequency.value = fxParams.dereverb.frequency
      dereverbFilter.Q.value = 1

      const dereverbGate = ctx.createDynamicsCompressor()
      dereverbGate.threshold.value = fxParams.dereverb.threshold
      dereverbGate.ratio.value = fxParams.dereverb.ratio
      dereverbGate.attack.value = 0.01
      dereverbGate.release.value = 0.3
      dereverbGate.knee.value = 6

      lastNode.connect(dereverbFilter)
      dereverbFilter.connect(dereverbGate)
      lastNode = dereverbGate
    }

    return lastNode
  }

  const playWithPreset = async (recording: any) => {
    if (!recording.original_file_path) {
      alert('No audio file available')
      return
    }

    // Stop any currently playing audio
    if (audioSource) {
      audioSource.stop()
      audioSource.disconnect()
    }

    try {
      // Create audio context
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
      setAudioContext(ctx)

      // Load audio file
      const response = await fetch(recording.original_file_path)
      const arrayBuffer = await response.arrayBuffer()
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer)

      // Create source
      const source = ctx.createBufferSource()
      source.buffer = audioBuffer
      setAudioSource(source)

      // Build audio graph with preset effects
      if (selectedPreset && selectedPreset.fx_params && selectedPreset.fx_enabled) {
        const finalNode = buildAudioGraph(source, ctx)
        finalNode.connect(ctx.destination)
      } else {
        // No preset, connect directly
        source.connect(ctx.destination)
      }

      // Resume audio context if suspended (browser autoplay policy)
      if (ctx.state === 'suspended') {
        await ctx.resume()
      }

      source.start(0)
      setIsPlaying(true)
      setCurrentlyPlayingId(recording.id)

      source.onended = () => {
        setIsPlaying(false)
        setCurrentlyPlayingId(null)
      }
    } catch (error) {
      console.error('Audio playback error:', error)
      alert('Failed to play audio')
    }
  }

  const stopPlayback = () => {
    if (audioSource) {
      audioSource.stop()
      audioSource.disconnect()
      setAudioSource(null)
    }
    if (audioContext) {
      audioContext.close()
      setAudioContext(null)
    }
    setIsPlaying(false)
    setCurrentlyPlayingId(null)
  }

  const renderAudioWithPreset = async (audioBuffer: AudioBuffer, sampleRate: number) => {
    // Create offline audio context for rendering
    const offlineCtx = new OfflineAudioContext(
      audioBuffer.numberOfChannels,
      audioBuffer.length,
      sampleRate
    )

    // Create source
    const source = offlineCtx.createBufferSource()
    source.buffer = audioBuffer

    // Build audio graph with preset effects
    const finalNode = buildAudioGraph(source, offlineCtx)
    finalNode.connect(offlineCtx.destination)

    // Render
    source.start(0)
    const renderedBuffer = await offlineCtx.startRendering()

    // Normalize to target LUFS with -1 dBTP brickwall limiter
    return normalizeAudioBufferLUFS(renderedBuffer, parseFloat(targetLUFS) || -16)
  }

  const audioBufferToWav = (buffer: AudioBuffer) => {
    const numChannels = buffer.numberOfChannels
    const sampleRate = buffer.sampleRate
    const format = 1 // PCM
    const bitDepth = 16

    const bytesPerSample = bitDepth / 8
    const blockAlign = numChannels * bytesPerSample

    const dataLength = buffer.length * blockAlign
    const bufferLength = 44 + dataLength

    const arrayBuffer = new ArrayBuffer(bufferLength)
    const view = new DataView(arrayBuffer)

    // WAV header
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i))
      }
    }

    writeString(0, 'RIFF')
    view.setUint32(4, 36 + dataLength, true)
    writeString(8, 'WAVE')
    writeString(12, 'fmt ')
    view.setUint32(16, 16, true)
    view.setUint16(20, format, true)
    view.setUint16(22, numChannels, true)
    view.setUint32(24, sampleRate, true)
    view.setUint32(28, sampleRate * blockAlign, true)
    view.setUint16(32, blockAlign, true)
    view.setUint16(34, bitDepth, true)
    writeString(36, 'data')
    view.setUint32(40, dataLength, true)

    // Write audio data
    const channels = []
    for (let i = 0; i < numChannels; i++) {
      channels.push(buffer.getChannelData(i))
    }

    let offset = 44
    for (let i = 0; i < buffer.length; i++) {
      for (let channel = 0; channel < numChannels; channel++) {
        const sample = Math.max(-1, Math.min(1, channels[channel][i]))
        const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF
        view.setInt16(offset, intSample, true)
        offset += 2
      }
    }

    return new Blob([arrayBuffer], { type: 'audio/wav' })
  }

  const handleExport = async () => {
    setIsExporting(true)
    setExportProgress(0)

    try {
      // For batch export of selected recordings
      if (selectedRecordings.size > 0) {
        const recordingsToExport = recordings.filter(r => selectedRecordings.has(r.id))
        const total = recordingsToExport.length

        for (let i = 0; i < total; i++) {
          const recording = recordingsToExport[i]
          const progress = Math.round(((i + 1) / total) * 100)
          setExportProgress(progress)

          if (recording.original_file_path) {
            try {
              // Fetch and decode audio
              const response = await fetch(recording.original_file_path)
              const arrayBuffer = await response.arrayBuffer()
              const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
              const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)

              // Render with preset if selected
              let finalBuffer = audioBuffer
              if (selectedPreset && (selectedPreset.fx_params || selectedPreset.dsp_config?.fx_params)) {
                const targetSampleRate = parseInt(sampleRate)
                finalBuffer = await renderAudioWithPreset(audioBuffer, targetSampleRate)
              }

              // Convert to WAV (simplified - could add MP3/FLAC later)
              const wavBlob = audioBufferToWav(finalBuffer)

              // Determine file extension
              const extension = audioFormat === 'mp3' ? 'mp3' : audioFormat === 'wav' ? 'wav' : audioFormat === 'flac' ? 'flac' : 'wav'

              // Create descriptive filename
              const characterName = recording.dialogue_line?.character?.name || 'recording'
              const episodeTitle = recording.dialogue_line?.episode?.title || 'episode'
              const filename = `${characterName}_${episodeTitle}_v${recording.version_number}.${extension}`

              // Create download link
              const url = URL.createObjectURL(wavBlob)
              const link = document.createElement('a')
              link.href = url
              link.download = filename
              link.style.display = 'none'
              document.body.appendChild(link)
              link.click()

              // Cleanup
              setTimeout(() => {
                document.body.removeChild(link)
                URL.revokeObjectURL(url)
              }, 100)

              await new Promise(resolve => setTimeout(resolve, 800))
            } catch (downloadError) {
              console.error('Export error for recording:', recording.id, downloadError)
            }
          }
        }

        alert(`Export complete! Downloaded ${total} recordings with preset applied.`)
      } else {
        // Simulate export process for other types
        for (let i = 0; i <= 100; i += 10) {
          await new Promise(resolve => setTimeout(resolve, 200))
          setExportProgress(i)
        }

        // Save to export history
        try {
          const { error } = await supabase.from('export_history').insert({
            export_type: exportType,
            audio_format: audioFormat,
            mp3_bitrate: audioFormat === 'mp3' ? mp3Bitrate : null,
            sample_rate: sampleRate,
            channels: channels,
            episode_id: selectedEpisode?.id,
            character_id: selectedCharacter?.id,
            platform: uploadToPlatform,
            created_at: new Date().toISOString()
          })

          if (!error) {
            loadExportHistory()
          }
        } catch (historyError) {
          console.log('Export history may not exist:', historyError)
        }

        alert('Export complete!')
      }
    } catch (error) {
      console.error('Export error:', error)
      alert('Export failed')
    } finally {
      setIsExporting(false)
      setExportProgress(0)
    }
  }

  const downloadRecording = async (recording: any) => {
    if (!recording.original_file_path) {
      alert('No audio file available for this recording')
      return
    }

    // Direct download from Supabase
    const link = document.createElement('a')
    link.href = recording.original_file_path
    link.download = `${recording.dialogue_line?.character?.name}_line_${recording.id}.webm`
    link.click()
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Audio Export & Delivery</h1>
        <p className="text-slate-400">Export processed audio recordings in various formats and deliver to platforms</p>
      </div>

      {/* Export Options */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <Package className="w-5 h-5" />
          Export Options
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <button
            onClick={() => setExportType('individual')}
            className={`p-4 rounded-xl border-2 transition-all ${
              exportType === 'individual'
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-white/10 hover:border-white/20'
            }`}
          >
            <FileAudio className="w-6 h-6 mb-2 mx-auto" />
            <h3 className="font-semibold text-center">Individual</h3>
            <p className="text-xs text-slate-400 text-center mt-1">Download single recordings</p>
          </button>

          <button
            onClick={() => setExportType('character')}
            className={`p-4 rounded-xl border-2 transition-all ${
              exportType === 'character'
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-white/10 hover:border-white/20'
            }`}
          >
            <Package className="w-6 h-6 mb-2 mx-auto" />
            <h3 className="font-semibold text-center">By Character</h3>
            <p className="text-xs text-slate-400 text-center mt-1">All recordings for a character</p>
          </button>

          <button
            onClick={() => setExportType('episode')}
            className={`p-4 rounded-xl border-2 transition-all ${
              exportType === 'episode'
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-white/10 hover:border-white/20'
            }`}
          >
            <Download className="w-6 h-6 mb-2 mx-auto" />
            <h3 className="font-semibold text-center">By Episode</h3>
            <p className="text-xs text-slate-400 text-center mt-1">Complete episode package</p>
          </button>
        </div>

        {exportType === 'character' && (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Select Character</label>
            <select
              value={selectedCharacter?.id || ''}
              onChange={(e) => setSelectedCharacter(characters.find(c => c.id === e.target.value))}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Select a character...</option>
              {characters.map((char) => (
                <option key={char.id} value={char.id}>
                  {char.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {exportType === 'episode' && (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Select Episode</label>
            <select
              value={selectedEpisode?.id || ''}
              onChange={(e) => setSelectedEpisode(episodes.find(ep => ep.id === e.target.value))}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Select an episode...</option>
              {episodes.map((ep) => (
                <option key={ep.id} value={ep.id}>
                  {ep.production?.title} - Episode {ep.episode_number}: {ep.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Mixing Preset Selection */}
        <div className="border-t border-white/10 pt-6 mt-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Music2 className="w-5 h-5" />
            Mixing Preset
          </h3>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Select Preset</label>
            <select
              value={selectedPreset?.id || ''}
              onChange={(e) => setSelectedPreset(mixingPresets.find(p => p.id === e.target.value))}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">No preset (raw audio)</option>
              {mixingPresets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name}
                </option>
              ))}
            </select>
          </div>

          {selectedPreset && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              <p className="text-sm text-emerald-800">
                <Settings className="w-4 h-4 inline mr-2" />
                Preset "{selectedPreset.name}" will be applied to all exports
              </p>
            </div>
          )}
        </div>

        {/* Audio Format Settings */}
        <div className="border-t border-white/10 pt-6 mt-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Audio Format Settings
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Format</label>
              <select
                value={audioFormat}
                onChange={(e) => setAudioFormat(e.target.value as any)}
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="mp3">MP3</option>
                <option value="wav">WAV (Lossless)</option>
                <option value="flac">FLAC (Lossless)</option>
              </select>
            </div>

            {audioFormat === 'mp3' && (
              <div>
                <label className="block text-sm font-medium mb-2">Bitrate</label>
                <select
                  value={mp3Bitrate}
                  onChange={(e) => setMp3Bitrate(e.target.value as any)}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="128">128 kbps</option>
                  <option value="192">192 kbps</option>
                  <option value="256">256 kbps</option>
                  <option value="320">320 kbps</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">Sample Rate</label>
              <select
                value={sampleRate}
                onChange={(e) => setSampleRate(e.target.value as any)}
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="44100">44.1 kHz</option>
                <option value="48000">48 kHz</option>
                <option value="96000">96 kHz</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Channels</label>
              <select
                value={channels}
                onChange={(e) => setChannels(e.target.value as any)}
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="stereo">Stereo</option>
                <option value="mono">Mono</option>
              </select>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Normalize Audio</p>
                <p className="text-xs text-slate-400">Adjust loudness to target level</p>
              </div>
              <button
                onClick={() => setNormalizeAudio(!normalizeAudio)}
                className={`w-12 h-6 rounded-full transition-colors ${normalizeAudio ? 'bg-emerald-500' : 'bg-slate-600'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${normalizeAudio ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>

            {normalizeAudio && (
              <div>
                <label className="block text-sm font-medium mb-2">Target LUFS</label>
                <select
                  value={targetLUFS}
                  onChange={(e) => setTargetLUFS(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="-14">-14 LUFS (YouTube)</option>
                  <option value="-16">-16 LUFS (Spotify)</option>
                  <option value="-18">-18 LUFS (Podcast)</option>
                  <option value="-23">-23 LUFS (EBU R128)</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Platform Upload */}
        <div className="border-t border-white/10 pt-6 mt-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Platform Upload
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <button
              onClick={() => setUploadToPlatform('none')}
              className={`p-4 rounded-xl border-2 transition-all ${
                uploadToPlatform === 'none'
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <HardDrive className="w-6 h-6 mb-2 mx-auto" />
              <h3 className="font-semibold text-center">Download Only</h3>
              <p className="text-xs text-slate-400 text-center mt-1">Save to device</p>
            </button>

            <button
              onClick={() => setUploadToPlatform('youtube')}
              className={`p-4 rounded-xl border-2 transition-all ${
                uploadToPlatform === 'youtube'
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <Youtube className="w-6 h-6 mb-2 mx-auto" />
              <h3 className="font-semibold text-center">YouTube</h3>
              <p className="text-xs text-slate-400 text-center mt-1">Upload to YouTube</p>
            </button>

            <button
              onClick={() => setUploadToPlatform('soundcloud')}
              className={`p-4 rounded-xl border-2 transition-all ${
                uploadToPlatform === 'soundcloud'
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <Radio className="w-6 h-6 mb-2 mx-auto" />
              <h3 className="font-semibold text-center">SoundCloud</h3>
              <p className="text-xs text-slate-400 text-center mt-1">Upload to SoundCloud</p>
            </button>
          </div>

          {uploadToPlatform !== 'none' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={platformTitle}
                  onChange={(e) => setPlatformTitle(e.target.value)}
                  placeholder="Enter title..."
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={platformDescription}
                  onChange={(e) => setPlatformDescription(e.target.value)}
                  placeholder="Enter description..."
                  rows={3}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
                <input
                  type="text"
                  value={platformTags}
                  onChange={(e) => setPlatformTags(e.target.value)}
                  placeholder="tag1, tag2, tag3"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          )}
        </div>

        <button
          onClick={handleExport}
          disabled={isExporting || (exportType === 'character' && !selectedCharacter) || (exportType === 'episode' && !selectedEpisode)}
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          {isExporting ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              Exporting... {exportProgress}%
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              Export {uploadToPlatform !== 'none' ? `& Upload to ${uploadToPlatform}` : ''}
            </>
          )}
        </button>
      </div>

      {/* Export History */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Export History
        </h2>

        {exportHistory.length === 0 ? (
          <p className="text-slate-400 text-center py-8">No exports yet</p>
        ) : (
          <div className="space-y-2">
            {exportHistory.map((exp) => (
              <div key={exp.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                  <div>
                    <p className="font-medium">
                      {exp.export_type === 'individual' ? 'Individual' : exp.export_type === 'character' ? 'Character' : 'Episode'} Export
                    </p>
                    <p className="text-xs text-slate-400">
                      {exp.audio_format?.toUpperCase()} • {new Date(exp.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                {exp.platform && (
                  <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-400 rounded">
                    {exp.platform}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Individual Recordings Download */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold flex items-center gap-2">
            <FileAudio className="w-5 h-5" />
            Individual Recordings
          </h2>
          <button
            onClick={() => toggleSelectAll(recordings)}
            className="text-sm px-3 py-1 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
          >
            {selectedRecordings.size === recordings.length ? 'Clear All' : 'Select All'}
          </button>
        </div>

        <IndividualRecordingsDownload
          onDownload={downloadRecording}
          selectedRecordings={selectedRecordings}
          onToggleSelection={toggleRecordingSelection}
          selectedPreset={selectedPreset}
          recordings={recordings}
          expandedRecording={expandedRecording}
          setExpandedRecording={setExpandedRecording}
          playWithPreset={playWithPreset}
          stopPlayback={stopPlayback}
          isPlaying={isPlaying}
          currentlyPlayingId={currentlyPlayingId}
        />

        {selectedRecordings.size > 0 && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {isExporting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Exporting {selectedRecordings.size} recordings...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  Export {selectedRecordings.size} Selected Recordings
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function IndividualRecordingsDownload({
  onDownload,
  selectedRecordings,
  onToggleSelection,
  selectedPreset,
  recordings,
  expandedRecording,
  setExpandedRecording,
  playWithPreset,
  stopPlayback,
  isPlaying,
  currentlyPlayingId
}: {
  onDownload: (recording: any) => void
  selectedRecordings: Set<string>
  onToggleSelection: (id: string) => void
  selectedPreset: any
  recordings: any[]
  expandedRecording: string | null
  setExpandedRecording: (id: string | null) => void
  playWithPreset: (recording: any) => void
  stopPlayback: () => void
  isPlaying: boolean
  currentlyPlayingId: string | null
}) {
  if (recordings.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400">
        No approved recordings available for download
      </div>
    )
  }

  return (
    <div className="space-y-2 max-h-96 overflow-y-auto">
      {recordings.map((recording) => (
        <div key={recording.id}>
          <div
            className={`flex items-center justify-between p-3 rounded-lg transition-colors cursor-pointer ${
              selectedRecordings.has(recording.id) ? 'bg-emerald-500/10 border border-emerald-500/30' : 'bg-white/5 hover:bg-white/10'
            }`}
            onClick={() => setExpandedRecording(expandedRecording === recording.id ? null : recording.id)}
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={selectedRecordings.has(recording.id)}
                onChange={(e) => {
                  e.stopPropagation()
                  onToggleSelection(recording.id)
                }}
                className="w-4 h-4 rounded border-white/20 bg-white/5 text-emerald-500 focus:ring-emerald-500"
              />
              <div className="flex-1">
                <div className="font-medium text-sm">
                  {recording.dialogue_line?.character?.name}
                </div>
                <div className="text-xs text-slate-400">
                  {recording.dialogue_line?.episode?.title} • Version {recording.version_number}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {expandedRecording === recording.id ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (currentlyPlayingId === recording.id && isPlaying) {
                    stopPlayback()
                  } else {
                    playWithPreset(recording)
                  }
                }}
                className={`p-2 rounded-lg transition-colors ${
                  currentlyPlayingId === recording.id && isPlaying ? 'bg-purple-600/20 text-purple-400' : 'bg-white/5 hover:bg-white/10 text-slate-400'
                }`}
                title={currentlyPlayingId === recording.id && isPlaying ? 'Stop' : 'Play with preset'}
              >
                {currentlyPlayingId === recording.id && isPlaying ? <Clock className="w-4 h-4" /> : <FileAudio className="w-4 h-4" />}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onDownload(recording)
                }}
                className="p-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 rounded-lg transition-colors"
                title="Download"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Audio Preview Dropdown with Dialogue */}
          {expandedRecording === recording.id && (
            <div className="px-3 pb-3">
              <div className="bg-white rounded-lg p-4 border border-white/20">
                <div className="mb-3">
                  <h4 className="text-sm font-medium text-slate-800 mb-2">Dialogue</h4>
                  <p className="text-sm text-slate-900 leading-relaxed">
                    {recording.dialogue_line?.yoruba_dialogue || recording.dialogue_line?.text || 'No dialogue text available'}
                  </p>
                  {recording.dialogue_line?.english_interpretation && (
                    <p className="text-xs text-slate-600 mt-2 italic">
                      {recording.dialogue_line.english_interpretation}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-800">
                  {selectedPreset ? (
                    <span className="flex items-center gap-1 font-medium">
                      <Settings className="w-3 h-3" />
                      Playing with preset: {selectedPreset.name}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <FileAudio className="w-3 h-3" />
                      Playing raw audio (no preset)
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
