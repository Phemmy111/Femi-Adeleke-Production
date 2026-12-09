'use client'

import { useEffect, useState } from 'react'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Mic, Play, Pause, Square, RotateCcw, Check, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function RecordingPage() {
  const [user, setUser] = useState<any>(null)
  const [dialogueLine, setDialogueLine] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isRecording, setIsRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [recordingTime, setRecordingTime] = useState(0)
  const [countdown, setCountdown] = useState<number | null>(null)

  useEffect(() => {
    loadDialogueLine()
  }, [])

  const loadDialogueLine = async () => {
    try {
      const clerkAuth = await auth()
      if (!clerkAuth.userId) {
        redirect('/voice-studio/register')
        return
      }
      setUser(clerkAuth)

      const urlParams = new URLSearchParams(window.location.search)
      const dialogueId = urlParams.get('dialogueId')

      if (!dialogueId) {
        redirect('/voice-studio/dashboard')
        return
      }

      // TODO: Fetch dialogue line from database
      setDialogueLine({
        id: dialogueId,
        yoruba_dialogue: 'Ọmọ̀ wà',
        english_interpretation: 'He is there',
        acting_instructions: 'Speak confidently',
        emotion: 'determined',
        character: { name: 'Bọ́lájí' },
        video_clip: { video_url: '', duration_seconds: 30 },
        start_timestamp: 5.0,
        end_timestamp: 8.0
      })
    } catch (error) {
      console.error('Failed to load dialogue line:', error)
    } finally {
      setLoading(false)
    }
  }

  const startRecording = async () => {
    setCountdown(3)
    const countdownInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null) return null
        if (prev === 1) {
          clearInterval(countdownInterval)
          startActualRecording()
          return null
        }
        return prev - 1
      })
    }, 1000)
  }

  const startActualRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      const chunks: BlobPart[] = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data)
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' })
        setAudioBlob(blob)
        setIsRecording(false)
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start(100)
      setIsRecording(true)

      const timerInterval = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)

      setTimeout(() => {
        mediaRecorder.stop()
        clearInterval(timerInterval)
      }, 10000)
    } catch (error) {
      console.error('Failed to start recording:', error)
    }
  }

  const stopRecording = () => {
    setIsRecording(false)
  }

  const playRecording = () => {
    if (audioBlob) {
      const audio = new Audio(URL.createObjectURL(audioBlob))
      audio.play()
    }
  }

  const retakeRecording = () => {
    setAudioBlob(null)
    setRecordingTime(0)
  }

  const saveRecording = async () => {
    if (!audioBlob || !dialogueLine) return
    // TODO: Save to Supabase storage and database
    alert('Recording saved!')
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link
          href="/voice-studio/dashboard"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold mb-2">{dialogueLine?.character?.name}</h1>
              <p className="text-sm text-slate-400">
                {dialogueLine?.production?.title} • Episode {dialogueLine?.episode?.episode_number}
              </p>
            </div>
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded-full">
              {dialogueLine?.emotion}
            </span>
          </div>

          <div className="bg-white/5 rounded-xl p-4 mb-4">
            <p className="text-2xl font-semibold mb-2 text-emerald-400">
              {dialogueLine?.yoruba_dialogue}
            </p>
            <p className="text-slate-400 mb-2">{dialogueLine?.english_interpretation}</p>
            <p className="text-sm text-slate-500 italic">
              {dialogueLine?.acting_instructions}
            </p>
          </div>

          <div className="text-sm text-slate-400 mb-4">
            Timestamp: {dialogueLine?.start_timestamp}s - {dialogueLine?.end_timestamp}s
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <div className="text-center mb-6">
            {countdown !== null ? (
              <div className="text-6xl font-bold text-emerald-400 animate-pulse">
                {countdown}
              </div>
            ) : (
              <div className="text-2xl font-semibold mb-2">
                {isRecording ? 'Recording...' : 'Ready to Record'}
              </div>
            )}
            {isRecording && (
              <div className="text-red-400 font-mono text-xl">
                {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-4">
            {!isRecording && countdown === null && (
              <>
                <button
                  onClick={startRecording}
                  className="w-16 h-16 bg-emerald-600 hover:bg-emerald-500 rounded-full flex items-center justify-center transition-colors"
                >
                  <Mic className="w-8 h-8" />
                </button>
              </>
            )}

            {isRecording && (
              <button
                onClick={stopRecording}
                className="w-16 h-16 bg-red-600 hover:bg-red-500 rounded-full flex items-center justify-center transition-colors"
              >
                <Square className="w-8 h-8" />
              </button>
            )}

            {audioBlob && !isRecording && (
              <>
                <button
                  onClick={playRecording}
                  className="w-12 h-12 bg-blue-600 hover:bg-blue-500 rounded-full flex items-center justify-center transition-colors"
                >
                  <Play className="w-6 h-6" />
                </button>
                <button
                  onClick={retakeRecording}
                  className="w-12 h-12 bg-yellow-600 hover:bg-yellow-500 rounded-full flex items-center justify-center transition-colors"
                >
                  <RotateCcw className="w-6 h-6" />
                </button>
                <button
                  onClick={saveRecording}
                  className="w-12 h-12 bg-emerald-600 hover:bg-emerald-500 rounded-full flex items-center justify-center transition-colors"
                >
                  <Check className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          <div className="mt-6 text-center text-sm text-slate-500">
            {isRecording
              ? 'Speak clearly into your microphone'
              : audioBlob
              ? 'Review your recording, retake if needed, or save when satisfied'
              : 'Tap the microphone to start recording'}
          </div>
        </div>
      </div>
    </div>
  )
}
