'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Mic, User, PlayCircle, CheckCircle, Clock, ArrowRight, AlertCircle, AudioLines, Send, Upload } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function VolunteerDashboard() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const [assignments, setAssignments] = useState<any[]>([])
  const [dialogueLines, setDialogueLines] = useState<any[]>([])
  const [recordings, setRecordings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) {
      router.push('/sign-in?redirect_url=/voice-studio/dashboard')
      return
    }
    loadProfile()
  }, [userId, router])

  const loadProfile = async () => {
    try {
      const res = await fetch(`/api/voice-studio/profile?userId=${userId}`)
      const data = await res.json()
      if (res.ok && data.profile) {
        setProfile(data.profile)
        if (data.profile.status === 'approved') {
          loadAssignments()
          loadRecordings()
        }
      }
      // Don't redirect - let the UI handle no profile case
    } catch (error) {
      console.error('Failed to load profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadAssignments = async () => {
    try {
      const res = await fetch('/api/voice-studio/assignments')
      const data = await res.json()
      if (res.ok) {
        const userAssignments = data.filter((a: any) => a.volunteer?.email === user?.emailAddresses?.[0]?.emailAddress)
        setAssignments(userAssignments)

        // Load dialogue lines for assigned characters
        if (userAssignments.length > 0) {
          const characterIds = userAssignments.map((a: any) => a.character_id)
          const dialogueRes = await fetch('/api/voice-studio/dialogue')
          const dialogueData = await dialogueRes.json()
          if (dialogueRes.ok) {
            const userDialogue = dialogueData.filter((d: any) => characterIds.includes(d.character_id))
            setDialogueLines(userDialogue)
          }
        }
      }
    } catch (error) {
      console.error('Failed to load assignments:', error)
    }
  }

  const loadRecordings = async () => {
    try {
      const res = await fetch(`/api/voice-studio/recordings?userId=${userId}`)
      const data = await res.json()
      if (res.ok) {
        setRecordings(data.recordings || [])
      }
    } catch (error) {
      console.error('Failed to load recordings:', error)
    }
  }

  const handleSubmitForReview = async (characterId: string, episodeId: string) => {
    if (!profile) {
      alert('Please complete your profile first')
      return
    }

    // Get total assigned lines for this character
    const characterAssignments = assignments.filter((a: any) => a.character_id === characterId)
    const totalLines = characterAssignments.length

    // Get completed recordings for this character
    const characterRecordings = recordings.filter((r: any) => r.dialogue_line?.character_id === characterId)
    const completedLines = characterRecordings.length

    if (completedLines === 0) {
      alert('You need to record at least one line before submitting')
      return
    }

    if (!confirm(`Submit ${completedLines} of ${totalLines} lines for review?`)) {
      return
    }

    try {
      const res = await fetch('/api/voice-studio/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          volunteer_id: profile.id,
          character_id: characterId,
          episode_id: episodeId,
          total_lines: totalLines,
          completed_lines: completedLines,
        }),
      })

      if (res.ok) {
        alert('Submitted successfully for review!')
      } else {
        const error = await res.json()
        alert('Failed to submit: ' + (error.message || 'Unknown error'))
      }
    } catch (error) {
      console.error('Failed to submit:', error)
      alert('Failed to submit')
    }
  }

  const handleSubmitRecording = async (recordingId: string) => {
    if (!confirm('Submit this recording for review?')) {
      return
    }

    try {
      const res = await fetch(`/api/voice-studio/recordings/${recordingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'submitted' }),
      })

      if (res.ok) {
        alert('Recording submitted for review!')
        loadRecordings()
      } else {
        const error = await res.json()
        alert('Failed to submit: ' + (error.message || 'Unknown error'))
      }
    } catch (error) {
      console.error('Failed to submit recording:', error)
      alert('Failed to submit recording')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Voice Studio Dashboard</h1>
            <p className="text-slate-400">Welcome, {user?.fullName}</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-slate-500/20 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-4">
              <User className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-semibold mb-2">No Profile Found</h2>
            <p className="text-slate-400 mb-4">
              You need to complete your volunteer registration to access the dashboard.
            </p>
            <Link
              href="/voice-studio/register"
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
            >
              Complete Registration
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (profile?.status === 'pending') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Voice Studio Dashboard</h1>
            <p className="text-slate-400">Welcome, {user?.fullName}</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center text-yellow-400 mx-auto mb-4">
              <Clock className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Account Pending Approval</h2>
            <p className="text-slate-400 mb-4">
              Your registration is being reviewed by the production team. You'll be notified once your account is approved.
            </p>
            <p className="text-sm text-slate-500">
              This typically takes 1-2 business days. If you have questions, please contact the production team.
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (profile?.status === 'rejected') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Voice Studio Dashboard</h1>
            <p className="text-slate-400">Welcome, {user?.fullName}</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center text-red-400 mx-auto mb-4">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Account Not Approved</h2>
            <p className="text-slate-400 mb-4">
              Your registration was not approved. If you believe this is an error, please contact the production team.
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (assignments.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Voice Studio Dashboard</h1>
            <p className="text-slate-400">Welcome, {user?.fullName}</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-slate-500/20 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-4">
              <Clock className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-semibold mb-2">No Assignments Yet</h2>
            <p className="text-slate-400 mb-4">
              An administrator will assign you to a character before recording tasks become available.
            </p>
            <p className="text-sm text-slate-500">
              Once assigned, you'll see your characters and dialogue lines here.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Voice Studio Dashboard</h1>
          <p className="text-slate-400">Welcome, {user?.fullName}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                <User className="w-5 h-5" />
              </div>
              <span className="text-2xl font-bold">{assignments.length}</span>
            </div>
            <p className="text-sm text-slate-400">Assigned Characters</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400">
                <PlayCircle className="w-5 h-5" />
              </div>
              <span className="text-2xl font-bold">{dialogueLines.length}</span>
            </div>
            <p className="text-sm text-slate-400">Dialogue Lines</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400">
                <Mic className="w-5 h-5" />
              </div>
              <span className="text-2xl font-bold">Ready</span>
            </div>
            <p className="text-sm text-slate-400">Recording Studio</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center text-orange-400">
                <AudioLines className="w-5 h-5" />
              </div>
              <span className="text-2xl font-bold">{recordings.length}</span>
            </div>
            <p className="text-sm text-slate-400">Saved Recordings</p>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-semibold mb-4">Your Characters & Tasks</h2>

          {assignments.map((assignment: any) => {
            const characterDialogue = dialogueLines.filter((d: any) => d.character_id === assignment.character_id)
            return (
              <div key={assignment.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-1">
                      {assignment.character?.name}
                    </h3>
                    <p className="text-sm text-slate-400">{assignment.character?.description}</p>
                  </div>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded-full">
                    Active
                  </span>
                </div>

                <div className="bg-white/5 rounded-lg p-4 mb-4">
                  <p className="text-sm text-slate-400 mb-2">
                    <span className="font-medium">Voice:</span> {assignment.character?.voice_description}
                  </p>
                  {assignment.character?.age_range && (
                    <p className="text-xs text-slate-500">
                      <span className="font-medium">Age:</span> {assignment.character?.age_range}
                    </p>
                  )}
                </div>

                <div className="mb-4">
                  <p className="text-sm text-slate-400 mb-2">
                    <span className="font-medium">Dialogue Lines:</span> {characterDialogue.length}
                  </p>
                  {characterDialogue.length > 0 && (
                    <div className="space-y-2">
                      {characterDialogue.slice(0, 3).map((line: any) => (
                        <div key={line.id} className="bg-white/5 rounded-lg p-3 text-sm">
                          <p className="text-emerald-400">{line.yoruba_dialogue}</p>
                          <p className="text-slate-500 text-xs">{line.english_interpretation}</p>
                        </div>
                      ))}
                      {characterDialogue.length > 3 && (
                        <p className="text-xs text-slate-500">+ {characterDialogue.length - 3} more lines</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <Link
                    href="/voice-studio/record"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    <Mic className="w-4 h-4" />
                    Recording Studio
                  </Link>
                  <button
                    onClick={() => handleSubmitForReview(assignment.character_id, assignment.episode_id)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    Submit for Review
                  </button>
                  <Link
                    href="/voice-studio/submissions"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    My Submissions
                  </Link>
                </div>
              </div>
            )
          })}
        </div>

        {recordings.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">Your Recent Recordings</h2>
            <div className="space-y-3">
              {recordings.slice(0, 5).map((recording) => (
                <div key={recording.id} className="bg-white/5 border border-white/10 rounded-xl p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center text-orange-400">
                          <AudioLines className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm">Version {recording.version_number}</h3>
                          <p className="text-xs text-slate-400">
                            <span className={`px-2 py-0.5 rounded text-xs ${
                              recording.status === 'draft' ? 'bg-yellow-500/20 text-yellow-400' :
                              recording.status === 'submitted' ? 'bg-blue-500/20 text-blue-400' :
                              'bg-emerald-500/20 text-emerald-400'
                            }`}>{recording.status}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500">
                      {new Date(recording.submitted_at).toLocaleDateString()} at {new Date(recording.submitted_at).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-sm text-slate-400 mb-1">
                      <span className="font-medium">Character:</span> {recording.dialogue_line?.character?.name || 'Unknown'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {recording.dialogue_line?.yoruba_dialogue || ''} - {recording.dialogue_line?.english_interpretation || ''}
                    </p>
                  </div>

                  {recording.original_file_path ? (
                    <div className="mt-3">
                      <audio
                        controls
                        src={recording.original_file_path}
                        className="w-full"
                      />
                    </div>
                  ) : (
                    <div className="mt-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-2 text-xs text-yellow-400">
                      No audio file - record a new take to test playback
                    </div>
                  )}

                  <div className="mt-3 flex gap-2">
                    {recording.status === 'draft' && (
                      <button
                        onClick={() => handleSubmitRecording(recording.id)}
                        className="flex-1 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1"
                      >
                        <Upload className="w-3 h-3" />
                        Submit
                      </button>
                    )}
                    <button
                      onClick={() => window.open(`/voice-studio/record?recordingId=${recording.id}`, '_blank')}
                      className="flex-1 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1"
                    >
                      <Mic className="w-3 h-3" />
                      Retake
                    </button>
                  </div>
                </div>
              ))}
              {recordings.length > 5 && (
                <p className="text-xs text-slate-500 text-center">+ {recordings.length - 5} more recordings</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
