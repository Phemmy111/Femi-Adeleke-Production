'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import {
  Play, Pause, Square, SkipBack, SkipForward, RotateCcw,
  Volume2, Layers, Plus, Waves, Settings2, Scissors,
  Maximize2, Undo, Redo, Mic, Music, MessageSquare,
  Save, Upload, Download, Trash2, X, Layout, ChevronRight,
  Filter, Search, CheckCircle, Clock, XCircle, Music2, Sparkles,
  ChevronDown, User, Film, Video
} from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function MixingStudioPage() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [masterVolume, setMasterVolume] = useState(0.8)
  const [bpm, setBpm] = useState(120)
  const [timeSignature, setTimeSignature] = useState('4/4')
  const [key, setKey] = useState('C')
  const [selectedTab, setSelectedTab] = useState<'autopitch' | 'fx' | 'editor' | 'ai'>('fx')
  const [showAudioLibrary, setShowAudioLibrary] = useState(true)
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'saved' | 'submitted' | 'under_review' | 'approved' | 'rejected'>('approved')
  const [searchQuery, setSearchQuery] = useState('')
  
  // Audio Library
  const [recordings, setRecordings] = useState<any[]>([])
  const [selectedRecording, setSelectedRecording] = useState<any>(null)
  const [isLoadingRecordings, setIsLoadingRecordings] = useState(false)
  const [productions, setProductions] = useState<any[]>([])
  const [selectedProduction, setSelectedProduction] = useState<string>('all')
  const [expandedVolunteers, setExpandedVolunteers] = useState<Set<string>>(new Set())
  const [expandedEpisodes, setExpandedEpisodes] = useState<Set<string>>(new Set())
  const [expandedVideos, setExpandedVideos] = useState<Set<string>>(new Set())

  // Web Audio API
  const audioContextRef = useRef<AudioContext | null>(null)
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const waveformCanvasRef = useRef<HTMLCanvasElement>(null)
  const animationFrameRef = useRef<number | null>(null)
  const audioBufferRef = useRef<AudioBuffer | null>(null)

  // Effect nodes
  const reverbNodeRef = useRef<ConvolverNode | null>(null)
  const delayNodeRef = useRef<DelayNode | null>(null)
  const delayFeedbackNodeRef = useRef<GainNode | null>(null)
  const eqNodesRef = useRef<BiquadFilterNode[][]>([]) // Array of arrays (3 EQs x 3 bands each)
  const compressorNodesRef = useRef<DynamicsCompressorNode[]>([])
  const denoiseHighPassRef = useRef<BiquadFilterNode | null>(null)
  const denoiseLowPassRef = useRef<BiquadFilterNode | null>(null)
  const denoiseGateRef = useRef<DynamicsCompressorNode | null>(null)
  const denoiseNotchRef = useRef<BiquadFilterNode | null>(null)
  const denoiseBandPassRef = useRef<BiquadFilterNode | null>(null)
  const freshAirNodeRef = useRef<BiquadFilterNode | null>(null)
  const saturationNodeRef = useRef<WaveShaperNode | null>(null)
  const saturationMixNodeRef = useRef<GainNode | null>(null)
  const saturationDryNodeRef = useRef<GainNode | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)
  const voiceChangerFormantRef = useRef<BiquadFilterNode | null>(null)
  const voiceChangerModulatorRef = useRef<OscillatorNode | null>(null)
  const voiceChangerModGainRef = useRef<GainNode | null>(null)
  const deesserLowRef = useRef<BiquadFilterNode | null>(null)
  const deesserHighRef = useRef<BiquadFilterNode | null>(null)
  const deesserCompressorRef = useRef<DynamicsCompressorNode | null>(null)
  const deesserGainRef = useRef<GainNode | null>(null)
  const autoLevelerRef = useRef<DynamicsCompressorNode | null>(null)
  const dereverbFilterRef = useRef<BiquadFilterNode | null>(null)

  // Trim/Fade
  const [selectionStart, setSelectionStart] = useState<number | null>(null)
  const [selectionEnd, setSelectionEnd] = useState<number | null>(null)
  const [isSelecting, setIsSelecting] = useState(false)
  const [fadeInDuration, setFadeInDuration] = useState(0)
  const [fadeOutDuration, setFadeOutDuration] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [trimStart, setTrimStart] = useState<number | null>(null)
  const [trimEnd, setTrimEnd] = useState<number | null>(null)
  const [isDraggingTrimEdge, setIsDraggingTrimEdge] = useState<'start' | 'end' | null>(null)
  const [clipStart, setClipStart] = useState(0)
  const [clipEnd, setClipEnd] = useState<number | null>(null)
  
  // Loop & Playhead
  const [isLooping, setIsLooping] = useState(false)
  const [loopStart, setLoopStart] = useState(0)
  const [loopEnd, setLoopEnd] = useState(0)
  const [isDraggingPlayhead, setIsDraggingPlayhead] = useState(false)
  const isPlayingRef = useRef(false)

  // Tracks
  const [tracks, setTracks] = useState<any[]>([])

  // FX State
  const [fxEnabled, setFxEnabled] = useState({
    reverb: false,
    delay: false,
    eq: false,
    compression: false,
    chorus: false,
    denoise: false,
    freshAir: false,
    saturation: false,
    gain: false,
    voiceChanger: false,
    deesser: false,
    autoLeveling: false,
    dereverb: false,
  })

  // Presets
  const [presets, setPresets] = useState<any[]>([])
  const [presetName, setPresetName] = useState('')
  const [showPresetDialog, setShowPresetDialog] = useState(false)
  const [showPresetsList, setShowPresetsList] = useState(false)

  // AI Features
  const [aiDenoiseEnabled, setAiDenoiseEnabled] = useState(false)
  const [aiMixingPreset, setAiMixingPreset] = useState<string | null>(null)
  const [isAnalyzingAudio, setIsAnalyzingAudio] = useState(false)
  const [auphonicOptions, setAuphonicOptions] = useState({
    denoise: true,
    denoiseMethod: 'speech_isolation' as 'speech_isolation' | 'dynamic' | 'classic',
    denoiseAmount: 0, // 0 = auto max
    deverb: true,
    dehum: true,
    filtering: true,
    hipfilter: true,
    leveler: false,
    normloudness: false,
    loudnessTarget: -16,
    cutSilence: false,
  })

  const applyAiMixingPreset = async (presetType: 'voice' | 'music' | 'podcast' | 'cinematic') => {
    setIsAnalyzingAudio(true)
    try {
      // Simulate AI analysis (in production, this would call an AI API)
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Apply preset based on type
      const presets = {
        voice: {
          eq: [
            { low: -5, mid: 3, high: 5, enabled: true },
            { low: 0, mid: 0, high: 0, enabled: false },
            { low: 0, mid: 0, high: 0, enabled: false },
          ],
          compression: [
            { threshold: -18, ratio: 3, attack: 15, release: 120, enabled: true },
            { threshold: -12, ratio: 2, attack: 20, release: 150, enabled: false },
            { threshold: -8, ratio: 1.5, attack: 25, release: 200, enabled: false },
          ],
          denoise: { amount: 60 },
          freshAir: { frequency: 8000, gain: 4, q: 1 },
          deesser: { threshold: -30, ratio: 3, frequency: 5000, amount: 50 },
          autoLeveling: { targetLevel: -18, threshold: -24, ratio: 2 },
          dereverb: { amount: 30, frequency: 500 },
        },
        music: {
          eq: [
            { low: 3, mid: 0, high: 3, enabled: true },
            { low: 0, mid: 0, high: 0, enabled: false },
            { low: 0, mid: 0, high: 0, enabled: false },
          ],
          compression: [
            { threshold: -12, ratio: 2, attack: 20, release: 150, enabled: true },
            { threshold: -8, ratio: 1.5, attack: 30, release: 200, enabled: false },
            { threshold: -5, ratio: 1.2, attack: 40, release: 250, enabled: false },
          ],
          denoise: { amount: 20 },
          freshAir: { frequency: 10000, gain: 3, q: 1 },
          deesser: { threshold: -40, ratio: 2, frequency: 6000, amount: 30 },
          autoLeveling: { targetLevel: -12, threshold: -18, ratio: 1.5 },
          dereverb: { amount: 20, frequency: 300 },
        },
        podcast: {
          eq: [
            { low: -3, mid: 2, high: 3, enabled: true },
            { low: 0, mid: 0, high: 0, enabled: false },
            { low: 0, mid: 0, high: 0, enabled: false },
          ],
          compression: [
            { threshold: -20, ratio: 4, attack: 10, release: 100, enabled: true },
            { threshold: -15, ratio: 2, attack: 15, release: 120, enabled: false },
            { threshold: -10, ratio: 1.5, attack: 20, release: 150, enabled: false },
          ],
          denoise: { amount: 50 },
          freshAir: { frequency: 8000, gain: 3, q: 1 },
          deesser: { threshold: -35, ratio: 2.5, frequency: 5500, amount: 40 },
          autoLeveling: { targetLevel: -16, threshold: -22, ratio: 2 },
          dereverb: { amount: 25, frequency: 400 },
        },
        cinematic: {
          eq: [
            { low: 4, mid: 0, high: 4, enabled: true },
            { low: 0, mid: 0, high: 0, enabled: false },
            { low: 0, mid: 0, high: 0, enabled: false },
          ],
          compression: [
            { threshold: -15, ratio: 2.5, attack: 20, release: 150, enabled: true },
            { threshold: -10, ratio: 1.8, attack: 25, release: 180, enabled: false },
            { threshold: -6, ratio: 1.3, attack: 30, release: 200, enabled: false },
          ],
          denoise: { amount: 30 },
          freshAir: { frequency: 10000, gain: 5, q: 1 },
          deesser: { threshold: -25, ratio: 2, frequency: 4000, amount: 35 },
          autoLeveling: { targetLevel: -14, threshold: -20, ratio: 1.8 },
          dereverb: { amount: 20, frequency: 350 },
        },
      }

      const preset = presets[presetType]
      setFxParams({
        ...fxParams,
        eq: preset.eq,
        compression: preset.compression,
        denoise: preset.denoise,
        freshAir: preset.freshAir,
        deesser: preset.deesser,
        autoLeveling: preset.autoLeveling,
        dereverb: preset.dereverb,
      })
      setFxEnabled({
        ...fxEnabled,
        eq: true,
        compression: true,
        denoise: true,
        freshAir: true,
        deesser: true,
        autoLeveling: true,
        dereverb: true,
      })

      setAiMixingPreset(presetType)
      alert(`AI ${presetType} preset applied!`)
    } catch (error) {
      alert('Failed to apply AI preset')
    } finally {
      setIsAnalyzingAudio(false)
    }
  }

  const [fxParams, setFxParams] = useState({
    reverb: { decay: 1.5, wet: 0.3, preDelay: 0.02 },
    delay: { time: 0.3, feedback: 0.4, wet: 0.3 },
    eq: [
      // EQ 1 - Low, Mid, High (increased range for more power)
      { low: 0, mid: 0, high: 0, enabled: true },
      // EQ 2 - Low, Mid, High
      { low: 0, mid: 0, high: 0, enabled: false },
      // EQ 3 - Low, Mid, High
      { low: 0, mid: 0, high: 0, enabled: false },
    ],
    compression: [
      { threshold: -20, ratio: 4, attack: 10, release: 100, enabled: true },
      { threshold: -15, ratio: 2, attack: 20, release: 150, enabled: false },
      { threshold: -10, ratio: 1.5, attack: 30, release: 200, enabled: false },
    ],
    chorus: { rate: 1.5, depth: 0.5, wet: 0.3 },
    denoise: { amount: 50 },
    freshAir: { frequency: 8000, gain: 6, q: 1 },
    saturation: { drive: 1, output: 1, mix: 0.5 },
    gain: { value: 0 },
    voiceChanger: { type: 'none', subtype: 'none', pitch: 0, formant: 0, modulationRate: 0, modulationDepth: 0 },
    deesser: { threshold: -30, ratio: 3, frequency: 5000, amount: 50 },
    autoLeveling: { targetLevel: -18, threshold: -24, ratio: 2 },
    dereverb: { amount: 50, frequency: 500 },
  })

  useEffect(() => {
    loadRecordings()
    loadPresets()
    initAudioContext()
  }, [statusFilter])

  // Sync ref with state
  useEffect(() => {
    isPlayingRef.current = isPlaying
  }, [isPlaying])

  // Handle canvas resize
  useEffect(() => {
    const canvas = waveformCanvasRef.current
    if (!canvas || !audioBufferRef.current) return

    const handleResize = () => {
      drawStaticWaveform(audioBufferRef.current)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [audioBufferRef.current])

  const loadRecordings = async () => {
    setIsLoadingRecordings(true)
    
    // Load productions
    const { data: prods } = await supabase
      .from('voice_productions')
      .select('*')
      .order('created_at', { ascending: false })
    setProductions(prods || [])

    let query = supabase
      .from('voice_recording_takes')
      .select('*, dialogue_line:voice_dialogue_lines(*, character:voice_characters(*), scene:voice_scenes(*), episode:voice_episodes(*), video_clip:voice_video_clips(*)), volunteer:voice_profiles(*), assets:voice_recording_assets(*)')
      .order('created_at', { ascending: false })

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter)
    }

    const { data, error } = await query

    if (!error) {
      console.log('Recordings loaded:', data?.length)
      
      // Fetch production data separately and merge
      const productionIds = [...new Set((data || []).map(r => r.dialogue_line?.episode?.production_id).filter(Boolean))]
      let productionsMap: any = {}
      if (productionIds.length > 0) {
        const { data: prods } = await supabase
          .from('voice_productions')
          .select('*')
          .in('id', productionIds)
        productionsMap = (prods || []).reduce((acc: any, p: any) => ({ ...acc, [p.id]: p }), {})
      }

      // Add audio_url from assets or extracted_file_path and merge production data
      const recordingsWithAudio = (data || []).map(recording => {
        const asset = recording.assets?.find((a: any) => a.asset_type === 'original' || a.asset_type === 'extracted')
        const dialogueLine = recording.dialogue_line
        // Use reference_video_url from recording take, then fallback to scene video_url
        const videoUrl = recording.reference_video_url || dialogueLine?.scene?.video_url
        
        return {
          ...recording,
          dialogue_line: {
            ...dialogueLine,
            episode: {
              ...dialogueLine?.episode,
              production: productionsMap[dialogueLine?.episode?.production_id] || null
            },
            video_clip: videoUrl ? { video_url: videoUrl } : null
          },
          audio_url: asset?.file_path || recording.extracted_file_path || recording.original_file_path
        }
      })
      setRecordings(recordingsWithAudio)
    } else {
      console.error('Error loading recordings:', error)
    }
    setIsLoadingRecordings(false)
  }

  // Group recordings hierarchically
  const groupedRecordings = () => {
    const filtered = selectedProduction === 'all' 
      ? recordings 
      : recordings.filter(r => r.dialogue_line?.episode?.production_id === selectedProduction)

    const searchFiltered = searchQuery 
      ? filtered.filter(r => 
          r.dialogue_line?.character?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.dialogue_line?.episode?.title?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : filtered

    const grouped: any = {}

    searchFiltered.forEach(recording => {
      const volunteerId = recording.volunteer_id
      const volunteerName = recording.volunteer?.full_name || 'Unknown'
      const productionId = recording.dialogue_line?.episode?.production_id
      const productionName = recording.dialogue_line?.episode?.production?.title || 'Unknown'
      const episodeId = recording.dialogue_line?.episode_id
      const episodeName = recording.dialogue_line?.episode?.title || 'Unknown'
      const sceneId = recording.dialogue_line?.scene_id
      const sceneName = recording.dialogue_line?.scene?.name || recording.dialogue_line?.scene?.scene_number || 'Unknown'

      if (!grouped[productionId]) {
        grouped[productionId] = { name: productionName, volunteers: {} }
      }
      if (!grouped[productionId].volunteers[volunteerId]) {
        grouped[productionId].volunteers[volunteerId] = { name: volunteerName, episodes: {} }
      }
      if (!grouped[productionId].volunteers[volunteerId].episodes[episodeId]) {
        grouped[productionId].volunteers[volunteerId].episodes[episodeId] = { name: episodeName, scenes: {} }
      }
      if (!grouped[productionId].volunteers[volunteerId].episodes[episodeId].scenes[sceneId]) {
        grouped[productionId].volunteers[volunteerId].episodes[episodeId].scenes[sceneId] = { name: sceneName, recordings: [] }
      }

      grouped[productionId].volunteers[volunteerId].episodes[episodeId].scenes[sceneId].recordings.push(recording)
    })

    return grouped
  }

  const toggleVolunteer = (volunteerId: string) => {
    const newExpanded = new Set(expandedVolunteers)
    if (newExpanded.has(volunteerId)) {
      newExpanded.delete(volunteerId)
    } else {
      newExpanded.add(volunteerId)
    }
    setExpandedVolunteers(newExpanded)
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

  const toggleVideo = (recordingId: string) => {
    const newExpanded = new Set(expandedVideos)
    if (newExpanded.has(recordingId)) {
      newExpanded.delete(recordingId)
    } else {
      newExpanded.add(recordingId)
    }
    setExpandedVideos(newExpanded)
  }

  const isYouTubeUrl = (url: string) => {
    return url.includes('youtube.com') || url.includes('youtu.be')
  }

  const getYouTubeEmbedUrl = (url: string) => {
    const videoId = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)?.[1]
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const loadPresets = async () => {
    const { data, error } = await supabase
      .from('voice_mixing_presets')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setPresets(data)
    }
  }

  const savePreset = async () => {
    if (!presetName.trim()) return

    // Clean up the data to avoid circular references and non-serializable data
    const cleanFxParams = JSON.parse(JSON.stringify(fxParams))
    const cleanFxEnabled = JSON.parse(JSON.stringify(fxEnabled))

    const { data, error } = await supabase
      .from('voice_mixing_presets')
      .insert({
        name: presetName,
        fx_params: cleanFxParams,
        fx_enabled: cleanFxEnabled,
      })
      .select()
      .single()

    if (!error && data) {
      setPresets([data, ...presets])
      setPresetName('')
      setShowPresetDialog(false)
      alert('Preset saved successfully!')
    } else {
      console.error('Preset save error:', error)
      alert(`Failed to save preset: ${error?.message || 'Unknown error'}`)
    }
  }

  const loadPreset = async (presetId: string) => {
    const preset = presets.find(p => p.id === presetId)
    if (preset) {
      setFxParams(preset.fx_params)
      setFxEnabled(preset.fx_enabled)
      setShowPresetsList(false)
      alert(`Preset "${preset.name}" loaded!`)
    }
  }

  const deletePreset = async (presetId: string) => {
    const { error } = await supabase
      .from('voice_mixing_presets')
      .delete()
      .eq('id', presetId)

    if (!error) {
      setPresets(presets.filter(p => p.id !== presetId))
    }
  }

  const exportPreset = () => {
    const presetData = {
      fxParams,
      fxEnabled,
      version: '1.0',
      exportedAt: new Date().toISOString(),
    }
    const json = JSON.stringify(presetData, null, 2)
    navigator.clipboard.writeText(json)
    alert('Preset copied to clipboard!')
  }

  const importPreset = () => {
    const json = prompt('Paste preset JSON:')
    if (!json) return

    try {
      const presetData = JSON.parse(json)
      if (presetData.fxParams && presetData.fxEnabled) {
        setFxParams(presetData.fxParams)
        setFxEnabled(presetData.fxEnabled)
        alert('Preset imported successfully!')
      } else {
        alert('Invalid preset format')
      }
    } catch (e) {
      alert('Failed to parse preset JSON')
    }
  }

  const initAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    return audioContextRef.current
  }

  const createReverbImpulse = (duration: number, decay: number) => {
    const ctx = initAudioContext()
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
    // Create master gain
    const masterGain = ctx.createGain()
    masterGain.gain.value = masterVolume
    masterGainRef.current = masterGain

    // Create analyser for visualization (only for realtime context)
    if (ctx instanceof AudioContext) {
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      analyserRef.current = analyser
    }

    // Create effect nodes
    let lastNode: AudioNode = source

    // Apply track volume if a track is selected
    if (tracks.length > 0) {
      const trackVolume = tracks[0].volume
      const trackGain = ctx.createGain()
      trackGain.gain.value = trackVolume
      lastNode.connect(trackGain)
      lastNode = trackGain
    }

    // Apply track pan if a track is selected
    if (tracks.length > 0) {
      const trackPan = tracks[0].pan
      const panner = ctx.createStereoPanner()
      panner.pan.value = trackPan
      lastNode.connect(panner)
      lastNode = panner
    }

    // Denoise (Advanced multi-stage noise reduction)
    if (fxEnabled.denoise) {
      const amount = fxParams.denoise.amount / 100

      // Stage 1: High-pass filter for low-frequency rumble
      const highPass = ctx.createBiquadFilter()
      highPass.type = 'highpass'
      highPass.frequency.value = 80 + amount * 120 // 80-200Hz
      highPass.Q.value = 0.5
      denoiseHighPassRef.current = highPass

      // Stage 2: Low-pass filter for high-frequency hiss
      const lowPass = ctx.createBiquadFilter()
      lowPass.type = 'lowpass'
      lowPass.frequency.value = 8000 + amount * 4000 // 8000-12000Hz
      lowPass.Q.value = 0.5
      denoiseLowPassRef.current = lowPass

      // Stage 3: Notch filter for electrical hum (50/60Hz)
      const notch = ctx.createBiquadFilter()
      notch.type = 'notch'
      notch.frequency.value = 60 // 60Hz hum (common in US)
      notch.Q.value = 5 + amount * 10 // 5-15 Q
      denoiseNotchRef.current = notch

      // Stage 4: Band-pass filter to focus on voice frequencies
      const bandPass = ctx.createBiquadFilter()
      bandPass.type = 'bandpass'
      bandPass.frequency.value = 1000 // Center frequency
      bandPass.Q.value = 0.7
      denoiseBandPassRef.current = bandPass

      // Stage 5: Noise gate (compressor with high threshold)
      const gate = ctx.createDynamicsCompressor()
      gate.threshold.value = -40 + amount * 30 // -40 to -10
      gate.ratio.value = 8 + amount * 12 // 8-20
      gate.attack.value = 0.003
      gate.release.value = 0.08
      gate.knee.value = 4
      denoiseGateRef.current = gate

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
      freshAirNodeRef.current = freshAir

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
      saturationNodeRef.current = saturation

      const saturationMix = ctx.createGain()
      saturationMix.gain.value = fxParams.saturation.mix
      saturationMixNodeRef.current = saturationMix

      const saturationDry = ctx.createGain()
      saturationDry.gain.value = 1 - fxParams.saturation.mix
      saturationDryNodeRef.current = saturationDry

      const saturationOutput = ctx.createGain()
      saturationOutput.gain.value = fxParams.saturation.output

      lastNode.connect(saturationDry)
      lastNode.connect(saturation)
      saturation.connect(saturationMix)
      saturationDry.connect(saturationOutput)
      saturationMix.connect(saturationOutput)
      lastNode = saturationOutput
    }

    // Multi-band EQ (3 instances of 3-band EQ) - More powerful
    if (fxEnabled.eq) {
      const eqGroups: BiquadFilterNode[][] = []
      eqNodesRef.current = eqGroups

      for (const eqGroup of fxParams.eq) {
        if (eqGroup.enabled) {
          const eqBands: BiquadFilterNode[] = []

          // Low shelf - wider frequency range, more Q
          const eqLow = ctx.createBiquadFilter()
          eqLow.type = 'lowshelf'
          eqLow.frequency.value = 200
          eqLow.gain.value = eqGroup.low
          eqLow.Q.value = 0.7
          eqBands.push(eqLow)

          // Mid peaking - more aggressive Q for stronger effect
          const eqMid = ctx.createBiquadFilter()
          eqMid.type = 'peaking'
          eqMid.frequency.value = 1500
          eqMid.gain.value = eqGroup.mid
          eqMid.Q.value = 1.5
          eqBands.push(eqMid)

          // High shelf - higher frequency, more Q
          const eqHigh = ctx.createBiquadFilter()
          eqHigh.type = 'highshelf'
          eqHigh.frequency.value = 5000
          eqHigh.gain.value = eqGroup.high
          eqHigh.Q.value = 0.7
          eqBands.push(eqHigh)

          eqGroups.push(eqBands)

          lastNode.connect(eqLow)
          eqLow.connect(eqMid)
          eqMid.connect(eqHigh)
          lastNode = eqHigh
        }
      }
    }

    // Multi-band Compression
    if (fxEnabled.compression) {
      const compressors: DynamicsCompressorNode[] = []
      compressorNodesRef.current = compressors

      for (const comp of fxParams.compression) {
        if (comp.enabled) {
          const compressor = ctx.createDynamicsCompressor()
          compressor.threshold.value = comp.threshold
          compressor.ratio.value = comp.ratio
          compressor.attack.value = comp.attack / 1000
          compressor.release.value = comp.release / 1000
          compressor.knee.value = 6
          compressors.push(compressor)

          lastNode.connect(compressor)
          lastNode = compressor
        }
      }
    }

    // Delay
    if (fxEnabled.delay) {
      const delay = ctx.createDelay(2)
      delay.delayTime.value = fxParams.delay.time
      delayNodeRef.current = delay

      const delayFeedback = ctx.createGain()
      delayFeedback.gain.value = fxParams.delay.feedback
      delayFeedbackNodeRef.current = delayFeedback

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
      reverbNodeRef.current = reverb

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
      gainNodeRef.current = gain

      lastNode.connect(gain)
      lastNode = gain
    }

    // De-esser
    if (fxEnabled.deesser) {
      const deesserLow = ctx.createBiquadFilter()
      deesserLow.type = 'lowpass'
      deesserLow.frequency.value = fxParams.deesser.frequency
      deesserLowRef.current = deesserLow

      const deesserHigh = ctx.createBiquadFilter()
      deesserHigh.type = 'highpass'
      deesserHigh.frequency.value = fxParams.deesser.frequency
      deesserHighRef.current = deesserHigh

      const deesserCompressor = ctx.createDynamicsCompressor()
      deesserCompressor.threshold.value = fxParams.deesser.threshold
      deesserCompressor.ratio.value = fxParams.deesser.ratio
      deesserCompressor.attack.value = 0.001
      deesserCompressor.release.value = 0.05
      deesserCompressor.knee.value = 0
      deesserCompressorRef.current = deesserCompressor

      const deesserGain = ctx.createGain()
      deesserGain.gain.value = fxParams.deesser.amount / 100
      deesserGainRef.current = deesserGain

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
      autoLevelerRef.current = autoLeveler

      lastNode.connect(autoLeveler)
      lastNode = autoLeveler
    }

    // De-reverb
    if (fxEnabled.dereverb) {
      const dereverbFilter = ctx.createBiquadFilter()
      dereverbFilter.type = 'highpass'
      dereverbFilter.frequency.value = fxParams.dereverb.frequency
      dereverbFilter.Q.value = 1
      dereverbFilterRef.current = dereverbFilter

      const dereverbGain = ctx.createGain()
      dereverbGain.gain.value = fxParams.dereverb.amount / 100

      lastNode.connect(dereverbFilter)
      dereverbFilter.connect(dereverbGain)
      lastNode = dereverbGain
    }

    // Voice Changer
    if (fxEnabled.voiceChanger && fxParams.voiceChanger.type !== 'none' && audioBufferRef.current) {
      const type = fxParams.voiceChanger.type
      const subtype = fxParams.voiceChanger.subtype
      
      if (type === 'male') {
        // Male voice with age ranges - use detune + formant filtering
        let detune = -400
        let formantFreq = 300
        let formantGain = -3
        let lowShelfFreq = 200
        let lowShelfGain = -2
        
        if (subtype === 'young') {
          detune = -200
          formantFreq = 400
          formantGain = -1
          lowShelfFreq = 250
          lowShelfGain = -1
        } else if (subtype === 'middle') {
          detune = -400
          formantFreq = 300
          formantGain = -3
          lowShelfFreq = 200
          lowShelfGain = -2
        } else if (subtype === 'elderly') {
          detune = -600
          formantFreq = 250
          formantGain = -5
          lowShelfFreq = 150
          lowShelfGain = -4
        }
        
        // Apply detune to source (keeps speed at 1.0)
        if (audioSourceRef.current) {
          audioSourceRef.current.detune.value = detune
          audioSourceRef.current.playbackRate.value = 1.0
        }
        
        // Low shelf to reduce high frequencies
        const lowShelf = ctx.createBiquadFilter()
        lowShelf.type = 'lowshelf'
        lowShelf.frequency.value = lowShelfFreq
        lowShelf.gain.value = lowShelfGain
        lowShelf.Q.value = 0.5
        
        // Peaking filter for formant adjustment
        const formant = ctx.createBiquadFilter()
        formant.type = 'peaking'
        formant.frequency.value = formantFreq
        formant.gain.value = formantGain
        formant.Q.value = 1
        voiceChangerFormantRef.current = formant
        
        lastNode.connect(lowShelf)
        lowShelf.connect(formant)
        lastNode = formant
      } else if (type === 'female') {
        // Female voice with age ranges - use detune + formant filtering
        let detune = 300
        let formantFreq = 1500
        let formantGain = 3
        let highShelfFreq = 3000
        let highShelfGain = 2
        
        if (subtype === 'young') {
          detune = 400
          formantFreq = 2000
          formantGain = 4
          highShelfFreq = 4000
          highShelfGain = 3
        } else if (subtype === 'middle') {
          detune = 300
          formantFreq = 1500
          formantGain = 3
          highShelfFreq = 3000
          highShelfGain = 2
        } else if (subtype === 'elderly') {
          detune = 200
          formantFreq = 1200
          formantGain = 2
          highShelfFreq = 2500
          highShelfGain = 1
        }
        
        // Apply detune to source (keeps speed at 1.0)
        if (audioSourceRef.current) {
          audioSourceRef.current.detune.value = detune
          audioSourceRef.current.playbackRate.value = 1.0
        }
        
        // High shelf to boost high frequencies
        const highShelf = ctx.createBiquadFilter()
        highShelf.type = 'highshelf'
        highShelf.frequency.value = highShelfFreq
        highShelf.gain.value = highShelfGain
        highShelf.Q.value = 0.5
        
        // Peaking filter for formant adjustment
        const formant = ctx.createBiquadFilter()
        formant.type = 'peaking'
        formant.frequency.value = formantFreq
        formant.gain.value = formantGain
        formant.Q.value = 1
        voiceChangerFormantRef.current = formant
        
        lastNode.connect(highShelf)
        highShelf.connect(formant)
        lastNode = formant
      } else if (type === 'child') {
        // Child voice with age ranges - use detune + formant filtering
        let detune = 700
        let formantFreq = 3000
        let formantGain = 5
        let highShelfFreq = 5000
        let highShelfGain = 4
        
        if (subtype === 'toddler') {
          detune = 900
          formantFreq = 4000
          formantGain = 7
          highShelfFreq = 6000
          highShelfGain = 6
        } else if (subtype === 'child') {
          detune = 700
          formantFreq = 3000
          formantGain = 5
          highShelfFreq = 5000
          highShelfGain = 4
        } else if (subtype === 'teen') {
          detune = 400
          formantFreq = 2000
          formantGain = 3
          highShelfFreq = 4000
          highShelfGain = 2
        }
        
        // Apply detune to source (keeps speed at 1.0)
        if (audioSourceRef.current) {
          audioSourceRef.current.detune.value = detune
          audioSourceRef.current.playbackRate.value = 1.0
        }
        
        // High shelf to boost high frequencies significantly
        const highShelf = ctx.createBiquadFilter()
        highShelf.type = 'highshelf'
        highShelf.frequency.value = highShelfFreq
        highShelf.gain.value = highShelfGain
        highShelf.Q.value = 0.5
        
        // Peaking filter for formant adjustment
        const formant = ctx.createBiquadFilter()
        formant.type = 'peaking'
        formant.frequency.value = formantFreq
        formant.gain.value = formantGain
        formant.Q.value = 1
        voiceChangerFormantRef.current = formant
        
        lastNode.connect(highShelf)
        highShelf.connect(formant)
        lastNode = formant
      } else if (type === 'robotic') {
        // Ring modulation - use sine wave for cleaner sound
        const modulator = ctx.createOscillator()
        modulator.type = 'sine'
        modulator.frequency.value = fxParams.voiceChanger.modulationRate || 30
        voiceChangerModulatorRef.current = modulator
        
        const modGain = ctx.createGain()
        modGain.gain.value = fxParams.voiceChanger.modulationDepth || 200
        voiceChangerModGainRef.current = modGain
        
        const ringModulator = ctx.createGain()
        ringModulator.gain.value = 0.3 // Lower gain to reduce noise
        
        modulator.connect(modGain)
        modGain.connect(ringModulator.gain)
        modulator.start()
        
        lastNode.connect(ringModulator)
        lastNode = ringModulator
      } else if (type === 'harmony') {
        // Harmony - use pitch shift instead of multiple sources
        const pitchShift = ctx.createBiquadFilter()
        pitchShift.type = 'peaking'
        pitchShift.frequency.value = 1000
        pitchShift.gain.value = 3
        pitchShift.Q.value = 2
        
        lastNode.connect(pitchShift)
        lastNode = pitchShift
      }
    }

    // Connect to master gain and analyser (analyser only for realtime context)
    lastNode.connect(masterGain)
    if (analyserRef.current) {
      masterGain.connect(analyserRef.current)
      analyserRef.current.connect(ctx.destination)
    } else {
      masterGain.connect(ctx.destination)
    }
  }

  const handlePlayPause = async () => {
    const ctx = initAudioContext()
    
    if (isPlaying) {
      audioSourceRef.current?.stop()
      setIsPlaying(false)
      isPlayingRef.current = false
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    } else {
      if (!audioBufferRef.current) {
        alert('Please select an audio file first')
        return
      }

      if (ctx.state === 'suspended') {
        await ctx.resume()
      }

      // Create audio source from buffer
      const source = ctx.createBufferSource()
      source.buffer = audioBufferRef.current
      audioSourceRef.current = source

      // Set loop parameters if looping
      if (isLooping) {
        source.loop = true
        source.loopStart = loopStart
        source.loopEnd = loopEnd
      } else {
        source.loop = false
      }

      // Handle audio end
      source.onended = () => {
        // Only stop if not looping
        if (!isLooping) {
          setIsPlaying(false)
          isPlayingRef.current = false
        }
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current)
        }
      }

      // Build audio graph with effects
      buildAudioGraph(source, ctx)

      // Start playback
      const playStart = clipEnd !== null ? clipStart : currentTime
      source.start(0, playStart)
      setIsPlaying(true)
      isPlayingRef.current = true

      // Update current time continuously
      const startTime = ctx.currentTime - playStart
      const updateTime = () => {
        if (!isPlayingRef.current || !audioBufferRef.current) {
          return
        }

        const elapsed = ctx.currentTime - startTime
        setCurrentTime(elapsed)
        
        // Check for clip end
        if (clipEnd !== null && elapsed >= clipEnd) {
          audioSourceRef.current?.stop()
          setIsPlaying(false)
          isPlayingRef.current = false
          setCurrentTime(clipStart)
          return
        }
        
        // Check for end (only if not looping - native loop handles it)
        if (!isLooping && elapsed >= audioBufferRef.current.duration) {
          setIsPlaying(false)
          isPlayingRef.current = false
          setCurrentTime(0)
          return
        }
        
        animationFrameRef.current = requestAnimationFrame(updateTime)
      }
      animationFrameRef.current = requestAnimationFrame(updateTime)
    }
  }

  const handleStop = () => {
    audioSourceRef.current?.stop()
    setIsPlaying(false)
    isPlayingRef.current = false
    setCurrentTime(0)
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }
  }

  const handleSeek = (time: number) => {
    const wasPlaying = isPlaying
    if (isPlaying) {
      audioSourceRef.current?.stop()
    }
    setCurrentTime(time)
    if (wasPlaying) {
      handlePlayPause()
    }
  }

  const handleWaveformMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = waveformCanvasRef.current
    if (!canvas || !audioBufferRef.current) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const time = (x / rect.width) * audioBufferRef.current.duration

    // Check if clicking near playhead (within 10px)
    const playheadX = (currentTime / audioBufferRef.current.duration) * rect.width
    if (Math.abs(x - playheadX) < 10) {
      setIsDraggingPlayhead(true)
      return
    }

    // Check if clicking near clip edges (BandLab-style, within 15px)
    if (clipEnd !== null) {
      const clipStartX = (clipStart / audioBufferRef.current.duration) * rect.width
      const clipEndX = (clipEnd / audioBufferRef.current.duration) * rect.width
      if (Math.abs(x - clipStartX) < 15) {
        setIsDraggingTrimEdge('start')
        return
      }
      if (Math.abs(x - clipEndX) < 15) {
        setIsDraggingTrimEdge('end')
        return
      }
    }

    // Check if clicking near trim edges (within 15px)
    if (trimStart !== null) {
      const trimStartX = (trimStart / audioBufferRef.current.duration) * rect.width
      if (Math.abs(x - trimStartX) < 15) {
        setIsDraggingTrimEdge('start')
        return
      }
    }
    if (trimEnd !== null) {
      const trimEndX = (trimEnd / audioBufferRef.current.duration) * rect.width
      if (Math.abs(x - trimEndX) < 15) {
        setIsDraggingTrimEdge('end')
        return
      }
    }

    setSelectionStart(time)
    setSelectionEnd(time)
    setIsSelecting(true)
  }

  const handleWaveformMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDraggingPlayhead && audioBufferRef.current) {
      const canvas = waveformCanvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const time = (x / rect.width) * audioBufferRef.current.duration
      const wasPlaying = isPlayingRef.current
      
      if (wasPlaying) {
        audioSourceRef.current?.stop()
        isPlayingRef.current = false
      }
      setCurrentTime(Math.max(0, Math.min(time, audioBufferRef.current.duration)))
      if (wasPlaying) {
        handlePlayPause()
      }
      return
    }

    if (isDraggingTrimEdge && audioBufferRef.current) {
      const canvas = waveformCanvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const time = (x / rect.width) * audioBufferRef.current.duration
      
      // Check if dragging clip edges or trim edges
      if (clipEnd !== null) {
        if (isDraggingTrimEdge === 'start') {
          setClipStart(Math.max(0, Math.min(time, clipEnd - 0.1)))
        } else if (isDraggingTrimEdge === 'end') {
          setClipEnd(Math.max(clipStart + 0.1, Math.min(time, audioBufferRef.current.duration)))
        }
      } else {
        if (isDraggingTrimEdge === 'start') {
          setTrimStart(Math.max(0, Math.min(time, trimEnd || audioBufferRef.current.duration)))
        } else if (isDraggingTrimEdge === 'end') {
          setTrimEnd(Math.max(trimStart || 0, Math.min(time, audioBufferRef.current.duration)))
        }
      }
      return
    }

    if (!isSelecting || selectionStart === null || !audioBufferRef.current) return

    const canvas = waveformCanvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const time = (x / rect.width) * audioBufferRef.current.duration
    setSelectionEnd(time)
  }

  const handleWaveformMouseUp = () => {
    setIsSelecting(false)
    setIsDraggingPlayhead(false)
    setIsDraggingTrimEdge(null)
  }

  const handleTrim = () => {
    if (selectionStart === null || selectionEnd === null || !audioBufferRef.current) {
      alert('Select a region on the waveform first')
      return
    }

    const start = Math.min(selectionStart, selectionEnd)
    const end = Math.max(selectionStart, selectionEnd)

    // Set trim edges instead of applying immediately
    setTrimStart(start)
    setTrimEnd(end)
    setSelectionStart(null)
    setSelectionEnd(null)
  }

  const applyTrim = () => {
    if (trimStart === null || trimEnd === null || !audioBufferRef.current) {
      return
    }

    if (confirm(`Apply trim from ${formatTime(trimStart)} to ${formatTime(trimEnd)}?`)) {
      // Apply trim by setting clip edges (playback limited to this region)
      setClipStart(trimStart)
      setClipEnd(trimEnd)
      setDuration(trimEnd - trimStart)
      setCurrentTime(trimStart)
      setTrimStart(null)
      setTrimEnd(null)
      alert('Trim applied! Audio will only play within this region')
    }
  }

  const handleResetTrim = () => {
    if (audioBufferRef.current) {
      setDuration(audioBufferRef.current.duration)
      setCurrentTime(0)
      setSelectionStart(null)
      setSelectionEnd(null)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files.length === 0) return

    const file = files[0]
    if (!file.type.startsWith('audio/') && !file.name.endsWith('.mp3') && !file.name.endsWith('.wav') && !file.name.endsWith('.m4a')) {
      alert('Please drop an audio file (MP3, WAV, M4A)')
      return
    }

    const ctx = initAudioContext()
    
    try {
      const arrayBuffer = await file.arrayBuffer()
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer)
      
      audioBufferRef.current = audioBuffer
      setDuration(audioBuffer.duration)
      
      const newTrack = {
        id: Date.now(),
        name: file.name.replace(/\.[^/.]+$/, ''),
        type: 'audio',
        muted: false,
        solo: false,
        volume: 0.8,
        pan: 0,
        color: `hsl(${Math.random() * 360}, 70%, 50%)`,
        recordingId: null,
        audioUrl: null,
        audioBuffer: audioBuffer,
      }
      setTracks([...tracks, newTrack])
      setSelectedRecording(null)
      
      drawStaticWaveform(audioBuffer)
    } catch (error) {
      console.error('Error loading audio:', error)
      alert('Failed to load audio file')
    }
  }

  const startWaveformVisualization = () => {
    const canvas = waveformCanvasRef.current
    const analyser = analyserRef.current
    if (!canvas || !analyser) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw)
      
      // Draw timeline background
      ctx.fillStyle = '#1a1a2e'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw time markers
      ctx.fillStyle = '#4a4a6a'
      ctx.font = '12px monospace'
      for (let i = 0; i <= 60; i += 5) {
        const x = (i / 60) * canvas.width
        ctx.fillText(i.toString(), x, 20)
        ctx.fillRect(x, 30, 1, canvas.height - 30)
      }

      // Draw waveform visualization
      analyser.getByteTimeDomainData(dataArray)
      ctx.lineWidth = 2
      ctx.strokeStyle = '#10b981'
      ctx.beginPath()

      const sliceWidth = canvas.width / bufferLength
      let x = 0

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0
        const y = v * canvas.height / 2

        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }

        x += sliceWidth
      }

      ctx.lineTo(canvas.width, canvas.height / 2)
      ctx.stroke()

      // Draw playhead
      const playheadX = (currentTime / 60) * canvas.width
      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(playheadX, 0)
      ctx.lineTo(playheadX, canvas.height)
      ctx.stroke()
    }

    draw()
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const addTrack = async (recording: any) => {
    const audioUrl = recording.audio_url || recording.extracted_file_path || recording.original_file_path
    
    if (!audioUrl) {
      alert('No audio file available for this recording. The recording may not have been processed yet.')
      return
    }

    const ctx = initAudioContext()
    
    try {
      // Fetch and decode audio
      const response = await fetch(audioUrl)
      if (!response.ok) {
        throw new Error(`Failed to fetch audio: ${response.statusText}`)
      }
      const arrayBuffer = await response.arrayBuffer()
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer)
      
      audioBufferRef.current = audioBuffer
      setDuration(audioBuffer.duration)
      setClipEnd(audioBuffer.duration)
      
      const newTrack = {
        id: Date.now(),
        name: recording.dialogue_line?.character?.name || 'Track',
        type: 'audio',
        muted: false,
        solo: false,
        volume: 0.8,
        pan: 0,
        color: `hsl(${Math.random() * 360}, 70%, 50%)`,
        recordingId: recording.id,
        audioUrl: audioUrl,
        audioBuffer: audioBuffer,
      }
      setTracks([...tracks, newTrack])
      setSelectedRecording(recording)
      setShowAudioLibrary(false)
      
      // Draw static waveform
      drawStaticWaveform(audioBuffer)
    } catch (error) {
      console.error('Error loading audio:', error)
      alert(`Failed to load audio file: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const drawStaticWaveform = (audioBuffer: AudioBuffer) => {
    const canvas = waveformCanvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Get actual display size
    const displayWidth = canvas.offsetWidth
    const displayHeight = canvas.offsetHeight
    
    // Set canvas size for high DPI
    const dpr = window.devicePixelRatio || 1
    canvas.width = displayWidth * dpr
    canvas.height = displayHeight * dpr
    
    // Scale context
    ctx.scale(dpr, dpr)

    const data = audioBuffer.getChannelData(0)
    const step = Math.ceil(data.length / displayWidth)
    const amp = displayHeight / 2

    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(0, 0, displayWidth, displayHeight)

    // Draw time markers
    ctx.fillStyle = '#4a4a6a'
    ctx.font = '12px monospace'
    for (let i = 0; i <= audioBuffer.duration; i += 5) {
      const x = (i / audioBuffer.duration) * displayWidth
      ctx.fillText(i.toString(), x, 20)
      ctx.fillRect(x, 30, 1, displayHeight - 30)
    }

    // Draw waveform
    ctx.fillStyle = '#10b981'
    for (let i = 0; i < displayWidth; i++) {
      let min = 1.0
      let max = -1.0
      for (let j = 0; j < step; j++) {
        const datum = data[(i * step) + j]
        if (datum < min) min = datum
        if (datum > max) max = datum
      }
      ctx.fillRect(i, (1 + min) * amp, 1, Math.max(1, (max - min) * amp))
    }

    // Draw fade-in overlay
    if (fadeInDuration > 0) {
      const fadeInWidth = (fadeInDuration / audioBuffer.duration) * displayWidth
      const gradient = ctx.createLinearGradient(0, 0, fadeInWidth, 0)
      gradient.addColorStop(0, 'rgba(16, 185, 129, 0.3)')
      gradient.addColorStop(1, 'rgba(16, 185, 129, 0)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, fadeInWidth, displayHeight)
      
      // Draw fade-in label
      ctx.fillStyle = '#10b981'
      ctx.font = '11px monospace'
      ctx.fillText(`FADE IN ${fadeInDuration.toFixed(1)}s`, 10, displayHeight - 10)
    }

    // Draw fade-out overlay
    if (fadeOutDuration > 0) {
      const fadeOutWidth = (fadeOutDuration / audioBuffer.duration) * displayWidth
      const fadeOutStart = displayWidth - fadeOutWidth
      const gradient = ctx.createLinearGradient(fadeOutStart, 0, displayWidth, 0)
      gradient.addColorStop(0, 'rgba(16, 185, 129, 0)')
      gradient.addColorStop(1, 'rgba(16, 185, 129, 0.3)')
      ctx.fillStyle = gradient
      ctx.fillRect(fadeOutStart, 0, fadeOutWidth, displayHeight)
      
      // Draw fade-out label
      ctx.fillStyle = '#10b981'
      ctx.font = '11px monospace'
      ctx.fillText(`FADE OUT ${fadeOutDuration.toFixed(1)}s`, displayWidth - 150, displayHeight - 10)
    }

    // Draw selection
    if (selectionStart !== null && selectionEnd !== null) {
      const startX = (selectionStart / audioBuffer.duration) * displayWidth
      const endX = (selectionEnd / audioBuffer.duration) * displayWidth
      ctx.fillStyle = 'rgba(239, 68, 68, 0.2)'
      ctx.fillRect(startX, 0, endX - startX, displayHeight)
      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 2
      ctx.strokeRect(startX, 0, endX - startX, displayHeight)
    }

    // Draw trim edges
    if (trimStart !== null) {
      const trimStartX = (trimStart / audioBuffer.duration) * displayWidth
      ctx.fillStyle = 'rgba(16, 185, 129, 0.3)'
      ctx.fillRect(0, 0, trimStartX, displayHeight)
      ctx.strokeStyle = '#10b981'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(trimStartX, 0)
      ctx.lineTo(trimStartX, displayHeight)
      ctx.stroke()
      
      // Draw trim handle
      ctx.fillStyle = '#10b981'
      ctx.beginPath()
      ctx.arc(trimStartX, displayHeight / 2, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = '10px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('⟨', trimStartX, displayHeight / 2 + 3)
    }

    if (trimEnd !== null) {
      const trimEndX = (trimEnd / audioBuffer.duration) * displayWidth
      ctx.fillStyle = 'rgba(16, 185, 129, 0.3)'
      ctx.fillRect(trimEndX, 0, displayWidth - trimEndX, displayHeight)
      ctx.strokeStyle = '#10b981'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(trimEndX, 0)
      ctx.lineTo(trimEndX, displayHeight)
      ctx.stroke()
      
      // Draw trim handle
      ctx.fillStyle = '#10b981'
      ctx.beginPath()
      ctx.arc(trimEndX, displayHeight / 2, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = '10px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('⟩', trimEndX, displayHeight / 2 + 3)
    }

    // Draw loop region
    if (isLooping) {
      const loopStartX = (loopStart / audioBuffer.duration) * displayWidth
      const loopEndX = (loopEnd / audioBuffer.duration) * displayWidth
      ctx.fillStyle = 'rgba(16, 185, 129, 0.15)'
      ctx.fillRect(loopStartX, 0, loopEndX - loopStartX, displayHeight)
      ctx.strokeStyle = '#10b981'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.strokeRect(loopStartX, 0, loopEndX - loopStartX, displayHeight)
      ctx.setLineDash([])
      
      // Draw loop markers
      ctx.fillStyle = '#10b981'
      ctx.beginPath()
      ctx.moveTo(loopStartX, 0)
      ctx.lineTo(loopStartX - 8, 12)
      ctx.lineTo(loopStartX + 8, 12)
      ctx.closePath()
      ctx.fill()
      
      ctx.beginPath()
      ctx.moveTo(loopEndX, 0)
      ctx.lineTo(loopEndX - 8, 12)
      ctx.lineTo(loopEndX + 8, 12)
      ctx.closePath()
      ctx.fill()
    }

    // Draw clip edges (BandLab-style)
    if (clipEnd !== null) {
      const clipStartX = (clipStart / audioBuffer.duration) * displayWidth
      const clipEndX = (clipEnd / audioBuffer.duration) * displayWidth
      
      // Clip region
      ctx.fillStyle = 'rgba(59, 130, 246, 0.1)'
      ctx.fillRect(clipStartX, 0, clipEndX - clipStartX, displayHeight)
      
      // Left edge handle
      ctx.fillStyle = '#3b82f6'
      ctx.fillRect(clipStartX - 4, 0, 8, displayHeight)
      ctx.fillStyle = '#ffffff'
      ctx.font = '10px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('◀', clipStartX, displayHeight / 2 + 3)
      
      // Right edge handle
      ctx.fillStyle = '#3b82f6'
      ctx.fillRect(clipEndX - 4, 0, 8, displayHeight)
      ctx.fillStyle = '#ffffff'
      ctx.fillText('▶', clipEndX, displayHeight / 2 + 3)
    }

    // Draw playhead
    const playheadX = (currentTime / audioBuffer.duration) * displayWidth
    ctx.strokeStyle = '#ef4444'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(playheadX, 0)
    ctx.lineTo(playheadX, displayHeight)
    ctx.stroke()
  }

  // Redraw waveform continuously
  useEffect(() => {
    if (audioBufferRef.current) {
      drawStaticWaveform(audioBufferRef.current)
    }
  }, [currentTime, selectionStart, selectionEnd, fadeInDuration, fadeOutDuration, isLooping, loopStart, loopEnd, clipStart, clipEnd, trimStart, trimEnd])

  // Rebuild audio graph when effects are toggled
  useEffect(() => {
    if (isPlayingRef.current && audioBufferRef.current) {
      const wasPlaying = isPlayingRef.current
      const currentPlayTime = currentTime
      audioSourceRef.current?.stop()
      setIsPlaying(false)
      isPlayingRef.current = false
      
      setTimeout(() => {
        const ctx = initAudioContext()
        const source = ctx.createBufferSource()
        source.buffer = audioBufferRef.current
        audioSourceRef.current = source
        
        // Set loop parameters if looping
        if (isLooping) {
          source.loop = true
          source.loopStart = loopStart
          source.loopEnd = loopEnd
        }
        
        buildAudioGraph(source, ctx)
        source.start(0, currentPlayTime)
        setIsPlaying(true)
        isPlayingRef.current = true
      }, 50)
    }
  }, [fxEnabled])

  // Update EQ nodes in real-time (parameter changes)
  useEffect(() => {
    if (fxEnabled.eq && eqNodesRef.current) {
      eqNodesRef.current.forEach((eqGroup, groupIndex) => {
        if (eqGroup && fxParams.eq[groupIndex]?.enabled) {
          // Low
          if (eqGroup[0]) {
            eqGroup[0].gain.value = fxParams.eq[groupIndex].low
          }
          // Mid
          if (eqGroup[1]) {
            eqGroup[1].gain.value = fxParams.eq[groupIndex].mid
          }
          // High
          if (eqGroup[2]) {
            eqGroup[2].gain.value = fxParams.eq[groupIndex].high
          }
        }
      })
    }
  }, [fxParams.eq])

  // Update delay nodes in real-time (parameter changes)
  useEffect(() => {
    if (fxEnabled.delay && delayNodeRef.current) {
      delayNodeRef.current.delayTime.value = fxParams.delay.time
    }
    if (fxEnabled.delay && delayFeedbackNodeRef.current) {
      delayFeedbackNodeRef.current.gain.value = fxParams.delay.feedback
    }
  }, [fxParams.delay])

  // Update compressors in real-time (parameter changes)
  useEffect(() => {
    if (fxEnabled.compression && compressorNodesRef.current) {
      compressorNodesRef.current.forEach((compressor, index) => {
        if (compressor && fxParams.compression[index]?.enabled) {
          compressor.threshold.value = fxParams.compression[index].threshold
          compressor.ratio.value = fxParams.compression[index].ratio
          compressor.attack.value = fxParams.compression[index].attack / 1000
          compressor.release.value = fxParams.compression[index].release / 1000
        }
      })
    }
  }, [fxParams.compression])

  // Update master volume in real-time
  useEffect(() => {
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = masterVolume
    }
  }, [masterVolume])

  // Update denoise in real-time
  useEffect(() => {
    const amount = fxParams.denoise.amount / 100

    if (denoiseHighPassRef.current) {
      denoiseHighPassRef.current.frequency.value = 80 + amount * 120
    }
    if (denoiseLowPassRef.current) {
      denoiseLowPassRef.current.frequency.value = 8000 + amount * 4000
    }
    if (denoiseNotchRef.current) {
      denoiseNotchRef.current.frequency.value = 60
      denoiseNotchRef.current.Q.value = 5 + amount * 10
    }
    if (denoiseBandPassRef.current) {
      denoiseBandPassRef.current.frequency.value = 1000
      denoiseBandPassRef.current.Q.value = 0.7
    }
    if (denoiseGateRef.current) {
      denoiseGateRef.current.threshold.value = -40 + amount * 30
      denoiseGateRef.current.ratio.value = 8 + amount * 12
    }
  }, [fxParams.denoise.amount])

  // Update fresh air in real-time
  useEffect(() => {
    if (fxEnabled.freshAir && freshAirNodeRef.current) {
      freshAirNodeRef.current.frequency.value = fxParams.freshAir.frequency
      freshAirNodeRef.current.gain.value = fxParams.freshAir.gain
      freshAirNodeRef.current.Q.value = fxParams.freshAir.q
    }
  }, [fxParams.freshAir])

  // Update saturation in real-time
  useEffect(() => {
    if (fxEnabled.saturation && saturationNodeRef.current) {
      const drive = fxParams.saturation.drive
      const curve = new Float32Array(44100)
      for (let i = 0; i < 44100; i++) {
        const x = (i * 2) / 44100 - 1
        curve[i] = Math.tanh(x * drive)
      }
      saturationNodeRef.current.curve = curve
    }
    if (fxEnabled.saturation && saturationMixNodeRef.current) {
      saturationMixNodeRef.current.gain.value = fxParams.saturation.mix
    }
    if (fxEnabled.saturation && saturationDryNodeRef.current) {
      saturationDryNodeRef.current.gain.value = 1 - fxParams.saturation.mix
    }
  }, [fxParams.saturation])

  // Update gain in real-time
  useEffect(() => {
    if (fxEnabled.gain && gainNodeRef.current) {
      gainNodeRef.current.gain.value = Math.pow(10, fxParams.gain.value / 20)
    }
  }, [fxParams.gain])

  // Update voice changer in real-time (robotic parameters)
  useEffect(() => {
    if (fxEnabled.voiceChanger && voiceChangerModulatorRef.current) {
      voiceChangerModulatorRef.current.frequency.value = fxParams.voiceChanger.modulationRate
    }
    if (fxEnabled.voiceChanger && voiceChangerModGainRef.current) {
      voiceChangerModGainRef.current.gain.value = fxParams.voiceChanger.modulationDepth
    }
  }, [fxParams.voiceChanger.modulationRate, fxParams.voiceChanger.modulationDepth])

  const toggleMute = (id: number) => {
    setTracks(tracks.map(t => t.id === id ? { ...t, muted: !t.muted } : t))
  }

  const toggleSolo = (id: number) => {
    setTracks(tracks.map(t => t.id === id ? { ...t, solo: !t.solo } : t))
  }

  const updateTrackVolume = (id: number, volume: number) => {
    setTracks(tracks.map(t => t.id === id ? { ...t, volume } : t))
  }

  const updateTrackPan = (id: number, pan: number) => {
    setTracks(tracks.map(t => t.id === id ? { ...t, pan } : t))
  }

  // Apply track volume in real-time
  useEffect(() => {
    if (tracks.length > 0 && masterGainRef.current) {
      // Track volume is applied in buildAudioGraph, so we need to rebuild when it changes
      if (isPlayingRef.current) {
        const currentPlayTime = currentTime
        audioSourceRef.current?.stop()
        setIsPlaying(false)
        isPlayingRef.current = false
        
        setTimeout(() => {
          const ctx = initAudioContext()
          const source = ctx.createBufferSource()
          source.buffer = audioBufferRef.current
          audioSourceRef.current = source
          
          if (isLooping) {
            source.loop = true
            source.loopStart = loopStart
            source.loopEnd = loopEnd
          }
          
          buildAudioGraph(source, ctx)
          source.start(0, currentPlayTime)
          setIsPlaying(true)
          isPlayingRef.current = true
        }, 50)
      }
    }
  }, [tracks[0]?.volume])

  // Apply track pan in real-time
  useEffect(() => {
    if (tracks.length > 0 && masterGainRef.current) {
      if (isPlayingRef.current) {
        const currentPlayTime = currentTime
        audioSourceRef.current?.stop()
        setIsPlaying(false)
        isPlayingRef.current = false
        
        setTimeout(() => {
          const ctx = initAudioContext()
          const source = ctx.createBufferSource()
          source.buffer = audioBufferRef.current
          audioSourceRef.current = source
          
          if (isLooping) {
            source.loop = true
            source.loopStart = loopStart
            source.loopEnd = loopEnd
          }
          
          buildAudioGraph(source, ctx)
          source.start(0, currentPlayTime)
          setIsPlaying(true)
          isPlayingRef.current = true
        }, 50)
      }
    }
  }, [tracks[0]?.pan])

  const deleteTrack = (id: number) => {
    setTracks(tracks.filter(t => t.id !== id))
  }

  const handleSave = async () => {
    if (!audioBufferRef.current) {
      alert('No audio loaded to export')
      return
    }

    try {
      // Determine export region (use clip if set, otherwise full audio)
      const exportStart = clipEnd !== null ? clipStart : 0
      const exportEnd = clipEnd !== null ? clipEnd : audioBufferRef.current.duration
      const exportDuration = exportEnd - exportStart
      
      // Create source buffer for export region
      const sampleRate = audioBufferRef.current.sampleRate
      const startSample = Math.floor(exportStart * sampleRate)
      const endSample = Math.floor(exportEnd * sampleRate)
      const length = endSample - startSample
      
      // Create offline audio context for rendering
      const offlineCtx = new OfflineAudioContext(
        audioBufferRef.current.numberOfChannels,
        length,
        sampleRate
      )
      
      const exportBuffer = offlineCtx.createBuffer(
        audioBufferRef.current.numberOfChannels,
        length,
        sampleRate
      )
      
      // Copy data for each channel
      for (let channel = 0; channel < audioBufferRef.current.numberOfChannels; channel++) {
        const channelData = audioBufferRef.current.getChannelData(channel)
        const exportData = exportBuffer.getChannelData(channel)
        for (let i = 0; i < length; i++) {
          exportData[i] = channelData[startSample + i]
        }
      }

      // Create source buffer
      const source = offlineCtx.createBufferSource()
      source.buffer = exportBuffer

      // Build fresh audio graph for export (don't use refs from main context)
      let lastNode: AudioNode = source

      // Apply track volume if a track is selected
      if (tracks.length > 0) {
        const trackVolume = tracks[0].volume
        const trackGain = offlineCtx.createGain()
        trackGain.gain.value = trackVolume
        lastNode.connect(trackGain)
        lastNode = trackGain
      }

      // Apply track pan if a track is selected
      if (tracks.length > 0) {
        const trackPan = tracks[0].pan
        const panner = offlineCtx.createStereoPanner()
        panner.pan.value = trackPan
        lastNode.connect(panner)
        lastNode = panner
      }

      // Denoise
      if (fxEnabled.denoise) {
        const highPass = offlineCtx.createBiquadFilter()
        highPass.type = 'highpass'
        const frequency = 20 + (fxParams.denoise.amount / 100) * 480
        highPass.frequency.value = frequency
        highPass.Q.value = 0.7

        const gate = offlineCtx.createDynamicsCompressor()
        gate.threshold.value = -50 + (fxParams.denoise.amount / 100) * 40
        gate.ratio.value = 12
        gate.attack.value = 0.005
        gate.release.value = 0.1
        gate.knee.value = 6

        lastNode.connect(highPass)
        highPass.connect(gate)
        lastNode = gate
      }

      // Fresh Air
      if (fxEnabled.freshAir) {
        const freshAir = offlineCtx.createBiquadFilter()
        freshAir.type = 'highshelf'
        freshAir.frequency.value = fxParams.freshAir.frequency
        freshAir.gain.value = fxParams.freshAir.gain
        freshAir.Q.value = fxParams.freshAir.q

        lastNode.connect(freshAir)
        lastNode = freshAir
      }

      // Saturation
      if (fxEnabled.saturation) {
        const saturation = offlineCtx.createWaveShaper()
        const drive = fxParams.saturation.drive
        const curve = new Float32Array(44100)
        for (let i = 0; i < 44100; i++) {
          const x = (i * 2) / 44100 - 1
          curve[i] = Math.tanh(x * drive)
        }
        saturation.curve = curve

        const saturationMix = offlineCtx.createGain()
        saturationMix.gain.value = fxParams.saturation.mix

        const saturationDry = offlineCtx.createGain()
        saturationDry.gain.value = 1 - fxParams.saturation.mix

        const saturationOutput = offlineCtx.createGain()
        saturationOutput.gain.value = fxParams.saturation.output

        lastNode.connect(saturationDry)
        lastNode.connect(saturation)
        saturation.connect(saturationMix)
        saturationDry.connect(saturationOutput)
        saturationMix.connect(saturationOutput)
        lastNode = saturationOutput
      }

      // EQ (3 instances of 3-band) - More powerful
      if (fxEnabled.eq) {
        for (const eqGroup of fxParams.eq) {
          if (eqGroup.enabled) {
            const eqLow = offlineCtx.createBiquadFilter()
            eqLow.type = 'lowshelf'
            eqLow.frequency.value = 200
            eqLow.gain.value = eqGroup.low
            eqLow.Q.value = 0.7

            const eqMid = offlineCtx.createBiquadFilter()
            eqMid.type = 'peaking'
            eqMid.frequency.value = 1500
            eqMid.gain.value = eqGroup.mid
            eqMid.Q.value = 1.5

            const eqHigh = offlineCtx.createBiquadFilter()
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

      // Compression (3 stages)
      if (fxEnabled.compression) {
        for (const comp of fxParams.compression) {
          if (comp.enabled) {
            const compressor = offlineCtx.createDynamicsCompressor()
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
        const delay = offlineCtx.createDelay(2)
        delay.delayTime.value = fxParams.delay.time

        const delayFeedback = offlineCtx.createGain()
        delayFeedback.gain.value = fxParams.delay.feedback

        const delayWet = offlineCtx.createGain()
        delayWet.gain.value = fxParams.delay.wet

        const delayDry = offlineCtx.createGain()
        delayDry.gain.value = 1 - fxParams.delay.wet

        lastNode.connect(delay)
        delay.connect(delayFeedback)
        delayFeedback.connect(delay)

        lastNode.connect(delayDry)
        delay.connect(delayWet)

        const delayMixer = offlineCtx.createGain()
        delayDry.connect(delayMixer)
        delayWet.connect(delayMixer)
        lastNode = delayMixer
      }

      // Reverb
      if (fxEnabled.reverb) {
        const reverb = offlineCtx.createConvolver()
        const impulse = createReverbImpulse(fxParams.reverb.decay, fxParams.reverb.decay)
        reverb.buffer = impulse

        const reverbWet = offlineCtx.createGain()
        reverbWet.gain.value = fxParams.reverb.wet

        const reverbDry = offlineCtx.createGain()
        reverbDry.gain.value = 1 - fxParams.reverb.wet

        lastNode.connect(reverbDry)
        lastNode.connect(reverb)
        reverb.connect(reverbWet)

        const reverbMixer = offlineCtx.createGain()
        reverbDry.connect(reverbMixer)
        reverbWet.connect(reverbMixer)
        lastNode = reverbMixer
      }

      // Gain
      if (fxEnabled.gain) {
        const gain = offlineCtx.createGain()
        const gainValue = Math.pow(10, fxParams.gain.value / 20)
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
        const deesserLow = offlineCtx.createBiquadFilter()
        deesserLow.type = 'lowpass'
        deesserLow.frequency.value = fxParams.deesser.frequency

        const deesserHigh = offlineCtx.createBiquadFilter()
        deesserHigh.type = 'highpass'
        deesserHigh.frequency.value = fxParams.deesser.frequency

        const deesserCompressor = offlineCtx.createDynamicsCompressor()
        deesserCompressor.threshold.value = fxParams.deesser.threshold
        deesserCompressor.ratio.value = fxParams.deesser.ratio
        deesserCompressor.attack.value = 0.001
        deesserCompressor.release.value = 0.05
        deesserCompressor.knee.value = 0

        const deesserGain = offlineCtx.createGain()
        deesserGain.gain.value = fxParams.deesser.amount / 100

        // Split signal: low frequencies go through, high frequencies go through de-esser
        lastNode.connect(deesserLow)
        lastNode.connect(deesserHigh)
        deesserHigh.connect(deesserCompressor)
        deesserCompressor.connect(deesserGain)

        // Mix dry and wet
        const deesserMixer = offlineCtx.createGain()
        deesserLow.connect(deesserMixer)
        deesserGain.connect(deesserMixer)
        lastNode = deesserMixer
      }

      // Auto Leveling
      if (fxEnabled.autoLeveling) {
        const autoLeveler = offlineCtx.createDynamicsCompressor()
        autoLeveler.threshold.value = -24
        autoLeveler.ratio.value = 2
        autoLeveler.attack.value = 0.01
        autoLeveler.release.value = 0.1
        autoLeveler.knee.value = 6

        lastNode.connect(autoLeveler)
        lastNode = autoLeveler
      }

      // De-reverb
      if (fxEnabled.dereverb) {
        const dereverbFilter = offlineCtx.createBiquadFilter()
        dereverbFilter.type = 'highpass'
        dereverbFilter.frequency.value = 500
        dereverbFilter.Q.value = 1

        const dereverbGain = offlineCtx.createGain()
        dereverbGain.gain.value = 0.7

        lastNode.connect(dereverbFilter)
        dereverbFilter.connect(dereverbGain)
        lastNode = dereverbGain
      }

      // Voice Changer
      if (fxEnabled.voiceChanger && fxParams.voiceChanger.type !== 'none') {
        const type = fxParams.voiceChanger.type
        const subtype = fxParams.voiceChanger.subtype
        
        if (type === 'male') {
          let detune = -400
          let formantFreq = 300
          let formantGain = -3
          let lowShelfFreq = 200
          let lowShelfGain = -2
          
          if (subtype === 'young') {
            detune = -200
            formantFreq = 400
            formantGain = -1
            lowShelfFreq = 250
            lowShelfGain = -1
          } else if (subtype === 'middle') {
            detune = -400
            formantFreq = 300
            formantGain = -3
            lowShelfFreq = 200
            lowShelfGain = -2
          } else if (subtype === 'elderly') {
            detune = -600
            formantFreq = 250
            formantGain = -5
            lowShelfFreq = 150
            lowShelfGain = -4
          }
          
          source.detune.value = detune
          source.playbackRate.value = 1.0
          
          const lowShelf = offlineCtx.createBiquadFilter()
          lowShelf.type = 'lowshelf'
          lowShelf.frequency.value = lowShelfFreq
          lowShelf.gain.value = lowShelfGain
          lowShelf.Q.value = 0.5
          
          const formant = offlineCtx.createBiquadFilter()
          formant.type = 'peaking'
          formant.frequency.value = formantFreq
          formant.gain.value = formantGain
          formant.Q.value = 1
          
          lastNode.connect(lowShelf)
          lowShelf.connect(formant)
          lastNode = formant
        } else if (type === 'female') {
          let detune = 300
          let formantFreq = 1500
          let formantGain = 3
          let highShelfFreq = 3000
          let highShelfGain = 2
          
          if (subtype === 'young') {
            detune = 400
            formantFreq = 2000
            formantGain = 4
            highShelfFreq = 4000
            highShelfGain = 3
          } else if (subtype === 'middle') {
            detune = 300
            formantFreq = 1500
            formantGain = 3
            highShelfFreq = 3000
            highShelfGain = 2
          } else if (subtype === 'elderly') {
            detune = 200
            formantFreq = 1200
            formantGain = 2
            highShelfFreq = 2500
            highShelfGain = 1
          }
          
          source.detune.value = detune
          source.playbackRate.value = 1.0
          
          const highShelf = offlineCtx.createBiquadFilter()
          highShelf.type = 'highshelf'
          highShelf.frequency.value = highShelfFreq
          highShelf.gain.value = highShelfGain
          highShelf.Q.value = 0.5
          
          const formant = offlineCtx.createBiquadFilter()
          formant.type = 'peaking'
          formant.frequency.value = formantFreq
          formant.gain.value = formantGain
          formant.Q.value = 1
          
          lastNode.connect(highShelf)
          highShelf.connect(formant)
          lastNode = formant
        } else if (type === 'child') {
          let detune = 700
          let formantFreq = 3000
          let formantGain = 5
          let highShelfFreq = 5000
          let highShelfGain = 4
          
          if (subtype === 'toddler') {
            detune = 900
            formantFreq = 4000
            formantGain = 7
            highShelfFreq = 6000
            highShelfGain = 6
          } else if (subtype === 'child') {
            detune = 700
            formantFreq = 3000
            formantGain = 5
            highShelfFreq = 5000
            highShelfGain = 4
          } else if (subtype === 'teen') {
            detune = 400
            formantFreq = 2000
            formantGain = 3
            highShelfFreq = 4000
            highShelfGain = 2
          }
          
          source.detune.value = detune
          source.playbackRate.value = 1.0
          
          const highShelf = offlineCtx.createBiquadFilter()
          highShelf.type = 'highshelf'
          highShelf.frequency.value = highShelfFreq
          highShelf.gain.value = highShelfGain
          highShelf.Q.value = 0.5
          
          const formant = offlineCtx.createBiquadFilter()
          formant.type = 'peaking'
          formant.frequency.value = formantFreq
          formant.gain.value = formantGain
          formant.Q.value = 1
          
          lastNode.connect(highShelf)
          highShelf.connect(formant)
          lastNode = formant
        } else if (type === 'robotic') {
          const modulator = offlineCtx.createOscillator()
          modulator.type = 'sine'
          modulator.frequency.value = fxParams.voiceChanger.modulationRate || 30
          
          const modGain = offlineCtx.createGain()
          modGain.gain.value = fxParams.voiceChanger.modulationDepth || 200
          
          const ringModulator = offlineCtx.createGain()
          ringModulator.gain.value = 0.3
          
          modulator.connect(modGain)
          modGain.connect(ringModulator.gain)
          modulator.start()
          
          lastNode.connect(ringModulator)
          lastNode = ringModulator
        } else if (type === 'harmony') {
          const pitchShift = offlineCtx.createBiquadFilter()
          pitchShift.type = 'peaking'
          pitchShift.frequency.value = 1000
          pitchShift.gain.value = 3
          pitchShift.Q.value = 2
          
          lastNode.connect(pitchShift)
          lastNode = pitchShift
        }
      }

      // Master gain and destination
      const masterGain = offlineCtx.createGain()
      masterGain.gain.value = masterVolume
      lastNode.connect(masterGain)
      masterGain.connect(offlineCtx.destination)

      // Start rendering
      source.start(0)
      const renderedBuffer = await offlineCtx.startRendering()

      // Convert to WAV
      const wavBlob = audioBufferToWav(renderedBuffer)
      
      // Create download link with production/episode/scene naming
      const productionName = selectedRecording?.dialogue_line?.production?.title || 'Production'
      const episodeName = selectedRecording?.dialogue_line?.episode?.title || 'Episode'
      const sceneName = selectedRecording?.dialogue_line?.scene?.name || selectedRecording?.dialogue_line?.scene?.scene_number || 'Scene'
      const characterName = selectedRecording?.dialogue_line?.character?.name || 'Character'
      const sanitizedName = `${productionName}_${episodeName}_${sceneName}_${characterName}`.replace(/[^a-zA-Z0-9_-]/g, '_')
      
      const url = URL.createObjectURL(wavBlob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${sanitizedName}_${Date.now()}.wav`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      alert('Mix exported successfully!')
    } catch (error) {
      console.error('Export error:', error)
      alert('Failed to export mix. Please try again.')
    }
  }

  // Convert AudioBuffer to WAV format
  const audioBufferToWav = (buffer: AudioBuffer): Blob => {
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
    writeString(view, 0, 'RIFF')
    view.setUint32(4, 36 + dataLength, true)
    writeString(view, 8, 'WAVE')
    writeString(view, 12, 'fmt ')
    view.setUint32(16, 16, true)
    view.setUint16(20, format, true)
    view.setUint16(22, numChannels, true)
    view.setUint32(24, sampleRate, true)
    view.setUint32(28, sampleRate * blockAlign, true)
    view.setUint16(32, blockAlign, true)
    view.setUint16(34, bitDepth, true)
    writeString(view, 36, 'data')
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
  
  const writeString = (view: DataView, offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i))
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-emerald-400" />
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-400" />
      default:
        return <Clock className="w-4 h-4 text-yellow-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-emerald-400 bg-emerald-400/10'
      case 'rejected':
        return 'text-red-400 bg-red-400/10'
      case 'submitted':
        return 'text-blue-400 bg-blue-400/10'
      case 'under_review':
        return 'text-purple-400 bg-purple-400/10'
      default:
        return 'text-yellow-400 bg-yellow-400/10'
    }
  }

  return (
    <div className="min-h-screen bg-[#0d0d1a] text-white flex flex-col select-none">
      {/* Mobile Header */}
      <div className="h-14 bg-[#1a1a2e] border-b border-[#2a2a4a] flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
            <Music2 className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg">Voice Studio</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAudioLibrary(!showAudioLibrary)}
            className="p-2 hover:bg-[#2a2a4a] rounded-lg transition-colors"
          >
            <Layers className="w-5 h-5" />
          </button>
          <button 
            onClick={handleSave}
            className="p-2 hover:bg-[#2a2a4a] rounded-lg transition-colors"
          >
            <Save className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Audio Library Panel */}
        {showAudioLibrary && (
          <div className="absolute inset-0 z-20 bg-[#0d0d1a] flex flex-col">
            {/* Library Header */}
            <div className="p-4 bg-[#1a1a2e] border-b border-[#2a2a4a]">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-lg">Audio Library</h2>
                <button
                  onClick={() => setShowAudioLibrary(false)}
                  className="p-2 hover:bg-[#2a2a4a] rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Search */}
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by character or episode..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0d0d1a] border border-[#2a2a4a] rounded-lg pl-10 pr-4 py-2 text-sm"
                />
              </div>

              {/* Status Filter */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    statusFilter === 'all' ? 'bg-emerald-600' : 'bg-[#2a2a4a] hover:bg-[#3a3a5a]'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setStatusFilter('approved')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    statusFilter === 'approved' ? 'bg-emerald-600' : 'bg-[#2a2a4a] hover:bg-[#3a3a5a]'
                  }`}
                >
                  Approved
                </button>
                <button
                  onClick={() => setStatusFilter('draft')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    statusFilter === 'draft' ? 'bg-emerald-600' : 'bg-[#2a2a4a] hover:bg-[#3a3a5a]'
                  }`}
                >
                  Drafts
                </button>
                <button
                  onClick={() => setStatusFilter('submitted')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    statusFilter === 'submitted' ? 'bg-emerald-600' : 'bg-[#2a2a4a] hover:bg-[#3a3a5a]'
                  }`}
                >
                  Submitted
                </button>
                <button
                  onClick={() => setStatusFilter('under_review')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    statusFilter === 'under_review' ? 'bg-emerald-600' : 'bg-[#2a2a4a] hover:bg-[#3a3a5a]'
                  }`}
                >
                  Under Review
                </button>
                <button
                  onClick={() => setStatusFilter('rejected')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    statusFilter === 'rejected' ? 'bg-emerald-600' : 'bg-[#2a2a4a] hover:bg-[#3a3a5a]'
                  }`}
                >
                  Rejected
                </button>
              </div>

              {/* Production Filter */}
              <select
                value={selectedProduction}
                onChange={(e) => setSelectedProduction(e.target.value)}
                className="w-full bg-[#0d0d1a] border border-[#2a2a4a] rounded-lg px-3 py-2 text-xs sm:text-sm"
              >
                <option value="all">All Productions</option>
                {productions.map((prod) => (
                  <option key={prod.id} value={prod.id}>{prod.title}</option>
                ))}
              </select>
            </div>

            {/* Recording List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {isLoadingRecordings ? (
                <div className="text-center text-slate-400 py-8">Loading recordings...</div>
              ) : Object.keys(groupedRecordings()).length === 0 ? (
                <div className="text-center text-slate-400 py-8">No recordings found</div>
              ) : (
                Object.entries(groupedRecordings()).map(([productionId, production]: any) => (
                  <div key={productionId} className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg overflow-hidden">
                    <div className="bg-[#2a2a4a] px-3 py-2 sm:px-4 sm:py-3 flex items-center gap-2">
                      <Film className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-400" />
                      <span className="font-semibold text-xs sm:text-sm">{production.name}</span>
                    </div>
                    
                    {Object.entries(production.volunteers).map(([volunteerId, volunteer]: any) => (
                      <div key={volunteerId} className="border-t border-[#2a2a4a]">
                        <button
                          onClick={() => toggleVolunteer(volunteerId)}
                          className="w-full px-3 py-2 sm:px-4 sm:py-3 flex items-center justify-between hover:bg-[#252540] transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <User className="w-3 h-3 sm:w-4 sm:h-4 text-blue-400" />
                            <span className="font-medium text-xs sm:text-sm">{volunteer.name}</span>
                            <span className="text-xs text-slate-500">
                              ({Object.values(volunteer.episodes).reduce((acc: number, ep: any) => 
                                acc + Object.values(ep.scenes).reduce((acc2: number, sc: any) => 
                                  acc2 + sc.recordings.length, 0), 0)} recordings)
                            </span>
                          </div>
                          {expandedVolunteers.has(volunteerId) ? (
                            <ChevronDown className="w-3 h-3 sm:w-4 sm:h-4 text-slate-400" />
                          ) : (
                            <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 text-slate-400" />
                          )}
                        </button>

                        {expandedVolunteers.has(volunteerId) && (
                          <div className="px-3 pb-3 sm:px-4 sm:pb-4 space-y-2 sm:space-y-3">
                            {Object.entries(volunteer.episodes).map(([episodeId, episode]: any) => (
                              <div key={episodeId} className="bg-[#0d0d1a] rounded-lg p-2 sm:p-3">
                                <button
                                  onClick={() => toggleEpisode(episodeId)}
                                  className="w-full flex items-center justify-between mb-2 hover:bg-[#1a1a2e] transition-colors"
                                >
                                  <div className="flex items-center gap-2">
                                    <Video className="w-3 h-3 sm:w-4 sm:h-4 text-purple-400" />
                                    <span className="font-medium text-xs sm:text-sm">{episode.name}</span>
                                  </div>
                                  {expandedEpisodes.has(episodeId) ? (
                                    <ChevronDown className="w-3 h-3 sm:w-4 sm:h-4 text-slate-400" />
                                  ) : (
                                    <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 text-slate-400" />
                                  )}
                                </button>

                                {expandedEpisodes.has(episodeId) && (
                                  <div className="space-y-2 pl-3 sm:pl-4">
                                    {Object.entries(episode.scenes).map(([sceneId, scene]: any) => (
                                      <div key={sceneId} className="bg-[#1a1a2e] rounded p-2">
                                        <div className="text-xs text-slate-400 mb-2 font-medium">{scene.name}</div>
                                        {scene.recordings.map((recording: any) => {
                                          const hasAudio = recording.audio_url || recording.extracted_file_path || recording.original_file_path
                                          return (
                                            <div
                                              key={recording.id}
                                              onClick={() => addTrack(recording)}
                                              className={`bg-[#0d0d1a] border rounded p-2 sm:p-3 mb-2 transition-colors cursor-pointer ${
                                                hasAudio ? 'border-[#2a2a4a] hover:border-emerald-500' : 'border-slate-700 opacity-60'
                                              }`}
                                            >
                                              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-2 mb-2">
                                                <div className="flex-1">
                                                  <div className="flex flex-wrap items-center gap-1 sm:gap-2 mb-1">
                                                    {getStatusIcon(recording.status)}
                                                    <span className="font-medium text-xs sm:text-sm">{recording.dialogue_line?.character?.name || 'Unknown'}</span>
                                                    {!hasAudio && (
                                                      <span className="text-xs text-red-400 bg-red-400/10 px-2 py-0.5 rounded">No Audio</span>
                                                    )}
                                                    <span className="text-xs text-slate-400 bg-slate-400/10 px-2 py-0.5 rounded">
                                                      <Clock className="w-3 h-3 inline mr-1" />
                                                      {formatDateTime(recording.submitted_at || recording.created_at)}
                                                    </span>
                                                  </div>
                                                  <p className="text-xs text-slate-400 mb-1 line-clamp-2">{recording.dialogue_line?.yoruba_dialogue || 'Dialogue'}</p>
                                                </div>
                                                <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${getStatusColor(recording.status)}`}>
                                                  {recording.status.replace('_', ' ')}
                                                </span>
                                              </div>
                                              <div className="mt-2 bg-[#1a1a2e] rounded overflow-hidden">
                                                <button
                                                  onClick={() => recording.dialogue_line?.video_clip?.video_url && toggleVideo(recording.id)}
                                                  className="w-full px-2 py-1 sm:px-3 sm:py-2 flex items-center justify-between hover:bg-[#2a2a4a] transition-colors"
                                                  disabled={!recording.dialogue_line?.video_clip?.video_url}
                                                >
                                                  <div className="flex items-center gap-2">
                                                    <Video className={`w-3 h-3 sm:w-4 sm:h-4 ${recording.dialogue_line?.video_clip?.video_url ? 'text-emerald-400' : 'text-slate-500'}`} />
                                                    <span className={`text-xs sm:text-sm font-medium ${recording.dialogue_line?.video_clip?.video_url ? '' : 'text-slate-500'}`}>
                                                      Reference Video
                                                      {!recording.dialogue_line?.video_clip?.video_url && ' (Not Available)'}
                                                    </span>
                                                  </div>
                                                  {recording.dialogue_line?.video_clip?.video_url && (
                                                    <>
                                                      {expandedVideos.has(recording.id) ? (
                                                        <ChevronDown className="w-3 h-3 sm:w-4 sm:h-4 text-slate-400" />
                                                      ) : (
                                                        <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 text-slate-400" />
                                                      )}
                                                    </>
                                                  )}
                                                </button>
                                                {expandedVideos.has(recording.id) && recording.dialogue_line?.video_clip?.video_url && (
                                                  <div className="px-2 pb-2 sm:px-3 sm:pb-3">
                                                    {isYouTubeUrl(recording.dialogue_line.video_clip.video_url) ? (
                                                      <div className="aspect-video w-full rounded overflow-hidden">
                                                        <iframe
                                                          src={getYouTubeEmbedUrl(recording.dialogue_line.video_clip.video_url) || ''}
                                                          className="w-full h-full"
                                                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                          allowFullScreen
                                                        />
                                                      </div>
                                                    ) : (
                                                      <video
                                                        src={recording.dialogue_line.video_clip.video_url}
                                                        className="w-full rounded"
                                                        controls
                                                        style={{ maxHeight: '120px' }}
                                                      />
                                                    )}
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          )
                                        })}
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
                ))
              )}
            </div>
          </div>
        )}

        {/* Mixer View */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Playback Controls */}
          <div className="h-16 bg-[#1a1a2e] border-b border-[#2a2a4a] flex items-center justify-center gap-3 px-4">
            <button className="p-2 hover:bg-[#2a2a4a] rounded-lg transition-colors">
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              onClick={handlePlayPause}
              className="w-12 h-12 bg-emerald-600 hover:bg-emerald-500 rounded-full flex items-center justify-center transition-colors"
            >
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
            </button>
            <button onClick={handleStop} className="p-2 hover:bg-[#2a2a4a] rounded-lg transition-colors">
              <Square className="w-5 h-5" />
            </button>
            <button className="p-2 hover:bg-[#2a2a4a] rounded-lg transition-colors">
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          {/* Waveform Display */}
          <div 
            className={`flex-1 relative bg-[#0d0d1a] transition-colors ${isDragging ? 'bg-emerald-900/20' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <canvas
              ref={waveformCanvasRef}
              className="w-full h-full"
              style={{ 
                minHeight: '120px', 
                maxHeight: '200px', 
                cursor: isDraggingPlayhead ? 'grabbing' : isDraggingTrimEdge ? 'ew-resize' : 'default'
              }}
              onMouseDown={handleWaveformMouseDown}
              onMouseMove={handleWaveformMouseMove}
              onMouseUp={handleWaveformMouseUp}
              onMouseLeave={handleWaveformMouseUp}
            />

            {/* Trim/Fade Controls */}
            {tracks.length > 0 && (
              <div className="absolute top-2 right-2 flex items-center gap-2 bg-[#1a1a2e]/90 backdrop-blur rounded-lg p-2 flex-wrap">
                <button
                  onClick={handleTrim}
                  disabled={selectionStart === null || selectionEnd === null}
                  className="flex items-center gap-1 px-2 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:bg-[#2a2a4a] disabled:opacity-50 rounded text-xs transition-colors"
                >
                  <Scissors className="w-3 h-3" />
                  Set Trim
                </button>
                {trimStart !== null && trimEnd !== null && (
                  <>
                    <button
                      onClick={applyTrim}
                      className="flex items-center gap-1 px-2 py-1 bg-blue-600 hover:bg-blue-500 rounded text-xs transition-colors"
                    >
                      <CheckCircle className="w-3 h-3" />
                      Apply
                    </button>
                    <button
                      onClick={() => { setTrimStart(null); setTrimEnd(null); }}
                      className="flex items-center gap-1 px-2 py-1 bg-red-600 hover:bg-red-500 rounded text-xs transition-colors"
                    >
                      <X className="w-3 h-3" />
                      Cancel
                    </button>
                  </>
                )}
                <button
                  onClick={handleResetTrim}
                  className="flex items-center gap-1 px-2 py-1 bg-[#2a2a4a] hover:bg-[#3a3a5a] rounded text-xs transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
                <button
                  onClick={() => {
                    if (isLooping) {
                      // Turn off loop
                      setIsLooping(false)
                      if (audioSourceRef.current) {
                        audioSourceRef.current.loop = false
                      }
                    } else {
                      if (selectionStart !== null && selectionEnd !== null) {
                        const start = Math.min(selectionStart, selectionEnd)
                        const end = Math.max(selectionStart, selectionEnd)
                        // Allow any valid region, even small ones
                        if (end >= start && end - start >= 0.1) {
                          setLoopStart(start)
                          setLoopEnd(end)
                          setIsLooping(true)
                          setSelectionStart(null)
                          setSelectionEnd(null)
                          // Update source loop parameters if playing
                          if (audioSourceRef.current) {
                            audioSourceRef.current.loop = true
                            audioSourceRef.current.loopStart = start
                            audioSourceRef.current.loopEnd = end
                          }
                        } else {
                          alert('Loop region must be at least 0.1 seconds')
                        }
                      } else {
                        // Loop entire audio if no selection
                        if (audioBufferRef.current) {
                          setLoopStart(0)
                          setLoopEnd(audioBufferRef.current.duration)
                          setIsLooping(true)
                          // Update source loop parameters if playing
                          if (audioSourceRef.current) {
                            audioSourceRef.current.loop = true
                            audioSourceRef.current.loopStart = 0
                            audioSourceRef.current.loopEnd = audioBufferRef.current.duration
                          }
                        } else {
                          alert('Please load an audio file first')
                        }
                      }
                    }
                  }}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
                    isLooping ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-[#2a2a4a] hover:bg-[#3a3a5a]'
                  }`}
                >
                  <RotateCcw className="w-3 h-3" />
                  {isLooping ? 'Loop On' : 'Loop'}
                </button>
                {isLooping && (
                  <button
                    onClick={() => setIsLooping(false)}
                    className="flex items-center gap-1 px-2 py-1 bg-red-600 hover:bg-red-500 rounded text-xs transition-colors"
                  >
                    <X className="w-3 h-3" />
                    Clear
                  </button>
                )}
                <div className="w-px h-4 bg-[#2a2a4a]" />
                <div className="flex items-center gap-1">
                  <span className="text-xs text-slate-400">Fade In:</span>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={fadeInDuration}
                    onChange={(e) => setFadeInDuration(parseFloat(e.target.value))}
                    className="w-12 bg-[#0d0d1a] border border-[#2a2a4a] rounded px-1 py-0.5 text-xs"
                  />
                  <span className="text-xs text-slate-400">s</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-slate-400">Fade Out:</span>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={fadeOutDuration}
                    onChange={(e) => setFadeOutDuration(parseFloat(e.target.value))}
                    className="w-12 bg-[#0d0d1a] border border-[#2a2a4a] rounded px-1 py-0.5 text-xs"
                  />
                  <span className="text-xs text-slate-400">s</span>
                </div>
              </div>
            )}

            {/* Drop Zone Overlay */}
            {tracks.length === 0 && (
              <div className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity ${isDragging ? 'opacity-100' : 'opacity-50'}`}>
                <div className="text-center">
                  <div className={`w-16 h-16 bg-[#1a1a2e] border-2 border-dashed rounded-full flex items-center justify-center mx-auto mb-4 transition-colors ${isDragging ? 'border-emerald-500' : 'border-[#3a3a5a]'}`}>
                    <Upload className={`w-8 h-8 transition-colors ${isDragging ? 'text-emerald-400' : 'text-slate-400'}`} />
                  </div>
                  <p className={`text-sm mb-2 transition-colors ${isDragging ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {isDragging ? 'Drop audio file here' : 'Tap the layers icon to select audio'}
                  </p>
                  <p className="text-slate-500 text-xs">or drag and drop an audio file</p>
                </div>
              </div>
            )}

            {/* Trim Hint */}
            {tracks.length > 0 && trimStart === null && trimEnd === null && (
              <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-xs text-slate-400 pointer-events-none">
                Select region → Click "Set Trim" → Drag green edges to adjust → Click "Apply"
              </div>
            )}

            {/* Time Display */}
            <div className="absolute bottom-0 left-0 right-0 h-8 bg-[#1a1a2e]/90 border-t border-[#2a2a4a] flex items-center justify-between px-4">
              <span className="text-sm font-mono text-emerald-400">{formatTime(currentTime)}</span>
              <span className="text-sm font-mono text-slate-400">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Tracks Panel */}
          <div className="h-48 bg-[#1a1a2e] border-t border-[#2a2a4a] overflow-y-auto">
            <div className="p-3 border-b border-[#2a2a4a] flex items-center justify-between">
              <span className="font-semibold text-sm">Tracks</span>
              <button
                onClick={() => setShowAudioLibrary(true)}
                className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>

            <div className="p-3 space-y-2">
              {tracks.length === 0 ? (
                <div className="text-center text-slate-400 text-sm py-4">No tracks added</div>
              ) : (
                tracks.map((track) => (
                  <div
                    key={track.id}
                    className="bg-[#0d0d1a] border border-[#2a2a4a] rounded-lg p-3"
                    style={{ borderLeft: `4px solid ${track.color}` }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{track.name}</span>
                      <button 
                        onClick={() => deleteTrack(track.id)}
                        className="p-1 hover:bg-[#2a2a4a] rounded"
                      >
                        <Trash2 className="w-3 h-3 text-slate-400" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 mb-2">
                      <button
                        onClick={() => toggleMute(track.id)}
                        className={`w-7 h-7 rounded text-xs font-bold transition-colors ${
                          track.muted ? 'bg-yellow-600' : 'bg-[#2a2a4a] hover:bg-[#3a3a5a]'
                        }`}
                      >
                        M
                      </button>
                      <button
                        onClick={() => toggleSolo(track.id)}
                        className={`w-7 h-7 rounded text-xs font-bold transition-colors ${
                          track.solo ? 'bg-emerald-600' : 'bg-[#2a2a4a] hover:bg-[#3a3a5a]'
                        }`}
                      >
                        S
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-slate-400" />
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={track.volume}
                        onChange={(e) => updateTrackVolume(track.id, parseFloat(e.target.value))}
                        className="flex-1 accent-emerald-500"
                      />
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-slate-400">L</span>
                      <input
                        type="range"
                        min="-1"
                        max="1"
                        step="0.01"
                        value={track.pan}
                        onChange={(e) => updateTrackPan(track.id, parseFloat(e.target.value))}
                        className="flex-1 accent-emerald-500"
                      />
                      <span className="text-xs text-slate-400">R</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="h-14 bg-[#1a1a2e] border-t border-[#2a2a4a] flex items-center px-2 gap-1 overflow-x-auto sticky bottom-0">
        <button
          onClick={() => setSelectedTab('autopitch')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            selectedTab === 'autopitch' ? 'bg-emerald-600' : 'hover:bg-[#2a2a4a]'
          }`}
        >
          AutoPitch™
        </button>
        <button
          onClick={() => setSelectedTab('fx')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            selectedTab === 'fx' ? 'bg-emerald-600' : 'hover:bg-[#2a2a4a]'
          }`}
        >
          FX Effects
        </button>
        <button
          onClick={() => setSelectedTab('editor')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            selectedTab === 'editor' ? 'bg-emerald-600' : 'hover:bg-[#2a2a4a]'
          }`}
        >
          Editor
        </button>
        <button
          onClick={() => setSelectedTab('ai')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            selectedTab === 'ai' ? 'bg-purple-600' : 'hover:bg-[#2a2a4a]'
          }`}
        >
          <Sparkles className="w-4 h-4 inline mr-1" />
          AI Tools
        </button>
        <div className="w-px h-8 bg-[#2a2a4a] mx-2" />
        <button className="flex items-center gap-2 px-3 py-2 bg-[#0d0d1a] hover:bg-[#2a2a4a] rounded-lg text-sm whitespace-nowrap transition-colors">
          <Layers className="w-4 h-4" />
          Lyrics
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-[#0d0d1a] hover:bg-[#2a2a4a] rounded-lg text-sm whitespace-nowrap transition-colors">
          <Music className="w-4 h-4" />
          Sounds
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-[#0d0d1a] hover:bg-[#2a2a4a] rounded-lg text-sm whitespace-nowrap transition-colors">
          <Waves className="w-4 h-4" />
          Beats
        </button>
      </div>

      {/* FX Panel (Overlay) */}
      {selectedTab === 'fx' && (
        <div className="fixed bottom-16 left-2 right-2 lg:left-72 lg:right-4 bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-4 max-h-[70vh] overflow-y-auto shadow-2xl z-30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">FX Effects</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowPresetDialog(true)}
                className="flex items-center gap-1 px-2 py-1 bg-emerald-600 hover:bg-emerald-700 rounded text-xs"
              >
                <Save className="w-3 h-3" />
                Save Preset
              </button>
              <button
                onClick={() => setShowPresetsList(!showPresetsList)}
                className="flex items-center gap-1 px-2 py-1 bg-[#2a2a4a] hover:bg-[#3a3a5a] rounded text-xs"
              >
                <Layers className="w-3 h-3" />
                Load Preset
              </button>
              <button
                onClick={exportPreset}
                className="flex items-center gap-1 px-2 py-1 bg-[#2a2a4a] hover:bg-[#3a3a5a] rounded text-xs"
              >
                <Upload className="w-3 h-3" />
                Export
              </button>
              <button
                onClick={importPreset}
                className="flex items-center gap-1 px-2 py-1 bg-[#2a2a4a] hover:bg-[#3a3a5a] rounded text-xs"
              >
                <Download className="w-3 h-3" />
                Import
              </button>
              <button onClick={() => setSelectedTab('editor')} className="p-1 hover:bg-[#2a2a4a] rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Presets List */}
          {showPresetsList && (
            <div className="mb-4 p-3 bg-[#0d0d1a] rounded-lg border border-[#2a2a4a]">
              <h4 className="text-sm font-medium mb-2">Saved Presets</h4>
              {presets.length === 0 ? (
                <p className="text-xs text-slate-400">No presets saved yet</p>
              ) : (
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {presets.map((preset) => (
                    <div key={preset.id} className="flex items-center justify-between bg-[#1a1a2e] rounded p-2">
                      <button
                        onClick={() => loadPreset(preset.id)}
                        className="text-sm text-left flex-1 hover:text-emerald-400"
                      >
                        {preset.name}
                      </button>
                      <button
                        onClick={() => deletePreset(preset.id)}
                        className="p-1 hover:bg-red-500/20 rounded text-red-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Save Preset Dialog */}
          {showPresetDialog && (
            <div className="mb-4 p-3 bg-[#0d0d1a] rounded-lg border border-[#2a2a4a]">
              <h4 className="text-sm font-medium mb-2">Save Preset</h4>
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Preset name..."
                className="w-full px-3 py-2 bg-[#1a1a2e] border border-[#2a2a4a] rounded text-sm mb-2"
              />
              <div className="flex gap-2">
                <button
                  onClick={savePreset}
                  className="flex-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 rounded text-sm"
                >
                  Save
                </button>
                <button
                  onClick={() => setShowPresetDialog(false)}
                  className="flex-1 px-3 py-1 bg-[#2a2a4a] hover:bg-[#3a3a5a] rounded text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {/* Reverb */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.reverb ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Reverb</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, reverb: !fxEnabled.reverb })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.reverb ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.reverb ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.reverb && (
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Decay</label>
                    <input
                      type="range"
                      min="0.1"
                      max="5"
                      step="0.1"
                      value={fxParams.reverb.decay}
                      onChange={(e) => setFxParams({ ...fxParams, reverb: { ...fxParams.reverb, decay: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Wet/Dry</label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={fxParams.reverb.wet}
                      onChange={(e) => setFxParams({ ...fxParams, reverb: { ...fxParams.reverb, wet: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Delay */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.delay ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Delay</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, delay: !fxEnabled.delay })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.delay ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.delay ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.delay && (
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Time</label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={fxParams.delay.time}
                      onChange={(e) => setFxParams({ ...fxParams, delay: { ...fxParams.delay, time: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Feedback</label>
                    <input
                      type="range"
                      min="0"
                      max="0.9"
                      step="0.01"
                      value={fxParams.delay.feedback}
                      onChange={(e) => setFxParams({ ...fxParams, delay: { ...fxParams.delay, feedback: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Multi-band EQ (3 instances of 3-band) */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.eq ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">EQ (3 x Low/Mid/High)</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, eq: !fxEnabled.eq })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.eq ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.eq ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.eq && (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {fxParams.eq.map((eqGroup, groupIndex) => (
                    <div key={groupIndex} className={`border rounded p-2 ${eqGroup.enabled ? 'border-emerald-500/50' : 'border-[#2a2a4a]'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium">EQ {groupIndex + 1}</span>
                        <button
                          onClick={() => {
                            const newEq = [...fxParams.eq]
                            newEq[groupIndex].enabled = !newEq[groupIndex].enabled
                            setFxParams({ ...fxParams, eq: newEq })
                          }}
                          className={`text-xs px-2 py-0.5 rounded ${eqGroup.enabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#2a2a4a] text-slate-400'}`}
                        >
                          {eqGroup.enabled ? 'ON' : 'OFF'}
                        </button>
                      </div>
                      {eqGroup.enabled && (
                        <div className="space-y-2">
                          <div>
                            <label className="text-xs text-slate-400 block mb-1">Low</label>
                            <input
                              type="range"
                              min="-20"
                              max="20"
                              step="0.5"
                              value={eqGroup.low}
                              onChange={(e) => {
                                const newEq = [...fxParams.eq]
                                newEq[groupIndex].low = parseFloat(e.target.value)
                                setFxParams({ ...fxParams, eq: newEq })
                              }}
                              className="w-full accent-emerald-500"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-slate-400 block mb-1">Mid</label>
                            <input
                              type="range"
                              min="-20"
                              max="20"
                              step="0.5"
                              value={eqGroup.mid}
                              onChange={(e) => {
                                const newEq = [...fxParams.eq]
                                newEq[groupIndex].mid = parseFloat(e.target.value)
                                setFxParams({ ...fxParams, eq: newEq })
                              }}
                              className="w-full accent-emerald-500"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-slate-400 block mb-1">High</label>
                            <input
                              type="range"
                              min="-20"
                              max="20"
                              step="0.5"
                              value={eqGroup.high}
                              onChange={(e) => {
                                const newEq = [...fxParams.eq]
                                newEq[groupIndex].high = parseFloat(e.target.value)
                                setFxParams({ ...fxParams, eq: newEq })
                              }}
                              className="w-full accent-emerald-500"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Multi-band Compression */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.compression ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Compression (3 stages)</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, compression: !fxEnabled.compression })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.compression ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.compression ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.compression && (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {fxParams.compression.map((comp, index) => (
                    <div key={index} className={`border rounded p-2 ${comp.enabled ? 'border-emerald-500/50' : 'border-[#2a2a4a]'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium">Stage {index + 1}</span>
                        <button
                          onClick={() => {
                            const newComp = [...fxParams.compression]
                            newComp[index].enabled = !newComp[index].enabled
                            setFxParams({ ...fxParams, compression: newComp })
                          }}
                          className={`text-xs px-2 py-0.5 rounded ${comp.enabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#2a2a4a] text-slate-400'}`}
                        >
                          {comp.enabled ? 'ON' : 'OFF'}
                        </button>
                      </div>
                      {comp.enabled && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-xs text-slate-400 block mb-1">Threshold</label>
                            <input
                              type="range"
                              min="-60"
                              max="0"
                              value={comp.threshold}
                              onChange={(e) => {
                                const newComp = [...fxParams.compression]
                                newComp[index].threshold = parseFloat(e.target.value)
                                setFxParams({ ...fxParams, compression: newComp })
                              }}
                              className="w-full accent-emerald-500"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-slate-400 block mb-1">Ratio</label>
                            <input
                              type="range"
                              min="1"
                              max="20"
                              step="0.5"
                              value={comp.ratio}
                              onChange={(e) => {
                                const newComp = [...fxParams.compression]
                                newComp[index].ratio = parseFloat(e.target.value)
                                setFxParams({ ...fxParams, compression: newComp })
                              }}
                              className="w-full accent-emerald-500"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-slate-400 block mb-1">Attack (ms)</label>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={comp.attack}
                              onChange={(e) => {
                                const newComp = [...fxParams.compression]
                                newComp[index].attack = parseFloat(e.target.value)
                                setFxParams({ ...fxParams, compression: newComp })
                              }}
                              className="w-full accent-emerald-500"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-slate-400 block mb-1">Release (ms)</label>
                            <input
                              type="range"
                              min="10"
                              max="500"
                              value={comp.release}
                              onChange={(e) => {
                                const newComp = [...fxParams.compression]
                                newComp[index].release = parseFloat(e.target.value)
                                setFxParams({ ...fxParams, compression: newComp })
                              }}
                              className="w-full accent-emerald-500"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Chorus */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.chorus ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Chorus</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, chorus: !fxEnabled.chorus })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.chorus ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.chorus ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.chorus && (
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Rate</label>
                    <input
                      type="range"
                      min="0.1"
                      max="10"
                      step="0.1"
                      value={fxParams.chorus.rate}
                      onChange={(e) => setFxParams({ ...fxParams, chorus: { ...fxParams.chorus, rate: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Depth</label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={fxParams.chorus.depth}
                      onChange={(e) => setFxParams({ ...fxParams, chorus: { ...fxParams.chorus, depth: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Denoise */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.denoise ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Denoise</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, denoise: !fxEnabled.denoise })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.denoise ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.denoise ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.denoise && (
                <div className="space-y-3">
                  <div className="text-xs text-emerald-400 bg-emerald-500/10 p-2 rounded">
                    <Sparkles className="w-3 h-3 inline mr-1" />
                    Real-time 5-stage noise reduction: High-pass, Low-pass, Notch, Band-pass, Gate
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Amount</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={fxParams.denoise.amount}
                      onChange={(e) => setFxParams({ ...fxParams, denoise: { ...fxParams.denoise, amount: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                    <div className="text-xs text-slate-500 mt-1">{Math.round(fxParams.denoise.amount)}%</div>
                  </div>
                </div>
              )}
            </div>

            {/* De-esser */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.deesser ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">De-esser</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, deesser: !fxEnabled.deesser })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.deesser ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.deesser ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.deesser && (
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Threshold (dB)</label>
                    <input
                      type="range"
                      min="-60"
                      max="0"
                      value={fxParams.deesser.threshold}
                      onChange={(e) => setFxParams({ ...fxParams, deesser: { ...fxParams.deesser, threshold: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Frequency (Hz)</label>
                    <input
                      type="range"
                      min="2000"
                      max="10000"
                      value={fxParams.deesser.frequency}
                      onChange={(e) => setFxParams({ ...fxParams, deesser: { ...fxParams.deesser, frequency: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Amount</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={fxParams.deesser.amount}
                      onChange={(e) => setFxParams({ ...fxParams, deesser: { ...fxParams.deesser, amount: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Auto Leveling */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.autoLeveling ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Auto Leveling</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, autoLeveling: !fxEnabled.autoLeveling })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.autoLeveling ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.autoLeveling ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.autoLeveling && (
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Target Level (dB)</label>
                    <input
                      type="range"
                      min="-30"
                      max="-6"
                      value={fxParams.autoLeveling.targetLevel}
                      onChange={(e) => setFxParams({ ...fxParams, autoLeveling: { ...fxParams.autoLeveling, targetLevel: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Threshold (dB)</label>
                    <input
                      type="range"
                      min="-40"
                      max="-12"
                      value={fxParams.autoLeveling.threshold}
                      onChange={(e) => setFxParams({ ...fxParams, autoLeveling: { ...fxParams.autoLeveling, threshold: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* De-reverb */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.dereverb ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">De-reverb</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, dereverb: !fxEnabled.dereverb })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.dereverb ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.dereverb ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.dereverb && (
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Amount</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={fxParams.dereverb.amount}
                      onChange={(e) => setFxParams({ ...fxParams, dereverb: { ...fxParams.dereverb, amount: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Frequency (Hz)</label>
                    <input
                      type="range"
                      min="200"
                      max="2000"
                      value={fxParams.dereverb.frequency}
                      onChange={(e) => setFxParams({ ...fxParams, dereverb: { ...fxParams.dereverb, frequency: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Fresh Air */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.freshAir ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Fresh Air</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, freshAir: !fxEnabled.freshAir })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.freshAir ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.freshAir ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.freshAir && (
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Frequency (Hz)</label>
                    <input
                      type="range"
                      min="2000"
                      max="16000"
                      value={fxParams.freshAir.frequency}
                      onChange={(e) => setFxParams({ ...fxParams, freshAir: { ...fxParams.freshAir, frequency: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Gain (dB)</label>
                    <input
                      type="range"
                      min="0"
                      max="20"
                      value={fxParams.freshAir.gain}
                      onChange={(e) => setFxParams({ ...fxParams, freshAir: { ...fxParams.freshAir, gain: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Saturation */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.saturation ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Saturation</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, saturation: !fxEnabled.saturation })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.saturation ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.saturation ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.saturation && (
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Drive</label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="0.1"
                      value={fxParams.saturation.drive}
                      onChange={(e) => setFxParams({ ...fxParams, saturation: { ...fxParams.saturation, drive: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Mix</label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={fxParams.saturation.mix}
                      onChange={(e) => setFxParams({ ...fxParams, saturation: { ...fxParams.saturation, mix: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Output</label>
                    <input
                      type="range"
                      min="0"
                      max="2"
                      step="0.1"
                      value={fxParams.saturation.output}
                      onChange={(e) => setFxParams({ ...fxParams, saturation: { ...fxParams.saturation, output: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Gain */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.gain ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Gain</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, gain: !fxEnabled.gain })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.gain ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.gain ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.gain && (
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Gain (dB)</label>
                    <input
                      type="range"
                      min="-20"
                      max="20"
                      value={fxParams.gain.value}
                      onChange={(e) => setFxParams({ ...fxParams, gain: { ...fxParams.gain, value: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Voice Changer */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.voiceChanger ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Voice Changer</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, voiceChanger: !fxEnabled.voiceChanger })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.voiceChanger ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.voiceChanger ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.voiceChanger && (
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Voice Type</label>
                    <select
                      value={fxParams.voiceChanger.type}
                      onChange={(e) => setFxParams({ ...fxParams, voiceChanger: { ...fxParams.voiceChanger, type: e.target.value, subtype: 'none' } })}
                      className="w-full bg-[#0d0d1a] border border-[#2a2a4a] rounded px-2 py-1 text-sm"
                    >
                      <option value="none">None</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="child">Child</option>
                      <option value="robotic">Robotic</option>
                      <option value="harmony">Harmony (2-3 voices)</option>
                    </select>
                  </div>
                  
                  {fxParams.voiceChanger.type === 'male' && (
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Age Range</label>
                      <select
                        value={fxParams.voiceChanger.subtype}
                        onChange={(e) => setFxParams({ ...fxParams, voiceChanger: { ...fxParams.voiceChanger, subtype: e.target.value } })}
                        className="w-full bg-[#0d0d1a] border border-[#2a2a4a] rounded px-2 py-1 text-sm"
                      >
                        <option value="none">Select age</option>
                        <option value="young">Young Adult (20-35)</option>
                        <option value="middle">Middle-aged (35-55)</option>
                        <option value="elderly">Elderly (55+)</option>
                      </select>
                    </div>
                  )}
                  
                  {fxParams.voiceChanger.type === 'female' && (
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Age Range</label>
                      <select
                        value={fxParams.voiceChanger.subtype}
                        onChange={(e) => setFxParams({ ...fxParams, voiceChanger: { ...fxParams.voiceChanger, subtype: e.target.value } })}
                        className="w-full bg-[#0d0d1a] border border-[#2a2a4a] rounded px-2 py-1 text-sm"
                      >
                        <option value="none">Select age</option>
                        <option value="young">Young Adult (20-35)</option>
                        <option value="middle">Middle-aged (35-55)</option>
                        <option value="elderly">Elderly (55+)</option>
                      </select>
                    </div>
                  )}
                  
                  {fxParams.voiceChanger.type === 'child' && (
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Age Range</label>
                      <select
                        value={fxParams.voiceChanger.subtype}
                        onChange={(e) => setFxParams({ ...fxParams, voiceChanger: { ...fxParams.voiceChanger, subtype: e.target.value } })}
                        className="w-full bg-[#0d0d1a] border border-[#2a2a4a] rounded px-2 py-1 text-sm"
                      >
                        <option value="none">Select age</option>
                        <option value="toddler">Toddler (2-5)</option>
                        <option value="child">Child (6-12)</option>
                        <option value="teen">Teen (13-17)</option>
                      </select>
                    </div>
                  )}
                  
                  {fxParams.voiceChanger.type === 'robotic' && (
                    <>
                      <div>
                        <label className="text-xs text-slate-400 block mb-1">Modulation Rate (Hz)</label>
                        <input
                          type="range"
                          min="10"
                          max="200"
                          value={fxParams.voiceChanger.modulationRate}
                          onChange={(e) => setFxParams({ ...fxParams, voiceChanger: { ...fxParams.voiceChanger, modulationRate: parseFloat(e.target.value) } })}
                          className="w-full accent-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 block mb-1">Modulation Depth</label>
                        <input
                          type="range"
                          min="100"
                          max="1000"
                          value={fxParams.voiceChanger.modulationDepth}
                          onChange={(e) => setFxParams({ ...fxParams, voiceChanger: { ...fxParams.voiceChanger, modulationDepth: parseFloat(e.target.value) } })}
                          className="w-full accent-emerald-500"
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Tools Panel (Overlay) */}
      {selectedTab === 'ai' && (
        <div className="fixed bottom-16 left-2 right-2 lg:left-72 lg:right-4 bg-[#1a1a2e] border border-purple-500/30 rounded-xl p-4 max-h-96 overflow-y-auto shadow-2xl z-30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              AI Mixing Tools
            </h3>
            <button onClick={() => setSelectedTab('editor')} className="p-1 hover:bg-[#2a2a4a] rounded">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div className="bg-gradient-to-r from-purple-900/40 to-emerald-900/30 border border-purple-500/40 rounded-lg p-3">
              <h4 className="text-sm font-semibold mb-1 text-emerald-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                AI Phone-to-Studio Clean (Free In-Browser)
              </h4>
              <p className="text-xs text-slate-300 mb-3">
                Runs neural speech enhancement (RNNoise WASM) to remove background noise, normalizes loudness to -16 LUFS, and applies studio voice FX.
              </p>
              <button
                onClick={async () => {
                  if (!audioBufferRef.current) {
                    alert('Please load a recording first.')
                    return
                  }
                  try {
                    const { denoiseAudioBufferWithAI, normalizeAudioBufferLUFS } = await import('@/lib/audio-enhance')
                    const cleaned = await denoiseAudioBufferWithAI(audioBufferRef.current)
                    const normalized = normalizeAudioBufferLUFS(cleaned, -16)
                    audioBufferRef.current = normalized
                    setDuration(normalized.duration)
                    setFxEnabled(prev => ({
                      ...prev,
                      denoise: true,
                      dereverb: true,
                      eq: true,
                      deesser: true,
                      autoLeveling: true,
                      compression: true,
                    }))
                    alert('AI Phone-to-Studio Clean applied! Press Play to preview.')
                  } catch (err) {
                    console.error('AI Clean error:', err)
                    alert(`Failed to run AI Clean: ${err instanceof Error ? err.message : err}`)
                  }
                }}
                className="w-full px-3 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-semibold transition-colors mb-2"
              >
                ✨ Run AI Phone-to-Studio Clean (Free)
              </button>
              <button
                onClick={async () => {
                  if (!audioBufferRef.current) {
                    alert('Please load a recording first.')
                    return
                  }
                  try {
                    // Encode current AudioBuffer to WAV Blob for Auphonic
                    const buf = audioBufferRef.current
                    const numChannels = buf.numberOfChannels
                    const length = buf.length * numChannels * 2 + 44
                    const ab = new ArrayBuffer(length)
                    const view = new DataView(ab)
                    const writeStr = (off: number, s: string) => {
                      for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i))
                    }
                    writeStr(0, 'RIFF')
                    view.setUint32(4, length - 8, true)
                    writeStr(8, 'WAVE')
                    writeStr(12, 'fmt ')
                    view.setUint32(16, 16, true)
                    view.setUint16(20, 1, true)
                    view.setUint16(22, numChannels, true)
                    view.setUint32(24, buf.sampleRate, true)
                    view.setUint32(28, buf.sampleRate * numChannels * 2, true)
                    view.setUint16(32, numChannels * 2, true)
                    view.setUint16(34, 16, true)
                    writeStr(36, 'data')
                    view.setUint32(40, length - 44, true)
                    let offset = 44
                    for (let i = 0; i < buf.length; i++) {
                      for (let ch = 0; ch < numChannels; ch++) {
                        const s = Math.max(-1, Math.min(1, buf.getChannelData(ch)[i]))
                        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true)
                        offset += 2
                      }
                    }

                    const formData = new FormData()
                    formData.append('audio', new Blob([ab], { type: 'audio/wav' }), 'recording.wav')
                    formData.append('options', JSON.stringify(auphonicOptions))

                    const res = await fetch('/api/voice-studio/admin/ai-enhance', {
                      method: 'POST',
                      body: formData,
                    })

                    if (!res.ok) {
                      const err = await res.json().catch(() => ({}))
                      throw new Error(err.error || `HTTP ${res.status}`)
                    }

                    const cleanedArrayBuffer = await res.arrayBuffer()
                    const ctx = audioContextRef.current || new (window.AudioContext || (window as any).webkitAudioContext)()
                    audioContextRef.current = ctx
                    const decoded = await ctx.decodeAudioData(cleanedArrayBuffer)
                    audioBufferRef.current = decoded
                    setDuration(decoded.duration)
                    alert('☁️ Auphonic Cloud AI Clean applied! Press Play to preview.')
                  } catch (err) {
                    console.error('Cloud AI Clean error:', err)
                    alert(`Cloud AI Clean failed: ${err instanceof Error ? err.message : err}`)
                  }
                }}
                className="w-full px-3 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-semibold transition-colors"
              >
                ☁️ Run Cloud AI Clean (Auphonic)
              </button>

              <div className="mt-3 pt-3 border-t border-white/10 space-y-2 text-xs">
                <div className="text-slate-300 font-medium">Auphonic Features</div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={auphonicOptions.denoise}
                      onChange={(e) => setAuphonicOptions(o => ({ ...o, denoise: e.target.checked }))}
                      className="rounded border-slate-600 bg-slate-800 text-purple-500"
                    />
                    AI Denoise
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={auphonicOptions.deverb}
                      onChange={(e) => setAuphonicOptions(o => ({ ...o, deverb: e.target.checked }))}
                      className="rounded border-slate-600 bg-slate-800 text-purple-500"
                    />
                    De-reverb
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={auphonicOptions.dehum}
                      onChange={(e) => setAuphonicOptions(o => ({ ...o, dehum: e.target.checked }))}
                      className="rounded border-slate-600 bg-slate-800 text-purple-500"
                    />
                    De-hum
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={auphonicOptions.filtering}
                      onChange={(e) => setAuphonicOptions(o => ({ ...o, filtering: e.target.checked }))}
                      className="rounded border-slate-600 bg-slate-800 text-purple-500"
                    />
                    Auto-EQ
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={auphonicOptions.hipfilter}
                      onChange={(e) => setAuphonicOptions(o => ({ ...o, hipfilter: e.target.checked }))}
                      className="rounded border-slate-600 bg-slate-800 text-purple-500"
                    />
                    High-pass Filter
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={auphonicOptions.cutSilence}
                      onChange={(e) => setAuphonicOptions(o => ({ ...o, cutSilence: e.target.checked }))}
                      className="rounded border-slate-600 bg-slate-800 text-purple-500"
                    />
                    Cut Silence
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={auphonicOptions.leveler}
                      onChange={(e) => setAuphonicOptions(o => ({ ...o, leveler: e.target.checked }))}
                      className="rounded border-slate-600 bg-slate-800 text-purple-500"
                    />
                    Leveler (Comp)
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={auphonicOptions.normloudness}
                      onChange={(e) => setAuphonicOptions(o => ({ ...o, normloudness: e.target.checked }))}
                      className="rounded border-slate-600 bg-slate-800 text-purple-500"
                    />
                    Normalize LUFS
                  </label>
                </div>

                {auphonicOptions.denoise && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <select
                      value={auphonicOptions.denoiseMethod}
                      onChange={(e) => setAuphonicOptions(o => ({ ...o, denoiseMethod: e.target.value as 'speech_isolation' | 'dynamic' | 'classic' }))}
                      className="px-2 py-1 bg-slate-900 border border-slate-700 rounded text-slate-200 text-xs"
                    >
                      <option value="speech_isolation">Speech Isolation</option>
                      <option value="dynamic">Dynamic AI</option>
                      <option value="classic">Classic</option>
                    </select>
                    <select
                      value={auphonicOptions.denoiseAmount}
                      onChange={(e) => setAuphonicOptions(o => ({ ...o, denoiseAmount: Number(e.target.value) }))}
                      className="px-2 py-1 bg-slate-900 border border-slate-700 rounded text-slate-200 text-xs"
                    >
                      <option value={0}>Auto Max</option>
                      <option value={6}>6 dB</option>
                      <option value={12}>12 dB</option>
                      <option value={18}>18 dB</option>
                      <option value={24}>24 dB</option>
                      <option value={30}>30 dB</option>
                    </select>
                  </div>
                )}

                {auphonicOptions.normloudness && (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-400">Loudness Target:</span>
                    <select
                      value={auphonicOptions.loudnessTarget}
                      onChange={(e) => setAuphonicOptions(o => ({ ...o, loudnessTarget: Number(e.target.value) }))}
                      className="px-2 py-1 bg-slate-900 border border-slate-700 rounded text-slate-200 text-xs"
                    >
                      <option value={-14}>-14 LUFS</option>
                      <option value={-16}>-16 LUFS</option>
                      <option value={-18}>-18 LUFS</option>
                      <option value={-23}>-23 LUFS</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-[#0d0d1a] border border-purple-500/30 rounded-lg p-3">
              <h4 className="text-sm font-medium mb-2 text-purple-400">AI Mixing Presets</h4>
              <p className="text-xs text-slate-400 mb-3">Let AI analyze your audio and apply optimal settings</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => applyAiMixingPreset('voice')}
                  disabled={isAnalyzingAudio}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    aiMixingPreset === 'voice'
                      ? 'bg-purple-600 text-white'
                      : 'bg-[#2a2a4a] hover:bg-[#3a3a5a] text-slate-300'
                  } ${isAnalyzingAudio ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  🎤 Voice
                </button>
                <button
                  onClick={() => applyAiMixingPreset('music')}
                  disabled={isAnalyzingAudio}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    aiMixingPreset === 'music'
                      ? 'bg-purple-600 text-white'
                      : 'bg-[#2a2a4a] hover:bg-[#3a3a5a] text-slate-300'
                  } ${isAnalyzingAudio ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  🎵 Music
                </button>
                <button
                  onClick={() => applyAiMixingPreset('podcast')}
                  disabled={isAnalyzingAudio}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    aiMixingPreset === 'podcast'
                      ? 'bg-purple-600 text-white'
                      : 'bg-[#2a2a4a] hover:bg-[#3a3a5a] text-slate-300'
                  } ${isAnalyzingAudio ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  🎙️ Podcast
                </button>
                <button
                  onClick={() => applyAiMixingPreset('cinematic')}
                  disabled={isAnalyzingAudio}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    aiMixingPreset === 'cinematic'
                      ? 'bg-purple-600 text-white'
                      : 'bg-[#2a2a4a] hover:bg-[#3a3a5a] text-slate-300'
                  } ${isAnalyzingAudio ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  🎬 Cinematic
                </button>
              </div>
              {isAnalyzingAudio && (
                <div className="mt-2 text-xs text-purple-400 text-center">
                  <Sparkles className="w-3 h-3 inline mr-1 animate-pulse" />
                  Analyzing audio...
                </div>
              )}
            </div>

            <div className="bg-[#0d0d1a] border border-purple-500/30 rounded-lg p-3">
              <h4 className="text-sm font-medium mb-2 text-purple-400">AI Denoise</h4>
              <p className="text-xs text-slate-400 mb-3">Remove background noise using AI models</p>
              <button
                onClick={() => {
                  setAiDenoiseEnabled(!aiDenoiseEnabled)
                  setFxEnabled({ ...fxEnabled, denoise: aiDenoiseEnabled ? false : true })
                }}
                className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  aiDenoiseEnabled
                    ? 'bg-purple-600 text-white'
                    : 'bg-[#2a2a4a] hover:bg-[#3a3a5a] text-slate-300'
                }`}
              >
                {aiDenoiseEnabled ? '✓ AI Denoise Active' : 'Enable AI Denoise'}
              </button>
            </div>

            <div className="bg-[#0d0d1a] border border-purple-500/30 rounded-lg p-3">
              <h4 className="text-sm font-medium mb-2 text-purple-400">Auto Leveling</h4>
              <p className="text-xs text-slate-400 mb-3">Automatically adjust audio levels for consistency</p>
              <button
                onClick={() => {
                  setFxEnabled({ ...fxEnabled, autoLeveling: !fxEnabled.autoLeveling })
                }}
                className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  fxEnabled.autoLeveling
                    ? 'bg-purple-600 text-white'
                    : 'bg-[#2a2a4a] hover:bg-[#3a3a5a] text-slate-300'
                }`}
              >
                {fxEnabled.autoLeveling ? '✓ Auto Leveling Active' : 'Enable Auto Leveling'}
              </button>
            </div>

            <div className="bg-[#0d0d1a] border border-purple-500/30 rounded-lg p-3">
              <h4 className="text-sm font-medium mb-2 text-purple-400">De-reverb</h4>
              <p className="text-xs text-slate-400 mb-3">Reduce room reverb and echo</p>
              <button
                onClick={() => {
                  setFxEnabled({ ...fxEnabled, dereverb: !fxEnabled.dereverb })
                }}
                className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  fxEnabled.dereverb
                    ? 'bg-purple-600 text-white'
                    : 'bg-[#2a2a4a] hover:bg-[#3a3a5a] text-slate-300'
                }`}
              >
                {fxEnabled.dereverb ? '✓ De-reverb Active' : 'Enable De-reverb'}
              </button>
            </div>

            <div className="bg-[#0d0d1a] border border-purple-500/30 rounded-lg p-3">
              <h4 className="text-sm font-medium mb-2 text-purple-400">Coming Soon</h4>
              <ul className="text-xs text-slate-400 space-y-1">
                <li>• AI Voice Enhancement</li>
                <li>• Room Tone Matching</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
