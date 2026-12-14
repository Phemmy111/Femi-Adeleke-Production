'use client'

import { useState, useEffect, useRef } from 'react'
import { Play, Pause, Plus, Music, Layers, Volume2, Trash2, Settings } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function TimelineEditorPage() {
  const [projects, setProjects] = useState<any[]>([])
  const [selectedProject, setSelectedProject] = useState<any>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [showLoopLibrary, setShowLoopLibrary] = useState(false)
  const timelineRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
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
        loadProjects()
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
        loadProjects()
      }
    } catch (error) {
      console.error('Error adding track:', error)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    const ms = Math.floor((seconds % 1) * 100)
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Timeline Editor</h1>
        <p className="text-slate-400">
          Multi-track audio editing for dialogue mixing with loops and effects
        </p>
      </div>

      {/* Project Selector */}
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
                  max="100"
                  defaultValue="80"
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
            {/* Timeline Header (Time Ruler) */}
            <div className="flex border-b border-white/10">
              <div className="w-48 p-4 border-r border-white/10">
                <span className="text-sm font-medium">Tracks</span>
              </div>
              <div className="flex-1 relative h-12 bg-slate-900/50">
                {/* Time ruler would go here */}
                <div className="absolute inset-0 flex items-end px-4 text-xs text-slate-500 font-mono">
                  {[0, 10, 20, 30, 40, 50, 60].map((time) => (
                    <div key={time} className="flex-1 text-center">
                      {formatTime(time)}
                    </div>
                  ))}
                </div>
                {/* Playhead */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                  style={{ left: `${(currentTime / 60) * 100}%` }}
                />
              </div>
            </div>

            {/* Tracks */}
            <div ref={timelineRef} className="divide-y divide-white/10">
              {selectedProject.tracks?.map((track: any) => (
                <div key={track.id} className="flex">
                  {/* Track Header */}
                  <div className="w-48 p-4 border-r border-white/10 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{track.name}</span>
                      <div className="flex gap-1">
                        <button className="p-1 hover:bg-white/10 rounded">
                          <Settings className="w-3 h-3 text-slate-400" />
                        </button>
                        <button className="p-1 hover:bg-white/10 rounded">
                          <Trash2 className="w-3 h-3 text-slate-400" />
                        </button>
                      </div>
                    </div>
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

                  {/* Track Timeline */}
                  <div className="flex-1 h-24 relative bg-slate-900/30">
                    {/* Clips */}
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
              <button
                onClick={() => setShowLoopLibrary(false)}
                className="p-2 hover:bg-white/10 rounded-lg"
              >
                ✕
              </button>
            </div>
            <p className="text-slate-400 mb-4">
              Drag loops to the timeline or click to add to selected track
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {/* Loop items would be loaded here */}
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-center">
                <Music className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm text-slate-400">Load loops from library</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
