'use client'

import { useEffect, useState, useRef } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Mic, Play, Square, RotateCcw, Save, ArrowLeft, Clock, Volume2, VolumeX } from 'lucide-react'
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
  return `https://www.youtube.com/embed/${videoId}?start=${startTime}&autoplay=0&controls=1&rel=0&mute=${muted ? 1 : 0}`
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
  const [videoLoaded, setVideoLoaded] = useState(false)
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
            scenesMap.set(sceneId, {
              id: sceneId,
              scene_number: line.scene?.scene_number || '?',
              episode_title: line.episode?.title || 'Episode',
              video_clip: line.video_clip,
              lines: []
            })
          }
          if (sceneId && scenesMap.has(sceneId)) {
            scenesMap.get(sceneId).lines.push(line)
          }
        })
        setVideoClips(Array.from(scenesMap.values()))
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
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorderRef.current = new MediaRecorder(stream)
      audioChunksRef.current = []

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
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
      retakeRecording()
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
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    )
  }

  if (assignments.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
          <Mic className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">No Assignments Yet</h2>
          <p className="text-slate-400 mb-6">
            You haven't been assigned to any characters yet. Contact the production team to get started.
          </p>
          <Link
            href="/voice-studio/dashboard"
            className="inline-block px-6 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/voice-studio/dashboard" className="text-slate-400 hover:text-white mb-2 inline-block">
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold">Recording Studio</h1>
          </div>
        </div>

        {!selectedAssignment ? (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-4">Select Your Character</h2>
            {assignments.map((assignment) => (
              <button
                key={assignment.id}
                onClick={() => {
                  setSelectedAssignment(assignment)
                  loadDialogueLines(assignment.character_id)
                }}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-6 text-left hover:bg-white/10 transition-colors"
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
          <div className="space-y-6">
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
                    onClick={() => {
                      setSelectedScene(scene)
                      setVideoLoaded(false)
                    }}
                    className="bg-white/5 border border-white/10 rounded-xl p-6 text-left hover:bg-white/10 transition-colors"
                  >
                    <h3 className="text-xl font-semibold mb-2">
                      {scene.episode_title} • Scene {scene.scene_number}
                    </h3>
                    <p className="text-sm text-slate-400 mb-3">
                      {scene.lines.length} dialogue line{scene.lines.length !== 1 ? 's' : ''}
                    </p>
                    {scene.video_clip && (
                      <div className="aspect-video bg-black rounded-lg overflow-hidden">
                        {(() => {
                          const videoId = getYouTubeId(scene.video_clip.video_url)
                          if (videoId) {
                            return (
                              <iframe
                                src={getYouTubeEmbedUrl(videoId, 0, videoMuted)}
                                className="w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            )
                          }
                          return (
                            <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm">
                              Invalid video URL
                            </div>
                          )
                        })()}
                      </div>
                    )}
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
                setVideoLoaded(false)
              }}
              className="text-slate-400 hover:text-white mb-4 inline-block"
            >
              ← Back to scenes
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Video Section */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">
                    {selectedScene.episode_title} • Scene {selectedScene.scene_number}
                  </h2>
                  <button
                    onClick={() => setVideoMuted(!videoMuted)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                      videoMuted ? 'bg-red-600 hover:bg-red-500' : 'bg-slate-700 hover:bg-slate-600'
                    }`}
                  >
                    {videoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    {videoMuted ? 'Muted' : 'Sound On'}
                  </button>
                </div>
                {selectedScene.video_clip && (
                  <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4">
                    {(() => {
                      const videoUrl = selectedScene.video_clip.video_url
                      const videoId = getYouTubeId(videoUrl)
                      console.log('=== VIDEO DEBUG ===')
                      console.log('Raw URL:', videoUrl)
                      console.log('Video ID:', videoId)
                      console.log('Is valid:', !!videoId)
                      if (videoId) {
                        const embedUrl = getYouTubeEmbedUrl(videoId, 0, videoMuted)
                        console.log('Embed URL:', embedUrl)
                        if (!videoLoaded) {
                          return (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800">
                              <div className="text-center">
                                <Play className="w-16 h-16 text-emerald-400 mb-4 mx-auto" />
                                <p className="text-white font-semibold mb-2">Click to play video</p>
                                <p className="text-slate-400 text-sm mb-4">
                                  {videoMuted ? 'Video will start muted' : 'Video will start with sound'}
                                </p>
                                <button
                                  onClick={() => setVideoLoaded(true)}
                                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
                                >
                                  Load Video
                                </button>
                                <div className="mt-4 pt-4 border-t border-white/10">
                                  <a
                                    href={videoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-400 hover:text-blue-300 text-sm underline"
                                  >
                                    Or open in YouTube
                                  </a>
                                </div>
                              </div>
                            </div>
                          )
                        }
                        return (
                          <div className="relative w-full h-full">
                            <iframe
                              key={videoMuted ? 'muted' : 'unmuted'}
                              src={embedUrl}
                              className="w-full h-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                              allowFullScreen
                              title="YouTube video player"
                            />
                            <button
                              onClick={() => setVideoLoaded(false)}
                              className="absolute top-2 right-2 px-3 py-1 bg-black/70 hover:bg-black/90 rounded text-white text-sm transition-colors"
                            >
                              Close
                            </button>
                          </div>
                        )
                      }
                      return (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 p-4 text-center">
                          <p className="font-semibold mb-2">Video not available</p>
                          <p className="text-sm mb-3">URL: {videoUrl?.substring(0, 50)}...</p>
                          <a
                            href={videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:text-blue-300 underline"
                          >
                            Open video in new tab
                          </a>
                        </div>
                      )
                    })()}
                  </div>
                )}
                <p className="text-xs text-slate-500">
                  💡 {videoMuted ? 'Video is muted to prevent audio interference during recording.' : 'Use headphones to hear the video while recording without audio interference.'}
                </p>
              </div>

              {/* Dialogue Lines Section */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h2 className="text-xl font-semibold mb-4">Your Dialogue Lines</h2>
                <div className="space-y-3">
                  {selectedScene.lines.map((line: any) => (
                    <div
                      key={line.id}
                      onClick={() => setSelectedLine(line)}
                      className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                        selectedLine?.id === line.id
                          ? 'bg-emerald-500/20 border-emerald-500'
                          : 'bg-white/5 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-lg mb-1">{line.yoruba_dialogue || line.yoruba_text || 'Dialogue'}</p>
                          <p className="text-sm text-slate-400 mb-2">{line.english_interpretation || line.english_text || ''}</p>
                          <p className="text-xs text-slate-500">
                            {line.episode?.title || 'Episode'} • Scene {line.scene?.scene_number || '?'} • {line.start_timestamp}s - {line.end_timestamp}s
                          </p>
                        </div>
                        <Play className="w-6 h-6 text-emerald-400 mt-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recording Section */}
            {selectedLine && (
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h2 className="text-xl font-semibold mb-4">Record: {selectedLine.yoruba_dialogue || selectedLine.yoruba_text || 'Dialogue'}</h2>
                <p className="text-sm text-slate-400 mb-4">{selectedLine.english_interpretation || selectedLine.english_text || ''}</p>

                {!recordedBlob ? (
                  <div className="space-y-4">
                    {!isRecording && countdown === 0 ? (
                      <button
                        onClick={startCountdown}
                        className="w-full py-4 bg-red-600 hover:bg-red-500 rounded-xl text-lg font-semibold transition-colors flex items-center justify-center gap-2"
                      >
                        <Mic className="w-6 h-6" />
                        Start Recording
                      </button>
                    ) : countdown > 0 ? (
                      <div className="text-center py-8">
                        <p className="text-6xl font-bold text-red-500 mb-2">{countdown}</p>
                        <p className="text-slate-400">Get ready...</p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <div className="flex items-center justify-center gap-2 mb-4">
                          <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
                          <p className="text-xl font-semibold">Recording...</p>
                        </div>
                        <p className="text-3xl font-mono text-red-500 mb-4">
                          {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
                        </p>
                        <button
                          onClick={stopRecording}
                          className="px-8 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
                        >
                          Stop Recording
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <audio controls src={recordedUrl} className="w-full" />
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          setRecordedBlob(null)
                          setRecordedUrl(null)
                          setRecordingTime(0)
                          setCountdown(0)
                        }}
                        className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
                      >
                        <RotateCcw className="w-5 h-5 inline mr-2" />
                        Retake
                      </button>
                      <button
                        onClick={saveRecording}
                        className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
                      >
                        <Save className="w-5 h-5 inline mr-2" />
                        Save Recording
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
