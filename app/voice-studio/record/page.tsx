'use client'

import { useEffect, useState, useRef } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Mic, Play, Square, RotateCcw, Save, ArrowLeft, Clock, Volume2, VolumeX, Home, User, AudioLines, FileText } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

// Extract YouTube video ID
function getYouTubeId(url: string): string | null {
  if (!url) return null
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  console.log('No pattern matched for URL:', url)
  return null
}

// Generate YouTube embed URL with start time
function getYouTubeEmbedUrl(videoId: string, startTime: number, muted: boolean = false): string {
  return `https://www.youtube.com/embed/${videoId}?` +
    `rel=0&` + // Don't show related videos
    `modestbranding=1&` + // Minimal YouTube branding
    `controls=1&` + // Show video controls (play/pause, seek)
    `disablekb=0&` + // Enable keyboard controls
    `fs=0&` + // Disable fullscreen
    `iv_load_policy=3&` + // Hide annotations
    `showinfo=0&` + // Hide video info
    `playsinline=1&` + // Play inline on mobile
    `autoplay=1&` + // Autoplay the video
    `start=${startTime}&` +
    `mute=${muted ? 1 : 0}`
}

export default function RecordingPage() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [assignments, setAssignments] = useState<any[]>([])
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null)
  const [dialogueLines, setDialogueLines] = useState<any[]>([])
  const [selectedLine, setSelectedLine] = useState<any>(null)
  const [videoClips, setVideoClips] = useState<any[]>([])
  const [selectedScene, setSelectedScene] = useState<any>(null)
  const [videoMuted, setVideoMuted] = useState(false)
  const [loading, setLoading] = useState(true)

  // Recording state
  const [isRecording, setIsRecording] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null)
  const [recordingTime, setRecordingTime] = useState(0)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!userId) {
      router.push('/sign-in?redirect_url=/voice-studio/record')
      return
    }
    loadAssignments()
  }, [userId])

  const loadAssignments = async () => {
    try {
      const res = await fetch('/api/voice-studio/assignments')
      const data = await res.json()
      if (res.ok) {
        const userAssignments = data.filter((a: any) => a.volunteer?.email === user?.emailAddresses?.[0]?.emailAddress)
        setAssignments(userAssignments)
      }
    } catch (error) {
      console.error('Failed to load assignments:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadDialogueLines = async (characterId: string) => {
    try {
      const res = await fetch('/api/voice-studio/dialogue')
      const data = await res.json()
      if (res.ok) {
        const characterLines = data.filter((d: any) => d.character_id === characterId)
        setDialogueLines(characterLines)

        // Group dialogue lines by scene
        const scenesMap = new Map()
        characterLines.forEach((line: any) => {
          const sceneId = line.scene_id || line.video_clip?.scene_id
          if (sceneId && !scenesMap.has(sceneId)) {
            // Try to get episode number from line.episode first, then from line.scene.episode
            let episodeNumber = line.episode?.episode_number || line.scene?.episode?.episode_number
            const episodeTitle = line.episode?.title || line.scene?.episode?.title || 'Episode'

            // If episode_number is not set, try to extract it from the title
            if (!episodeNumber && episodeTitle) {
              const match = episodeTitle.match(/Episode\s+(\d+)/i)
              if (match) {
                episodeNumber = parseInt(match[1])
              }
            }

            const displayTitle = episodeNumber ? `Episode ${episodeNumber}` : episodeTitle
            // Use video_clip if available, otherwise fall back to scene.video_url
            const videoClip = line.video_clip || (line.scene?.video_url ? { video_url: line.scene.video_url } : null)
            scenesMap.set(sceneId, {
              id: sceneId,
              scene_number: line.scene?.scene_number || '?',
              episode_title: displayTitle,
              episode_number: episodeNumber || 0,
              video_clip: videoClip,
              lines: []
            })
          }
          if (sceneId && scenesMap.has(sceneId)) {
            scenesMap.get(sceneId).lines.push(line)
          }
        })

        // Sort scenes: latest (highest episode, then highest scene) at the top
        const sortedScenes = Array.from(scenesMap.values()).sort((a, b) => {
          // First sort by episode number (descending)
          if (b.episode_number !== a.episode_number) {
            return b.episode_number - a.episode_number
          }
          // Then sort by scene number (descending)
          return b.scene_number - a.scene_number
        })

        setVideoClips(sortedScenes)
      }
    } catch (error) {
      console.error('Failed to load dialogue:', error)
    }
  }

  const startCountdown = () => {
    setCountdown(3)
    let count = 3
    countdownIntervalRef.current = setInterval(() => {
      count--
      setCountdown(count)
      if (count <= 0) {
        clearInterval(countdownIntervalRef.current!)
        startRecording()
      }
    }, 1000)
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 48000,
          channelCount: 1
        }
      })
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 128000
      })
      audioChunksRef.current = []

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm;codecs=opus' })
        setRecordedBlob(blob)
        setRecordedUrl(URL.createObjectURL(blob))
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorderRef.current.start()
      setIsRecording(true)
      setRecordingTime(0)

      timerIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 0.1)
      }, 100)
    } catch (error) {
      console.error('Failed to start recording:', error)
      alert('Failed to access microphone. Please grant permission.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      clearInterval(timerIntervalRef.current!)
    }
  }

  const saveRecording = async () => {
    if (!recordedBlob || !selectedLine) return

    try {
      const formData = new FormData()
      formData.append('audio', recordedBlob, 'recording.webm')
      formData.append('dialogue_line_id', selectedLine.id)
      formData.append('volunteer_id', userId!)
      formData.append('duration', recordingTime.toString())
      formData.append('reference_video_url', selectedLine.video_clip?.video_url || selectedLine.scene?.video_url || '')

      const res = await fetch('/api/voice-studio/recordings', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const errorData = await res.json()
        alert('Failed to save recording: ' + (errorData.error || 'Unknown error'))
        return
      }

      alert('Recording saved successfully!')
      // Reset recording state for next take
      setRecordedBlob(null)
      setRecordedUrl(null)
      setRecordingTime(0)
      setCountdown(0)
    } catch (error) {
      console.error('Failed to save recording:', error)
      alert('Failed to save recording. Please try again.')
    }
  }

  const playVideoAtTimestamp = (timestamp: number) => {
    const video = document.querySelector('iframe') as HTMLIFrameElement
    if (video) {
      const youtubeId = getYouTubeId(selectedLine?.video_clip?.video_url || '')
      if (youtubeId) {
        video.src = getYouTubeEmbedUrl(youtubeId, timestamp)
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    )
  }

  if (assignments.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white pb-24">
        <div className="px-4 py-6">
          <div className="w-full lg:max-w-4xl lg:mx-auto">
            <div className="flex items-center gap-4 mb-4">
              <Link
                href="/voice-studio/dashboard"
                className="w-10 h-10 bg-[#2a2a4a] rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-xl font-cormorant font-semibold">Recording Studio</h1>
            </div>
          </div>
        </div>

        <div className="px-4 py-6">
          <div className="w-full lg:max-w-4xl lg:mx-auto bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 text-center">
            <div className="w-20 h-20 bg-slate-500/20 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-6">
              <Mic className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">No Assignments Yet</h2>
            <p className="text-slate-400 mb-6 text-sm">
              You haven't been assigned to any characters yet. Contact the production team to get started.
            </p>
            <Link
              href="/voice-studio/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-[#12122a] border-t border-[#2a2a4a] z-50">
          <div className="w-full lg:max-w-4xl lg:mx-auto px-2 overflow-x-auto">
            <div className="flex items-center justify-around py-2 min-w-max">
              <Link
                href="/voice-studio/dashboard"
                className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
              >
                <Home className="w-5 h-5" />
                <span className="text-[10px]">Home</span>
              </Link>

              <button className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400">
                <User className="w-5 h-5" />
                <span className="text-[10px]">Characters</span>
              </button>

              <button className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-amber-400">
                <AudioLines className="w-5 h-5" />
                <span className="text-[10px]">Record</span>
              </button>

              <Link
                href="/voice-studio/submissions"
                className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
              >
                <FileText className="w-5 h-5" />
                <span className="text-[10px]">Submit</span>
              </Link>

              <Link
                href="/voice-studio/profile"
                className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
              >
                <User className="w-5 h-5" />
                <span className="text-[10px]">Profile</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white pb-24 overflow-x-hidden">
      <div className="w-full lg:max-w-4xl lg:mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              href="/voice-studio/dashboard"
              className="w-10 h-10 bg-[#2a2a4a] rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-cormorant font-semibold">Recording Studio</h1>
          </div>
        </div>

        {!selectedAssignment ? (
          <div className="space-y-4 pb-32">
            <h2 className="text-xl font-semibold mb-4">Select Your Character</h2>
            {assignments.map((assignment) => (
              <button
                key={assignment.id}
                onClick={() => {
                  setSelectedAssignment(assignment)
                  loadDialogueLines(assignment.character_id)
                }}
                className="w-full bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 text-left hover:border-amber-400/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">{assignment.character?.name}</h3>
                    <p className="text-sm text-slate-400">{assignment.character?.description}</p>
                  </div>
                  <Play className="w-8 h-8 text-emerald-400" />
                </div>
              </button>
            ))}
          </div>
        ) : !selectedScene ? (
          <div className="space-y-6 pb-32">
            <button
              onClick={() => {
                setSelectedAssignment(null)
                setDialogueLines([])
                setVideoClips([])
                setSelectedScene(null)
              }}
              className="text-slate-400 hover:text-white mb-4 inline-block"
            >
              ← Back to characters
            </button>

            <h2 className="text-xl font-semibold mb-4">Select a Scene to Record</h2>
            <p className="text-sm text-slate-400 mb-6">
              Choose a scene to see the video and all your dialogue lines for that scene.
            </p>

            {videoClips.length === 0 ? (
              <p className="text-slate-500">No scenes available for this character.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {videoClips.map((scene) => (
                  <button
                    key={scene.id}
                    onClick={() => setSelectedScene(scene)}
                    className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 text-left hover:border-amber-400/50 transition-colors"
                  >
                    <h3 className="text-xl font-semibold mb-2">
                      {scene.episode_title} • Scene {scene.scene_number}
                    </h3>
                    <p className="text-sm text-slate-400 mb-3">
                      {scene.lines.length} dialogue line{scene.lines.length !== 1 ? 's' : ''}
                    </p>
                    <div className="flex items-center gap-2 text-amber-400 text-sm">
                      <Play className="w-4 h-4" />
                      <span>Click to see video & dialogue</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <button
              onClick={() => {
                setSelectedScene(null)
                setSelectedLine(null)
                setRecordedBlob(null)
                setRecordedUrl(null)
                setRecordingTime(0)
                setCountdown(0)
                setIsRecording(false)
              }}
              className="text-slate-400 hover:text-white mb-4 inline-block"
            >
              ← Back to scenes
            </button>

            <div className="flex flex-col gap-4 pb-32">
              {/* Video Section - Fixed height */}
              <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4 shrink-0">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold">
                    {selectedScene.episode_title} • Scene {selectedScene.scene_number}
                  </h2>
                  <button
                    onClick={() => setVideoMuted(!videoMuted)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-2 ${
                      videoMuted ? 'bg-red-600 hover:bg-red-500' : 'bg-slate-700 hover:bg-slate-600'
                    }`}
                  >
                    {videoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    {videoMuted ? 'Muted' : 'Sound On'}
                  </button>
                </div>
                {selectedScene.video_clip ? (
                  <div className="relative">
                    <div className="aspect-video bg-black rounded-lg overflow-hidden relative max-h-64">
                      {(() => {
                        const videoUrl = selectedScene.video_clip.video_url
                        const videoId = getYouTubeId(videoUrl)
                        if (videoId) {
                          const embedUrl = getYouTubeEmbedUrl(videoId, 0, videoMuted)
                          return (
                            <iframe
                              key={videoMuted ? 'muted' : 'unmuted'}
                              src={embedUrl}
                              className="w-full h-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              title="YouTube video player"
                            />
                          )
                        }
                        return (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 p-4 text-center">
                            <p className="font-semibold mb-2">Video not available</p>
                            <a
                              href={videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300 underline"
                            >
                              Open in YouTube
                            </a>
                          </div>
                        )
                      })()}
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="aspect-video bg-black rounded-lg overflow-hidden relative max-h-64 flex flex-col items-center justify-center text-slate-500 p-4 text-center">
                      <p className="font-semibold mb-2">No video linked to this scene</p>
                      <p className="text-sm">Contact the production team to add a video reference for this scene.</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Dialogue Lines Section - Scrollable */}
              <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4 flex-1 overflow-y-auto max-h-48">
                <h2 className="text-lg font-semibold mb-3">Your Dialogue Lines</h2>
                <div className="space-y-2">
                  {selectedScene.lines.map((line: any) => (
                    <div
                      key={line.id}
                      onClick={() => setSelectedLine(line)}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedLine?.id === line.id
                          ? 'bg-emerald-500/20 border-emerald-500'
                          : 'bg-[#0a0a1a] border-[#2a2a4a] hover:border-amber-400/50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-sm mb-1">{line.yoruba_dialogue || line.yoruba_text || 'Dialogue'}</p>
                          <p className="text-xs text-slate-400 mb-1">{line.english_interpretation || line.english_text || ''}</p>
                          <p className="text-[10px] text-slate-500">
                            {line.episode?.title || 'Episode'} • Scene {line.scene?.scene_number || '?'} • {line.start_timestamp}s - {line.end_timestamp}s
                          </p>
                        </div>
                        <Play className="w-5 h-5 text-emerald-400 mt-1 shrink-0" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recording Section - Fixed at bottom when selected */}
              {selectedLine && (
                <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4 shrink-0">
                  <h2 className="text-sm font-semibold mb-2">Record: {selectedLine.yoruba_dialogue || selectedLine.yoruba_text || 'Dialogue'}</h2>
                  <p className="text-xs text-slate-400 mb-3">{selectedLine.english_interpretation || selectedLine.english_text || ''}</p>

                  {!recordedBlob ? (
                    <div className="space-y-3">
                      {!isRecording && countdown === 0 ? (
                        <button
                          onClick={startCountdown}
                          className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                        >
                          <Mic className="w-5 h-5" />
                          Start Recording
                        </button>
                      ) : countdown > 0 ? (
                        <div className="text-center py-4">
                          <p className="text-4xl font-bold text-red-500 mb-1">{countdown}</p>
                          <p className="text-slate-400 text-xs">Get ready...</p>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <div className="flex items-center justify-center gap-2 mb-2">
                            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                            <p className="text-sm font-semibold">Recording...</p>
                          </div>
                          <p className="text-2xl font-mono text-red-500 mb-2">
                            {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
                          </p>
                          <button
                            onClick={stopRecording}
                            className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
                          >
                            Stop Recording
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <audio controls src={recordedUrl} className="w-full h-10" />
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setRecordedBlob(null)
                            setRecordedUrl(null)
                            setRecordingTime(0)
                            setCountdown(0)
                          }}
                          className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white text-xs font-medium rounded-lg transition-colors"
                        >
                          <RotateCcw className="w-4 h-4 inline mr-1" />
                          Retake
                        </button>
                        <button
                          onClick={saveRecording}
                          className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg transition-colors"
                        >
                          <Save className="w-4 h-4 inline mr-1" />
                          Save
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#12122a] border-t border-[#2a2a4a] z-50">
        <div className="w-full lg:max-w-4xl lg:mx-auto px-2 overflow-x-auto">
          <div className="flex items-center justify-around py-2 min-w-max">
            <Link
              href="/voice-studio/dashboard"
              className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
            >
              <Home className="w-5 h-5" />
              <span className="text-[10px]">Home</span>
            </Link>

            <button className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400">
              <User className="w-5 h-5" />
              <span className="text-[10px]">Characters</span>
            </button>

            <button className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-amber-400">
              <AudioLines className="w-5 h-5" />
              <span className="text-[10px]">Record</span>
            </button>

            <Link
              href="/voice-studio/submissions"
              className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
            >
              <FileText className="w-5 h-5" />
              <span className="text-[10px]">Submit</span>
            </Link>

            <Link
              href="/voice-studio/profile"
              className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
            >
              <User className="w-5 h-5" />
              <span className="text-[10px]">Profile</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
