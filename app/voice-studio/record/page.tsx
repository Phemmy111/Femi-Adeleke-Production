'use client'

import { useEffect, useState, useRef } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Mic, Play, Square, RotateCcw, Save, ArrowLeft, Clock } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

// Extract YouTube video ID
function getYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([^&\n?#]+)/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

// Generate YouTube embed URL with start time
function getYouTubeEmbedUrl(videoId: string, startTime: number): string {
  return `https://www.youtube.com/embed/${videoId}?` +
    `start=${startTime}&` +
    `rel=0&` +
    `modestbranding=1&` +
    `controls=1&` +
    `disablekb=0&` +
    `fs=1&` +
    `iv_load_policy=3&` +
    `showinfo=0&` +
    `playsinline=1&` +
    `mute=1`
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
  const [loading, setLoading] = useState(true)

  // Recording state
  const [isRecording, setIsRecording] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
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

        // Load video clips for this character's production
        if (selectedAssignment?.character?.production_id) {
          loadVideoClips(selectedAssignment.character.production_id)
        }
      }
    } catch (error) {
      console.error('Failed to load dialogue:', error)
    }
  }

  const loadVideoClips = async (productionId: string) => {
    try {
      console.log('Loading video clips for production:', productionId)
      const res = await fetch('/api/voice-studio/clips')
      const data = await res.json()
      console.log('All clips loaded:', data)
      if (res.ok) {
        const productionClips = data.filter((c: any) => c.scene?.episode?.production_id === productionId)
        console.log('Filtered clips for production:', productionClips)
        setVideoClips(productionClips)
      }
    } catch (error) {
      console.error('Failed to load video clips:', error)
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

  const playRecording = () => {
    if (recordedUrl) {
      const audio = new Audio(recordedUrl)
      audio.play()
      setIsPlaying(true)
      audio.onended = () => setIsPlaying(false)
    }
  }

  const retakeRecording = () => {
    setRecordedBlob(null)
    setRecordedUrl(null)
    setRecordingTime(0)
    setCountdown(0)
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
        ) : !selectedLine ? (
          <div className="space-y-6">
            <button
              onClick={() => {
                setSelectedAssignment(null)
                setDialogueLines([])
                setVideoClips([])
              }}
              className="text-slate-400 hover:text-white mb-4 inline-block"
            >
              ← Back to characters
            </button>

            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-4">Video Reference Clips</h2>
              <p className="text-sm text-slate-400 mb-4">
                Watch these clips to understand the scene before recording your dialogue lines.
              </p>
              {videoClips.length === 0 ? (
                <p className="text-slate-500">No video clips available for this production.</p>
              ) : (
                <div className="space-y-6">
                  {Object.entries(
                    videoClips.reduce((acc: any, clip) => {
                      const episodeTitle = clip.scene?.episode?.title || 'Unknown Episode'
                      const sceneNumber = clip.scene?.scene_number || 0
                      const key = `${episodeTitle}-Scene ${sceneNumber}`
                      if (!acc[key]) {
                        acc[key] = { episode: episodeTitle, scene: sceneNumber, clips: [] }
                      }
                      acc[key].clips.push(clip)
                      return acc
                    }, {})
                  ).map(([key, group]: [string, any]) => (
                    <div key={key} className="bg-white/5 border border-white/10 rounded-xl p-4">
                      <h3 className="font-semibold mb-3 text-emerald-400">
                        {group.episode} - Scene {group.scene}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {group.clips.map((clip: any) => (
                          <div key={clip.id} className="bg-white/5 border border-white/10 rounded-lg p-3">
                            <h4 className="font-medium mb-2 text-sm">{clip.title}</h4>
                            <div className="aspect-video bg-black rounded-lg overflow-hidden">
                              <iframe
                                src={getYouTubeEmbedUrl(
                                  getYouTubeId(clip.video_url)!,
                                  0
                                )}
                                className="w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <h2 className="text-xl font-semibold mb-4">Select Dialogue Line</h2>
            {dialogueLines.map((line) => (
              <button
                key={line.id}
                onClick={() => setSelectedLine(line)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-6 text-left hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-2xl font-semibold text-emerald-400 mb-2">{line.yoruba_dialogue}</p>
                    <p className="text-slate-400 mb-1">{line.english_interpretation}</p>
                    <p className="text-sm text-slate-500 mt-2">
                      {line.episode?.title} • Scene {line.scene?.scene_number} • {line.start_timestamp}s - {line.end_timestamp}s
                    </p>
                  </div>
                  <Play className="w-8 h-8 text-emerald-400 ml-4" />
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            <button
              onClick={() => setSelectedLine(null)}
              className="text-slate-400 hover:text-white mb-4 inline-block"
            >
              ← Back to dialogue lines
            </button>

            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-4">{selectedLine.yoruba_dialogue}</h2>
              <p className="text-slate-400 mb-2">{selectedLine.english_interpretation}</p>
              {selectedLine.acting_instructions && (
                <p className="text-sm text-slate-500 italic mb-4">{selectedLine.acting_instructions}</p>
              )}
              <p className="text-sm text-slate-400">Emotion: {selectedLine.emotion}</p>
              <p className="text-sm text-slate-400">Timestamp: {selectedLine.start_timestamp}s - {selectedLine.end_timestamp}s</p>
            </div>

            {selectedLine.video_clip?.video_url && (
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">Video Reference</h3>
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <iframe
                    src={getYouTubeEmbedUrl(
                      getYouTubeId(selectedLine.video_clip.video_url)!,
                      selectedLine.start_timestamp
                    )}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Video is muted during recording to prevent audio interference
                </p>
                <button
                  onClick={() => playVideoAtTimestamp(selectedLine.start_timestamp)}
                  className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors"
                >
                  <Play className="w-4 h-4 inline mr-2" />
                  Play from timestamp
                </button>
              </div>
            )}

            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Recording</h3>

              {countdown > 0 && (
                <div className="text-center py-8">
                  <div className="text-6xl font-bold text-emerald-400 mb-4">{countdown}</div>
                  <p className="text-slate-400">Recording in...</p>
                </div>
              )}

              {isRecording && (
                <div className="text-center py-8">
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-2xl font-bold text-red-400">Recording...</span>
                  </div>
                  <p className="text-slate-400 flex items-center justify-center gap-2">
                    <Clock className="w-4 h-4" />
                    {recordingTime.toFixed(1)}s
                  </p>
                </div>
              )}

              {!countdown && !isRecording && (
                <div className="space-y-4">
                  {recordedUrl ? (
                    <div className="space-y-4">
                      <audio src={recordedUrl} controls className="w-full" />
                      <div className="flex gap-3">
                        <button
                          onClick={playRecording}
                          disabled={isPlaying}
                          className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors disabled:opacity-50"
                        >
                          <Play className="w-4 h-4 inline mr-2" />
                          {isPlaying ? 'Playing...' : 'Play'}
                        </button>
                        <button
                          onClick={retakeRecording}
                          className="flex-1 px-4 py-3 bg-slate-600 hover:bg-slate-500 rounded-lg font-medium transition-colors"
                        >
                          <RotateCcw className="w-4 h-4 inline mr-2" />
                          Retake
                        </button>
                        <button
                          onClick={saveRecording}
                          className="flex-1 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
                        >
                          <Save className="w-4 h-4 inline mr-2" />
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={startCountdown}
                      className="w-full px-6 py-4 bg-red-600 hover:bg-red-500 rounded-xl font-bold text-lg transition-colors"
                    >
                      <Mic className="w-6 h-6 inline mr-2" />
                      Start Recording
                    </button>
                  )}
                </div>
              )}

              {isRecording && (
                <button
                  onClick={stopRecording}
                  className="w-full px-6 py-4 bg-slate-600 hover:bg-slate-500 rounded-xl font-bold text-lg transition-colors"
                >
                  <Square className="w-6 h-6 inline mr-2" />
                  Stop Recording
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
