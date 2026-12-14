'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { Music, Play, Pause, Save, Sliders, Volume2, Layers, Plus, Waveform, Settings2, Scissors, RotateCw, Maximize2 } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function MixingStudioPage() {
  const [mode, setMode] = useState<'single' | 'timeline'>('single')
  const [recordings, setRecordings] = useState<any[]>([])
  const [selectedRecording, setSelectedRecording] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [pan, setPan] = useState(0)
  
  // Trim/Selection
  const [selectionStart, setSelectionStart] = useState<number | null>(null)
  const [selectionEnd, setSelectionEnd] = useState<number | null>(null)
  const [isSelecting, setIsSelecting] = useState(false)
  
  // Fade
  const [fadeIn, setFadeIn] = useState(0)
  const [fadeOut, setFadeOut] = useState(0)
  
  // Web Audio API
  const audioContextRef = useRef<AudioContext | null>(null)
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)
  const pannerNodeRef = useRef<StereoPannerNode | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const waveformCanvasRef = useRef<HTMLCanvasElement>(null)
  const animationFrameRef = useRef<number | null>(null)

  // Timeline state
  const [projects, setProjects] = useState<any[]>([])
  const [selectedProject, setSelectedProject] = useState<any>(null)
  const [zoom, setZoom] = useState(1)
  const [showLoopLibrary, setShowLoopLibrary] = useState(false)

  useEffect(() => {
    loadRecordings()
    if (mode === 'timeline') {
      loadTimelineProjects()
    }
  }, [mode])

  const initAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    return audioContextRef.current
  }

  const loadRecordings = async () => {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('voice_recording_takes')
      .select('*, dialogue_line:voice_dialogue_lines(*, character:voice_characters(*), episode:voice_episodes(*))')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(20)

    if (!error) {
      setRecordings(data || [])
    }
    setIsLoading(false)
  }

  const loadTimelineProjects = async () => {
    try {
      const response = await fetch('/api/voice-studio/timeline/projects')
      const data = await response.json()
      if (response.ok) {
        setProjects(data)
      }
    } catch (error) {
      console.error('Error loading projects:', error)
    }
  }

  const handlePlayPause = async () => {
    if (!selectedRecording?.original_file_path) return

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

      const response = await fetch(selectedRecording.original_file_path)
      const arrayBuffer = await response.arrayBuffer()
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer)
      
      setDuration(audioBuffer.duration)

      const source = ctx.createBufferSource()
      source.buffer = audioBuffer

      const gainNode = ctx.createGain()
      gainNode.gain.value = volume

      const pannerNode = ctx.createStereoPanner()
      pannerNode.pan.value = pan

      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048

      source.connect(gainNode)
      gainNode.connect(pannerNode)
      pannerNode.connect(analyser)
      analyser.connect(ctx.destination)

      source.start(0)
      
      audioSourceRef.current = source
      gainNodeRef.current = gainNode
      pannerNodeRef.current = pannerNode
      analyserRef.current = analyser

      setIsPlaying(true)
      startWaveformVisualization()
      
      source.onended = () => {
        setIsPlaying(false)
        setCurrentTime(0)
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current)
        }
      }

      const startTime = ctx.currentTime
      const updateTime = () => {
        if (isPlaying) {
          setCurrentTime(ctx.currentTime - startTime)
          requestAnimationFrame(updateTime)
        }
      }
      updateTime()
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
      analyser.getByteTimeDomainData(dataArray)

      ctx.fillStyle = '#1e293b'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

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

      // Draw selection region
      if (selectionStart !== null && selectionEnd !== null) {
        const startX = (selectionStart / duration) * canvas.width
        const endX = (selectionEnd / duration) * canvas.width
        ctx.fillStyle = 'rgba(16, 185, 129, 0.2)'
        ctx.fillRect(startX, 0, endX - startX, canvas.height)
        ctx.strokeStyle = '#10b981'
        ctx.strokeRect(startX, 0, endX - startX, canvas.height)
      }
    }

    draw()
  }

  const handleWaveformClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = waveformCanvasRef.current
    if (!canvas || !duration) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const time = (x / canvas.width) * duration

    if (isSelecting) {
      if (selectionStart === null) {
        setSelectionStart(time)
        setSelectionEnd(time)
      } else {
        setSelectionEnd(time)
        setIsSelecting(false)
      }
    } else {
      handleSeek(time)
    }
  }

  const handleWaveformDrag = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isSelecting || selectionStart === null) return
    
    const canvas = waveformCanvasRef.current
    if (!canvas || !duration) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const time = (x / canvas.width) * duration
    setSelectionEnd(time)
  }

  const handleTrim = () => {
    if (selectionStart === null || selectionEnd === null) {
      alert('Select a region to trim')
      return
    }

    // Apply trim to audio (would need actual audio processing)
    alert(`Trim from ${formatTime(selectionStart)} to ${formatTime(selectionEnd)}`)
    setSelectionStart(null)
    setSelectionEnd(null)
  }

  const handleCrop = () => {
    if (selectionStart === null || selectionEnd === null) {
      alert('Select a region to crop')
      return
    }

    // Crop to selection (keep only selected region)
    alert(`Crop to ${formatTime(selectionStart)} - ${formatTime(selectionEnd)}`)
    setSelectionStart(null)
    setSelectionEnd(null)
  }

  const handleVolumeChange = (value: number) => {
    setVolume(value)
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = value
    }
  }

  const handlePanChange = (value: number) => {
    setPan(value)
    if (pannerNodeRef.current) {
      pannerNodeRef.current.pan.value = value
    }
  }

  const handleSeek = (value: number) => {
    if (audioSourceRef.current && selectedRecording) {
      audioSourceRef.current.stop()
      setCurrentTime(value)
      // Would need to restart from new position
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    const ms = Math.floor((seconds % 1) * 100)
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
  }

  const handleCreateProject = async () => {
    const title = prompt('Enter project name:')
    if (!title) return

    try {
      const response = await fetch('/api/voice-studio/timeline/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      })

      if (response.ok) {
        loadTimelineProjects()
      }
    } catch (error) {
      console.error('Error creating project:', error)
    }
  }

  const handleAddTrack = async () => {
    if (!selectedProject) return

    const name = prompt('Enter track name:')
    if (!name) return

    try {
      const response = await fetch('/api/voice-studio/timeline/tracks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: selectedProject.id,
          name,
          trackType: 'dialogue',
          trackIndex: selectedProject.tracks?.length || 0,
        }),
      })

      if (response.ok) {
        loadTimelineProjects()
      }
    } catch (error) {
      console.error('Error adding track:', error)
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Mixing Studio</h1>
          <p className="text-slate-400">
            {mode === 'single' ? 'Professional audio processing for approved recordings' : 'Multi-track timeline for dialogue mixing'}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/5 rounded-lg p-1">
          <button
            onClick={() => setMode('single')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === 'single' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Single Track
          </button>
          <button
            onClick={() => setMode('timeline')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
              mode === 'timeline' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            Timeline
          </button>
        </div>
      </div>

      {mode === 'timeline' ? (
        <>
          {/* Timeline Mode */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Projects</h2>
              <button
                onClick={handleCreateProject}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                New Project
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => setSelectedProject(project)}
                  className={`p-4 rounded-xl text-left transition-colors ${
                    selectedProject?.id === project.id
                      ? 'bg-emerald-600/20 border border-emerald-500'
                      : 'bg-white/5 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  <h3 className="font-medium">{project.title}</h3>
                  <p className="text-sm text-slate-400 mt-1">
                    {project.tracks?.length || 0} tracks • {project.clips?.length || 0} clips
                  </p>
                </button>
              ))}
            </div>
          </div>

          {selectedProject && (
            <>
              {/* Timeline Controls */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-12 h-12 bg-emerald-600 hover:bg-emerald-500 rounded-full flex items-center justify-center"
                  >
                    {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                  </button>

                  <div className="flex-1">
                    <div className="text-sm text-slate-400 mb-1">Time</div>
                    <div className="text-2xl font-mono">{formatTime(currentTime)}</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Volume2 className="w-5 h-5 text-slate-400" />
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={volume}
                      onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                      className="w-24"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-400">Zoom:</span>
                    <input
                      type="range"
                      min="0.5"
                      max="4"
                      step="0.5"
                      value={zoom}
                      onChange={(e) => setZoom(parseFloat(e.target.value))}
                      className="w-24"
                    />
                    <span className="text-sm">{zoom}x</span>
                  </div>

                  <button
                    onClick={handleAddTrack}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Track
                  </button>

                  <button
                    onClick={() => setShowLoopLibrary(!showLoopLibrary)}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium flex items-center gap-2"
                  >
                    <Music className="w-4 h-4" />
                    Loops
                  </button>
                </div>
              </div>

              {/* Timeline */}
              <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <div className="flex border-b border-white/10">
                  <div className="w-48 p-4 border-r border-white/10">
                    <span className="text-sm font-medium">Tracks</span>
                  </div>
                  <div className="flex-1 relative h-12 bg-slate-900/50">
                    <div className="absolute inset-0 flex items-end px-4 text-xs text-slate-500 font-mono">
                      {[0, 10, 20, 30, 40, 50, 60].map((time) => (
                        <div key={time} className="flex-1 text-center">
                          {formatTime(time)}
                        </div>
                      ))}
                    </div>
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                      style={{ left: `${(currentTime / 60) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="divide-y divide-white/10">
                  {selectedProject.tracks?.map((track: any) => (
                    <div key={track.id} className="flex">
                      <div className="w-48 p-4 border-r border-white/10 flex flex-col gap-2">
                        <span className="font-medium text-sm">{track.name}</span>
                        <div className="flex items-center gap-2">
                          <Volume2 className="w-3 h-3 text-slate-400" />
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            defaultValue={track.volume || 1}
                            className="flex-1"
                          />
                        </div>
                      </div>
                      <div className="flex-1 h-24 relative bg-slate-900/30">
                        {selectedProject.clips
                          ?.filter((clip: any) => clip.track_id === track.id)
                          .map((clip: any) => (
                            <div
                              key={clip.id}
                              className="absolute top-2 bottom-2 rounded-lg cursor-move flex items-center px-3"
                              style={{
                                left: `${(clip.start_time / 60) * 100}%`,
                                width: `${(clip.duration / 60) * 100}%`,
                                backgroundColor: clip.color || track.color,
                              }}
                            >
                              <span className="text-xs font-medium truncate">{clip.name}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}

                  {(!selectedProject.tracks || selectedProject.tracks.length === 0) && (
                    <div className="flex">
                      <div className="w-48 p-4 border-r border-white/10">
                        <span className="text-sm text-slate-400">No tracks yet</span>
                      </div>
                      <div className="flex-1 h-24 flex items-center justify-center text-slate-500">
                        Click "Add Track" to get started
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {showLoopLibrary && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">Loop Library</h2>
                  <button onClick={() => setShowLoopLibrary(false)} className="p-2 hover:bg-white/10 rounded-lg">
                    ✕
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-center">
                    <Music className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">
                      <a href="/voice-studio/admin/loops" className="text-emerald-400 hover:underline">
                        Manage loops in library
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          {/* Single Track Mode - BandLab Style with Trim/Fade/Pan */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            {/* Transport Controls */}
            <div className="flex items-center gap-4 mb-6">
              <button
                onClick={handlePlayPause}
                className="w-14 h-14 bg-emerald-600 hover:bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-600/30"
              >
                {isPlaying ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7" />}
              </button>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Waveform className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm text-slate-400">Waveform</span>
                  <span className="text-xs text-slate-500 ml-auto">
                    {isSelecting ? 'Click to set selection end' : 'Click to seek, drag to select'}
                  </span>
                </div>
                <canvas
                  ref={waveformCanvasRef}
                  width={800}
                  height={100}
                  className="w-full h-24 bg-slate-900 rounded-lg cursor-crosshair"
                  onClick={handleWaveformClick}
                  onMouseDown={() => setIsSelecting(true)}
                  onMouseUp={() => setIsSelecting(false)}
                  onMouseMove={handleWaveformDrag}
                />
              </div>

              <div className="w-48 space-y-2">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-slate-400" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-xs text-slate-400 w-8">{Math.round(volume * 100)}%</span>
                </div>
                <div className="text-center font-mono text-sm">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={(e) => handleSeek(parseFloat(e.target.value))}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            {/* Edit Tools */}
            <div className="flex items-center gap-2 mb-6 p-4 bg-white/5 rounded-xl">
              <button
                onClick={() => setIsSelecting(!isSelecting)}
                className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                  isSelecting ? 'bg-emerald-600 text-white' : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                <Maximize2 className="w-4 h-4" />
                {isSelecting ? 'Selecting...' : 'Select Region'}
              </button>
              
              {selectionStart !== null && selectionEnd !== null && (
                <>
                  <button
                    onClick={handleTrim}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium flex items-center gap-2"
                  >
                    <Scissors className="w-4 h-4" />
                    Trim
                  </button>
                  <button
                    onClick={handleCrop}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Crop
                  </button>
                  <button
                    onClick={() => { setSelectionStart(null); setSelectionEnd(null); }}
                    className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-medium"
                  >
                    Clear Selection
                  </button>
                </>
              )}
            </div>

            {/* Pan and Fade Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {/* Pan Control */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm font-medium">Pan</span>
                  <span className="text-xs text-slate-400 ml-auto">{pan < 0 ? 'L' : pan > 0 ? 'R' : 'C'}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-slate-400">L</span>
                  <input
                    type="range"
                    min="-1"
                    max="1"
                    step="0.01"
                    value={pan}
                    onChange={(e) => handlePanChange(parseFloat(e.target.value))}
                    className="flex-1 h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <span className="text-xs text-slate-400">R</span>
                </div>
              </div>

              {/* Fade Controls */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm font-medium">Fade</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span>Fade In</span>
                      <span>{fadeIn.toFixed(2)}s</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="5"
                      step="0.1"
                      value={fadeIn}
                      onChange={(e) => setFadeIn(parseFloat(e.target.value))}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span>Fade Out</span>
                      <span>{fadeOut.toFixed(2)}s</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="5"
                      step="0.1"
                      value={fadeOut}
                      onChange={(e) => setFadeOut(parseFloat(e.target.value))}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Effects Rack */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* EQ */}
              <div className={`bg-white/5 border rounded-xl p-4 transition-colors border-white/10`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-white/10 text-slate-400">
                      <Sliders className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold">EQ</h3>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">Low</label>
                    <input
                      type="range"
                      min="-12"
                      max="12"
                      value={0}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">Mid</label>
                    <input
                      type="range"
                      min="-12"
                      max="12"
                      value={0}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">High</label>
                    <input
                      type="range"
                      min="-12"
                      max="12"
                      value={0}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Reverb */}
              <div className={`bg-white/5 border rounded-xl p-4 transition-colors border-white/10`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-white/10 text-slate-400">
                      <Music className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold">Reverb</h3>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">Decay</label>
                    <input
                      type="range"
                      min="0.1"
                      max="5"
                      step="0.1"
                      value={1.5}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">Wet/Dry</label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={0.3}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Compression */}
              <div className={`bg-white/5 border rounded-xl p-4 transition-colors border-white/10`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-white/10 text-slate-400">
                      <Settings2 className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold">Compressor</h3>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">Threshold</label>
                    <input
                      type="range"
                      min="-60"
                      max="0"
                      value={-20}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">Ratio</label>
                    <input
                      type="range"
                      min="1"
                      max="20"
                      value={4}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Denoise */}
              <div className={`bg-white/5 border rounded-xl p-4 transition-colors border-white/10`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-white/10 text-slate-400">
                      <Waveform className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold">Denoise</h3>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">Amount</label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={0.5}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recording Selector */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-4">Approved Recordings</h2>
            {isLoading ? (
              <div className="text-center py-8 text-slate-400">Loading recordings...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recordings.map((recording) => (
                  <button
                    key={recording.id}
                    onClick={() => setSelectedRecording(recording)}
                    className={`p-4 rounded-xl text-left transition-colors ${
                      selectedRecording?.id === recording.id
                        ? 'bg-emerald-600/20 border border-emerald-500'
                        : 'bg-white/5 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <h3 className="font-medium">{recording.dialogue_line?.character?.name || 'Unknown'}</h3>
                    <p className="text-sm text-slate-400 mt-1 line-clamp-2">
                      {recording.dialogue_line?.yoruba_dialogue || 'No dialogue'}
                    </p>
                    <p className="text-xs text-emerald-400 mt-2">✓ Approved</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
