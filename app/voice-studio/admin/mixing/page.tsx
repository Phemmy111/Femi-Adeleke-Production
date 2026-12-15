'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { 
  Play, Pause, Square, SkipBack, SkipForward, RotateCcw, 
  Volume2, Layers, Plus, Waves, Settings2, Scissors, 
  Maximize2, Undo, Redo, Mic, Music, MessageSquare, 
  Save, Upload, Trash2, X, Layout, ChevronRight 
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
  const [selectedTab, setSelectedTab] = useState<'autopitch' | 'fx' | 'editor'>('fx')
  
  // Web Audio API
  const audioContextRef = useRef<AudioContext | null>(null)
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const waveformCanvasRef = useRef<HTMLCanvasElement>(null)
  const animationFrameRef = useRef<number | null>(null)

  // Tracks
  const [tracks, setTracks] = useState<any[]>([
    { id: 1, name: 'Imported Track', type: 'audio', muted: false, solo: false, volume: 0.8, pan: 0, color: '#3b82f6' },
  ])

  // FX State
  const [fxEnabled, setFxEnabled] = useState({
    reverb: false,
    delay: false,
    eq: false,
    compression: false,
    chorus: false,
  })

  const [fxParams, setFxParams] = useState({
    reverb: { decay: 1.5, wet: 0.3, preDelay: 0.02 },
    delay: { time: 0.3, feedback: 0.4, wet: 0.3 },
    eq: { low: 0, mid: 0, high: 0 },
    compression: { threshold: -20, ratio: 4, attack: 10, release: 100 },
    chorus: { rate: 1.5, depth: 0.5, wet: 0.3 },
  })

  useEffect(() => {
    initAudioContext()
  }, [])

  const initAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    return audioContextRef.current
  }

  const handlePlayPause = async () => {
    const ctx = initAudioContext()
    
    if (isPlaying) {
      audioSourceRef.current?.stop()
      setIsPlaying(false)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    } else {
      if (ctx.state === 'suspended') {
        await ctx.resume()
      }

      // Create master gain
      const masterGain = ctx.createGain()
      masterGain.gain.value = masterVolume
      masterGainRef.current = masterGain

      // Create analyser for visualization
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      analyserRef.current = analyser

      // Connect to destination
      masterGain.connect(analyser)
      analyser.connect(ctx.destination)

      setIsPlaying(true)
      startWaveformVisualization()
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

  const addTrack = () => {
    const newTrack = {
      id: Date.now(),
      name: `Track ${tracks.length + 1}`,
      type: 'audio',
      muted: false,
      solo: false,
      volume: 0.8,
      pan: 0,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`,
    }
    setTracks([...tracks, newTrack])
  }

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

  return (
    <div className="h-screen bg-[#0d0d1a] text-white flex flex-col select-none">
      {/* Top Bar */}
      <div className="h-14 bg-[#1a1a2e] border-b border-[#2a2a4a] flex items-center px-4 gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
            <Music className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg">Voice Studio</span>
        </div>

        {/* Undo/Redo */}
        <div className="flex items-center gap-1">
          <button className="p-2 hover:bg-[#2a2a4a] rounded transition-colors">
            <Undo className="w-4 h-4" />
          </button>
          <button className="p-2 hover:bg-[#2a2a4a] rounded transition-colors">
            <Redo className="w-4 h-4" />
          </button>
        </div>

        {/* Project Settings */}
        <div className="flex items-center gap-4 bg-[#1a1a2e] rounded-lg px-3 py-1">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">BPM</span>
            <input
              type="number"
              value={bpm}
              onChange={(e) => setBpm(parseInt(e.target.value))}
              className="w-12 bg-[#0d0d1a] border border-[#2a2a4a] rounded px-2 py-1 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Time</span>
            <select
              value={timeSignature}
              onChange={(e) => setTimeSignature(e.target.value)}
              className="bg-[#0d0d1a] border border-[#2a2a4a] rounded px-2 py-1 text-sm"
            >
              <option>4/4</option>
              <option>3/4</option>
              <option>6/8</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Key</span>
            <select
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="bg-[#0d0d1a] border border-[#2a2a4a] rounded px-2 py-1 text-sm"
            >
              <option>C</option>
              <option>D</option>
              <option>E</option>
              <option>F</option>
              <option>G</option>
              <option>A</option>
              <option>B</option>
            </select>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-[#2a2a4a] rounded transition-colors">
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={handlePlayPause}
            className="w-10 h-10 bg-emerald-600 hover:bg-emerald-500 rounded-full flex items-center justify-center transition-colors"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </button>
          <button className="p-2 hover:bg-[#2a2a4a] rounded transition-colors">
            <Square className="w-4 h-4" />
          </button>
          <button className="p-2 hover:bg-[#2a2a4a] rounded transition-colors">
            <SkipForward className="w-4 h-4" />
          </button>
          <button className="p-2 hover:bg-[#2a2a4a] rounded transition-colors text-emerald-400">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Mastering Toggle */}
        <button className="px-3 py-1 bg-[#2a2a4a] hover:bg-[#3a3a5a] rounded text-sm transition-colors">
          Mastering
        </button>

        {/* Master Volume */}
        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-slate-400" />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={masterVolume}
            onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
            className="w-24 accent-emerald-500"
          />
        </div>

        {/* Save/Publish */}
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-slate-400">Last saved: Just now</span>
          <button className="p-2 hover:bg-[#2a2a4a] rounded transition-colors">
            <Save className="w-4 h-4" />
          </button>
          <button className="px-4 py-1 bg-emerald-600 hover:bg-emerald-500 rounded text-sm font-medium transition-colors">
            Publish
          </button>
        </div>

        {/* Chat */}
        <button className="p-2 hover:bg-[#2a2a4a] rounded transition-colors">
          <MessageSquare className="w-4 h-4" />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Tracks */}
        <div className="w-64 bg-[#1a1a2e] border-r border-[#2a2a4a] flex flex-col">
          <div className="p-4 border-b border-[#2a2a4a]">
            <button
              onClick={addTrack}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Track
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {tracks.map((track) => (
              <div
                key={track.id}
                className="bg-[#0d0d1a] border border-[#2a2a4a] rounded-lg p-3"
                style={{ borderLeft: `4px solid ${track.color}` }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">{track.name}</span>
                  <button className="p-1 hover:bg-[#2a2a4a] rounded">
                    <Trash2 className="w-3 h-3 text-slate-400" />
                  </button>
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <button
                    onClick={() => toggleMute(track.id)}
                    className={`w-6 h-6 rounded text-xs font-bold transition-colors ${
                      track.muted ? 'bg-yellow-600' : 'bg-[#2a2a4a] hover:bg-[#3a3a5a]'
                    }`}
                  >
                    M
                  </button>
                  <button
                    onClick={() => toggleSolo(track.id)}
                    className={`w-6 h-6 rounded text-xs font-bold transition-colors ${
                      track.solo ? 'bg-emerald-600' : 'bg-[#2a2a4a] hover:bg-[#3a3a5a]'
                    }`}
                  >
                    S
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <Volume2 className="w-3 h-3 text-slate-400" />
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

                <div className="flex items-center gap-2">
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
            ))}
          </div>

          {/* AutoMix AI */}
          <div className="p-4 border-t border-[#2a2a4a]">
            <div className="flex items-center gap-2 mb-2">
              <Layout className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-medium">AutoMix AI</span>
            </div>
            <button className="w-full py-2 bg-[#2a2a4a] hover:bg-[#3a3a5a] rounded-lg text-sm transition-colors">
              Auto Mix Tracks
            </button>
          </div>
        </div>

        {/* Main Waveform Area */}
        <div className="flex-1 flex flex-col bg-[#0d0d1a]">
          {/* Timeline Header */}
          <div className="h-8 bg-[#1a1a2e] border-b border-[#2a2a4a] flex items-center px-4">
            <span className="text-xs text-slate-400">Timeline</span>
          </div>

          {/* Waveform Display */}
          <div className="flex-1 relative">
            <canvas
              ref={waveformCanvasRef}
              className="w-full h-full"
              style={{ minHeight: '300px' }}
            />

            {/* Drop Zone Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <div className="w-16 h-16 bg-[#1a1a2e] border-2 border-dashed border-[#3a3a5a] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Upload className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-400 text-sm">Drop a loop or an audio/MIDI/video file</p>
              </div>
            </div>
          </div>

          {/* Time Display */}
          <div className="h-8 bg-[#1a1a2e] border-t border-[#2a2a4a] flex items-center justify-between px-4">
            <span className="text-sm font-mono text-emerald-400">{formatTime(currentTime)}</span>
            <span className="text-sm font-mono text-slate-400">{formatTime(duration)}</span>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="h-16 bg-[#1a1a2e] border-t border-[#2a2a4a] flex items-center px-4 gap-4">
        {/* Tabs */}
        <div className="flex items-center gap-1 bg-[#0d0d1a] rounded-lg p-1">
          <button
            onClick={() => setSelectedTab('autopitch')}
            className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
              selectedTab === 'autopitch' ? 'bg-emerald-600' : 'hover:bg-[#2a2a4a]'
            }`}
          >
            AutoPitch™
          </button>
          <button
            onClick={() => setSelectedTab('fx')}
            className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
              selectedTab === 'fx' ? 'bg-emerald-600' : 'hover:bg-[#2a2a4a]'
            }`}
          >
            FX Effects
          </button>
          <button
            onClick={() => setSelectedTab('editor')}
            className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
              selectedTab === 'editor' ? 'bg-emerald-600' : 'hover:bg-[#2a2a4a]'
            }`}
          >
            Editor
          </button>
        </div>

        {/* Tools */}
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 bg-[#0d0d1a] hover:bg-[#2a2a4a] rounded-lg text-sm transition-colors">
            <Layers className="w-4 h-4" />
            Lyrics/Notes
          </button>
          <button className="flex items-center gap-2 px-3 py-2 bg-[#0d0d1a] hover:bg-[#2a2a4a] rounded-lg text-sm transition-colors">
            <Music className="w-4 h-4" />
            BandLab Sounds
          </button>
          <button className="flex items-center gap-2 px-3 py-2 bg-[#0d0d1a] hover:bg-[#2a2a4a] rounded-lg text-sm transition-colors">
            <Waves className="w-4 h-4" />
            Beats
          </button>
          <button className="flex items-center gap-2 px-3 py-2 bg-[#0d0d1a] hover:bg-[#2a2a4a] rounded-lg text-sm transition-colors">
            <Settings2 className="w-4 h-4" />
            Assistant AI
          </button>
        </div>
      </div>

      {/* FX Panel (Overlay) */}
      {selectedTab === 'fx' && (
        <div className="fixed bottom-20 left-4 right-4 bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-4 max-w-4xl mx-auto shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">FX Effects</h3>
            <button onClick={() => setSelectedTab('editor')} className="p-1 hover:bg-[#2a2a4a] rounded">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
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

            {/* EQ */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.eq ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">EQ</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, eq: !fxEnabled.eq })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.eq ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.eq ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.eq && (
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Low</label>
                    <input
                      type="range"
                      min="-12"
                      max="12"
                      value={fxParams.eq.low}
                      onChange={(e) => setFxParams({ ...fxParams, eq: { ...fxParams.eq, low: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Mid</label>
                    <input
                      type="range"
                      min="-12"
                      max="12"
                      value={fxParams.eq.mid}
                      onChange={(e) => setFxParams({ ...fxParams, eq: { ...fxParams.eq, mid: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">High</label>
                    <input
                      type="range"
                      min="-12"
                      max="12"
                      value={fxParams.eq.high}
                      onChange={(e) => setFxParams({ ...fxParams, eq: { ...fxParams.eq, high: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Compression */}
            <div className={`bg-[#0d0d1a] border rounded-lg p-3 ${fxEnabled.compression ? 'border-emerald-500' : 'border-[#2a2a4a]'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Compression</span>
                <button
                  onClick={() => setFxEnabled({ ...fxEnabled, compression: !fxEnabled.compression })}
                  className={`w-8 h-4 rounded-full transition-colors ${fxEnabled.compression ? 'bg-emerald-500' : 'bg-[#2a2a4a]'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${fxEnabled.compression ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {fxEnabled.compression && (
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Threshold</label>
                    <input
                      type="range"
                      min="-60"
                      max="0"
                      value={fxParams.compression.threshold}
                      onChange={(e) => setFxParams({ ...fxParams, compression: { ...fxParams.compression, threshold: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Ratio</label>
                    <input
                      type="range"
                      min="1"
                      max="20"
                      value={fxParams.compression.ratio}
                      onChange={(e) => setFxParams({ ...fxParams, compression: { ...fxParams.compression, ratio: parseFloat(e.target.value) } })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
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
          </div>
        </div>
      )}
    </div>
  )
}
