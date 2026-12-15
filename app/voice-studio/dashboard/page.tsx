'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Mic, User, PlayCircle, CheckCircle, Clock, ArrowRight, AlertCircle, AudioLines, Send, Upload, Home, FileText, Headphones, Settings, LogOut, Video, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export const dynamic = 'force-dynamic'

export default function VolunteerDashboard() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const [assignments, setAssignments] = useState<any[]>([])
  const [dialogueLines, setDialogueLines] = useState<any[]>([])
  const [recordings, setRecord] = useState<any[]>([])
  const [rehearsals, setRehearsals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('home')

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
          loadRecord()
          loadRehearsals()
        }
      }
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

  const loadRecord = async () => {
    try {
      const res = await fetch(`/api/voice-studio/recordings?userId=${userId}`)
      const data = await res.json()
      if (res.ok) {
        setRecord(data.recordings || [])
      }
    } catch (error) {
      console.error('Failed to load recordings:', error)
    }
  }

  const loadRehearsals = async () => {
    try {
      const res = await fetch('/api/voice-studio/rehearsals')
      const data = await res.json()
      if (res.ok) {
        // Filter for upcoming rehearsals (scheduled or in progress)
        const upcoming = (Array.isArray(data) ? data : []).filter(
          (r: any) => r.status === 'scheduled' || r.status === 'in_progress'
        )
        setRehearsals(upcoming)
      }
    } catch (error) {
      console.error('Failed to load rehearsals:', error)
    }
  }

  const handleSubmitForReview = async (characterId: string, episodeId: string) => {
    if (!profile) {
      alert('Please complete your profile first')
      return
    }

    const characterAssignments = assignments.filter((a: any) => a.character_id === characterId)
    const totalLines = characterAssignments.length
    const characterRecord = recordings.filter((r: any) => r.dialogue_line?.character_id === characterId)
    const completedLines = characterRecord.length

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
        loadRecord()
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
      <div className="min-h-screen bg-[#0a0a1a] text-white overflow-x-hidden flex items-center justify-center px-2">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white overflow-x-hidden pb-24">
        {/* Compact Welcome Header */}
        <div className="bg-gradient-to-b from-[#12122a] to-[#0a0a1a] px-2 py-6">
          <div className="w-full lg:max-w-4xl lg:mx-auto">
            <div className="flex items-center justify-around mb-4">
              <div>
                <p className="text-[10px] text-amber-400 uppercase tracking-widest mb-1">Femi Adeleke Production</p>
                <h1 className="text-xl font-cormorant font-semibold">Voice Studio</h1>
              </div>
              <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center">
                <Mic className="w-6 h-6 text-amber-400" />
              </div>
            </div>
            <p className="text-sm text-slate-400 italic">Every Voice Tells a Story.</p>
          </div>
        </div>

        {/* No Profile State */}
        <div className="px-2 py-8">
          <div className="w-full lg:max-w-4xl lg:mx-auto bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 text-center">
            <div className="w-20 h-20 bg-slate-500/20 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-6">
              <User className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">No Profile Found</h2>
            <p className="text-slate-400 mb-6 text-sm">
              You need to complete your volunteer registration to access the dashboard.
            </p>
            <Link
              href="/voice-studio/register"
              className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors"
            >
              Complete Registration
            </Link>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-[#12122a] border-t border-[#2a2a4a] z-50">
          <div className="w-full lg:max-w-4xl lg:mx-auto px-2 overflow-x-auto">
            <div className="flex items-center justify-around py-2 min-w-max">
              <button
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'home' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <Home className="w-5 h-5" />
                <span className="text-[10px]">Home</span>
              </button>

              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'characters' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="text-[10px]">Characters</span>
              </button>

              <Link
                href="/voice-studio/record"
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'recordings' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <AudioLines className="w-5 h-5" />
                <span className="text-[10px]">Record</span>
              </Link>

              <Link
                href="/voice-studio/submissions"
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'submissions' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <FileText className="w-5 h-5" />
                <span className="text-[10px]">Submit</span>
              </Link>

              <Link
                href="/voice-studio/profile"
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'profile' ? 'text-amber-400' : 'text-slate-400'
                }`}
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

  if (profile?.status === 'pending') {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white overflow-x-hidden pb-24">
        {/* Compact Welcome Header */}
        <div className="bg-gradient-to-b from-[#12122a] to-[#0a0a1a] px-2 py-6">
          <div className="w-full lg:max-w-4xl lg:mx-auto">
            <div className="flex items-center justify-around mb-4">
              <div>
                <p className="text-[10px] text-amber-400 uppercase tracking-widest mb-1">Femi Adeleke Production</p>
                <h1 className="text-xl font-cormorant font-semibold">Welcome, {profile?.full_name?.split(' ')[0]}</h1>
              </div>
              <div className="w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-400" />
              </div>
            </div>
            <p className="text-sm text-slate-400 italic">Your application is under review.</p>
          </div>
        </div>

        {/* Pending State */}
        <div className="px-2 py-8">
          <div className="w-full lg:max-w-4xl lg:mx-auto bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 text-center">
            <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center text-yellow-400 mx-auto mb-6">
              <Clock className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">Account Pending Approval</h2>
            <p className="text-slate-400 mb-6 text-sm">
              Your registration is being reviewed by the production team. You'll be notified once your account is approved.
            </p>
            <div className="bg-[#0a0a1a] rounded-xl p-4 text-left mb-6">
              <p className="text-[10px] text-slate-400 mb-2 font-medium">What happens next:</p>
              <ul className="text-[10px] text-slate-500 space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>Admin reviews your application</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>You receive approval notification</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>You get assigned to a character</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>You start recording!</span>
                </li>
              </ul>
            </div>
            <p className="text-[10px] text-slate-500">
              This typically takes 1-2 business days.
            </p>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-[#12122a] border-t border-[#2a2a4a] z-50">
          <div className="w-full lg:max-w-4xl lg:mx-auto px-2 overflow-x-auto">
            <div className="flex items-center justify-around py-2 min-w-max">
              <button
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'home' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <Home className="w-5 h-5" />
                <span className="text-[10px]">Home</span>
              </button>

              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'characters' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="text-[10px]">Characters</span>
              </button>

              <Link
                href="/voice-studio/record"
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'recordings' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <AudioLines className="w-5 h-5" />
                <span className="text-[10px]">Record</span>
              </Link>

              <Link
                href="/voice-studio/submissions"
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'submissions' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <FileText className="w-5 h-5" />
                <span className="text-[10px]">Submit</span>
              </Link>

              <Link
                href="/voice-studio/profile"
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'profile' ? 'text-amber-400' : 'text-slate-400'
                }`}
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

  if (profile?.status === 'rejected') {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white overflow-x-hidden pb-24">
        {/* Compact Welcome Header */}
        <div className="bg-gradient-to-b from-[#12122a] to-[#0a0a1a] px-2 py-6">
          <div className="w-full lg:max-w-4xl lg:mx-auto">
            <div className="flex items-center justify-around mb-4">
              <div>
                <p className="text-[10px] text-amber-400 uppercase tracking-widest mb-1">Femi Adeleke Production</p>
                <h1 className="text-xl font-cormorant font-semibold">Voice Studio</h1>
              </div>
              <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-400" />
              </div>
            </div>
            <p className="text-sm text-slate-400 italic">We couldn't approve your application at this time.</p>
          </div>
        </div>

        {/* Rejected State */}
        <div className="px-2 py-8">
          <div className="w-full lg:max-w-4xl lg:mx-auto bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 text-center">
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center text-red-400 mx-auto mb-6">
              <AlertCircle className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">Account Not Approved</h2>
            <p className="text-slate-400 mb-6 text-sm">
              Your registration was not approved. If you believe this is an error, please contact the production team.
            </p>
            <Link
              href="/voice-studio/register"
              className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-[#12122a] border-t border-[#2a2a4a] z-50">
          <div className="w-full lg:max-w-4xl lg:mx-auto px-2 overflow-x-auto">
            <div className="flex items-center justify-around py-2 min-w-max">
              <button
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'home' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <Home className="w-5 h-5" />
                <span className="text-[10px]">Home</span>
              </button>

              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'characters' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="text-[10px]">Characters</span>
              </button>

              <Link
                href="/voice-studio/record"
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'recordings' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <AudioLines className="w-5 h-5" />
                <span className="text-[10px]">Record</span>
              </Link>

              <Link
                href="/voice-studio/submissions"
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'submissions' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <FileText className="w-5 h-5" />
                <span className="text-[10px]">Submit</span>
              </Link>

              <Link
                href="/voice-studio/profile"
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'profile' ? 'text-amber-400' : 'text-slate-400'
                }`}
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

  if (assignments.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white overflow-x-hidden pb-24">
        {/* Compact Welcome Header */}
        <div className="bg-gradient-to-b from-[#12122a] to-[#0a0a1a] px-2 py-6">
          <div className="w-full lg:max-w-4xl lg:mx-auto">
            <div className="flex items-center justify-around mb-4">
              <div>
                <p className="text-[10px] text-amber-400 uppercase tracking-widest mb-1">Femi Adeleke Production</p>
                <h1 className="text-xl font-cormorant font-semibold">Welcome, {profile?.full_name?.split(' ')[0]}</h1>
              </div>
              <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center">
                <Mic className="w-6 h-6 text-amber-400" />
              </div>
            </div>
            <p className="text-sm text-slate-400 italic">Bring characters to life. Your voice helps our stories reach farther.</p>
          </div>
        </div>

        {/* Empty State */}
        <div className="px-2 py-8">
          <div className="w-full lg:max-w-4xl lg:mx-auto bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 text-center">
            <div className="w-20 h-20 bg-slate-500/20 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-6">
              <Clock className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">No Assignments Yet</h2>
            <p className="text-slate-400 mb-6 text-sm">
              An administrator will assign you to a character before recording tasks become available.
            </p>
            <div className="bg-[#0a0a1a] rounded-xl p-4 text-left mb-6">
              <p className="text-[10px] text-slate-400 mb-2 font-medium">What happens next:</p>
              <ul className="text-[10px] text-slate-500 space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>Admin reviews your application</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>You get assigned to a character</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>Dialogue lines appear here</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>You start recording!</span>
                </li>
              </ul>
            </div>
            <p className="text-[10px] text-slate-500">
              This typically takes 1-2 business days after approval.
            </p>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-[#12122a] border-t border-[#2a2a4a] z-50">
          <div className="w-full lg:max-w-4xl lg:mx-auto px-2 overflow-x-auto">
            <div className="flex items-center justify-around py-2 min-w-max">
              <button
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'home' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <Home className="w-5 h-5" />
                <span className="text-[10px]">Home</span>
              </button>

              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'characters' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="text-[10px]">Characters</span>
              </button>

              <Link
                href="/voice-studio/record"
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'recordings' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <AudioLines className="w-5 h-5" />
                <span className="text-[10px]">Record</span>
              </Link>

              <Link
                href="/voice-studio/submissions"
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'submissions' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <FileText className="w-5 h-5" />
                <span className="text-[10px]">Submit</span>
              </Link>

              <Link
                href="/voice-studio/profile"
                className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                  activeTab === 'profile' ? 'text-amber-400' : 'text-slate-400'
                }`}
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
    <div className="min-h-screen bg-[#0a0a1a] text-white overflow-x-hidden pb-24 overflow-x-hidden">
      {/* Welcome Header with Background Image */}
      <div className="relative px-2 py-6">
        <div className="w-full lg:max-w-4xl lg:mx-auto">
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#1a1a2e] to-[#2a2a4a] border border-[#2a2a4a]">
            {/* Background Image */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent z-10" />
            <div className="absolute inset-0 flex items-center justify-center z-0">
              <div className="w-32 h-32 bg-amber-500/10 rounded-full blur-3xl" />
            </div>

            <div className="relative z-20 p-6">
              <h1 className="text-2xl font-cormorant font-semibold mb-1">Welcome, {profile?.full_name?.split(' ')[0]}!</h1>
              <p className="text-sm text-slate-300 mb-4">Bring characters to life. Your voice helps our stories reach farther.</p>
              <button className="px-2 py-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg text-sm transition-colors">
                View Guidelines
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="px-2 py-4">
        <div className="w-full lg:max-w-4xl lg:mx-auto grid grid-cols-2 gap-3">
          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                <User className="w-4 h-4" />
              </div>
              <span className="text-2xl font-bold">{assignments.length}</span>
            </div>
            <p className="text-[10px] text-slate-400">Assigned Characters</p>
          </div>

          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400">
                <PlayCircle className="w-4 h-4" />
              </div>
              <span className="text-2xl font-bold">{dialogueLines.length}</span>
            </div>
            <p className="text-[10px] text-slate-400">Dialogue Lines</p>
          </div>

          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400">
                <Mic className="w-4 h-4" />
              </div>
              <span className="text-2xl font-bold">Ready</span>
            </div>
            <p className="text-[10px] text-slate-400">Recording Studio</p>
          </div>

          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400">
                <AudioLines className="w-4 h-4" />
              </div>
              <span className="text-2xl font-bold">{recordings.length}</span>
            </div>
            <p className="text-[10px] text-slate-400">Saved Record</p>
          </div>
        </div>
      </div>

      {/* Live Rehearsals */}
      <div className="px-2 py-4">
        <div className="w-full lg:max-w-4xl lg:mx-auto">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Video className="w-5 h-5 text-purple-400" />
            Live Rehearsals
          </h2>

          {rehearsals.length > 0 ? (
            <div className="space-y-3">
              {rehearsals.map((rehearsal: any) => (
                <div
                  key={rehearsal.id}
                  className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{rehearsal.title}</h3>
                      <p className="text-sm text-slate-400 mb-2">{rehearsal.description}</p>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(rehearsal.scheduled_at).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{new Date(rehearsal.scheduled_at).toLocaleTimeString()}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => window.open(rehearsal.jitsi_room_url, '_blank')}
                      className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-sm font-medium transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Join
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 text-center">
              <Video className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No upcoming rehearsals scheduled</p>
            </div>
          )}
        </div>
      </div>

      {/* Your Characters */}
      <div className="px-2 py-4">
        <div className="w-full lg:max-w-4xl lg:mx-auto">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-amber-400" />
            Your Characters & Tasks
          </h2>

          <div className="space-y-4">
            {assignments.map((assignment: any) => {
              const characterDialogue = dialogueLines.filter((d: any) => d.character_id === assignment.character_id)

              return (
                <div key={assignment.id} className="bg-[#12122a] border border-[#2a2a4a] rounded-xl overflow-hidden">
                  {/* Character Header with Portrait */}
                  <div className="flex items-center gap-4 p-4 border-b border-[#2a2a4a]">
                    <div className="w-16 h-16 bg-gradient-to-br from-amber-500/20 to-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-8 h-8 text-amber-400" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-around mb-1">
                        <h3 className="font-semibold text-lg">{assignment.character?.name}</h3>
                        <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-[10px] rounded-full">
                          Active
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">{assignment.character?.description}</p>
                    </div>
                  </div>

                  {/* Voice Progress */}
                  <div className="px-2 py-3 border-b border-[#2a2a4a]">
                    <div className="flex items-center justify-around mb-2">
                      <span className="text-[10px] text-slate-400">Voice Progress</span>
                      <button className="w-8 h-8 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400">
                        <PlayCircle className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="w-full lg:max-w-4xl lg:mx-auto h-2 bg-[#0a0a1a] rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full" style={{ width: '75%' }} />
                    </div>
                  </div>

                  {/* Dialogue Preview */}
                  <div className="px-2 py-3 border-b border-[#2a2a4a]">
                    <p className="text-[10px] text-slate-400 mb-2">
                      <span className="font-medium">Dialogue Lines:</span> {characterDialogue.length}
                    </p>
                    {characterDialogue.length > 0 && (
                      <div className="bg-[#0a0a1a] rounded-lg p-3">
                        <p className="text-amber-400 text-sm mb-1">{characterDialogue[0]?.yoruba_dialogue}</p>
                        <p className="text-slate-500 text-[10px]">{characterDialogue[0]?.english_interpretation}</p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="p-4 space-y-2">
                    <Link
                      href="/voice-studio/record"
                      className="flex items-center justify-center gap-2 w-full lg:max-w-4xl lg:mx-auto px-2 overflow-x-auto py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors h-12"
                    >
                      <Mic className="w-5 h-5" />
                      Recording Studio
                    </Link>
                    <button
                      onClick={() => handleSubmitForReview(assignment.character_id, assignment.episode_id)}
                      className="flex items-center justify-center gap-2 w-full lg:max-w-4xl lg:mx-auto px-2 overflow-x-auto py-3 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-lg transition-colors h-12"
                    >
                      <Upload className="w-5 h-5" />
                      Submit for Review
                    </button>
                    <Link
                      href="/voice-studio/submissions"
                      className="flex items-center justify-center gap-2 w-full lg:max-w-4xl lg:mx-auto px-2 overflow-x-auto py-3 bg-[#2a2a4a] hover:bg-[#3a3a5a] text-white font-medium rounded-lg transition-colors h-12"
                    >
                      <Send className="w-5 h-5" />
                      My Submit
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Recent Record */}
      {recordings.length > 0 && (
        <div className="px-2 py-4">
          <div className="w-full lg:max-w-4xl lg:mx-auto">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <AudioLines className="w-5 h-5 text-amber-400" />
              Your Recent Record
            </h2>

            <div className="space-y-3">
              {recordings.slice(0, 5).map((recording) => (
                <div key={recording.id} className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4">
                  <div className="flex items-center justify-around mb-3">
                    <div>
                      <h3 className="font-semibold text-sm">Version {recording.version_number}</h3>
                      <p className="text-[10px] text-slate-400">
                        {new Date(recording.submitted_at).toLocaleDateString()} at {new Date(recording.submitted_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded text-[10px] ${
                      recording.status === 'draft' ? 'bg-yellow-500/20 text-yellow-400' :
                      recording.status === 'submitted' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-emerald-500/20 text-emerald-400'
                    }`}>{recording.status}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button className="w-10 h-10 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 flex-shrink-0">
                      <PlayCircle className="w-5 h-5" />
                    </button>
                    <div className="flex-1">
                      <p className="text-sm text-slate-300 mb-1">{recording.dialogue_line?.character?.name || 'Unknown'}</p>
                      <p className="text-[10px] text-slate-500 truncate">{recording.dialogue_line?.yoruba_dialogue || ''}</p>
                    </div>
                    <button className="w-8 h-8 bg-[#2a2a4a] rounded-full flex items-center justify-center text-slate-400">
                      <Upload className="w-4 h-4" />
                    </button>
                    <button className="w-8 h-8 bg-[#2a2a4a] rounded-full flex items-center justify-center text-slate-400">
                      <AlertCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {recordings.length > 5 && (
                <p className="text-[10px] text-slate-500 text-center">+ {recordings.length - 5} more recordings</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Studio Tips */}
      <div className="px-2 py-4">
        <div className="w-full lg:max-w-4xl lg:mx-auto">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Headphones className="w-5 h-5 text-amber-400" />
            Studio Tip
          </h2>

          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 flex-shrink-0">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Speak clearly and naturally</p>
                <p className="text-[10px] text-slate-400">Your voice brings characters to life - make it count!</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#12122a] border-t border-[#2a2a4a] z-50">
        <div className="w-full lg:max-w-4xl lg:mx-auto px-2 overflow-x-auto overflow-x-auto">
          <div className="flex items-center justify-around py-2 min-w-max min-w-max">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                activeTab === 'home' ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[10px]">Home</span>
            </button>

            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                activeTab === 'characters' ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-[10px]">Characters</span>
            </button>

            <Link
              href="/voice-studio/record"
              className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                activeTab === 'recordings' ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              <AudioLines className="w-5 h-5" />
              <span className="text-[10px]">Record</span>
            </Link>

            <Link
              href="/voice-studio/submissions"
              className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                activeTab === 'submissions' ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              <FileText className="w-5 h-5" />
              <span className="text-[10px]">Submit</span>
            </Link>

            <Link
              href="/voice-studio/profile"
              className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors ${
                activeTab === 'profile' ? 'text-amber-400' : 'text-slate-400'
              }`}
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
