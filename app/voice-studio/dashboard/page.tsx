'use client'

import { useEffect, useState, useRef } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Mic, User, PlayCircle, CheckCircle, Clock, ArrowRight, AlertCircle, AudioLines, Send, Upload, Home, FileText, Headphones, Settings, LogOut, ChevronDown, ChevronUp } from 'lucide-react'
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
  const [recordings, setRecordings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('home')
  const [expandedCharacter, setExpandedCharacter] = useState<string | null>(null)

  const heroRef = useRef<HTMLDivElement>(null)
  const statsRef = useRef<HTMLDivElement>(null)
  const charactersRef = useRef<HTMLDivElement>(null)
  const recordingsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!userId) {
      router.push('/sign-in?redirect_url=/voice-studio/dashboard')
      return
    }
    loadProfile()
  }, [userId, router])

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-in-up')
          observer.unobserve(entry.target)
        }
      })
    }, observerOptions)

    const sections = [heroRef, statsRef, charactersRef, recordingsRef]
    sections.forEach((ref) => {
      if (ref.current) {
        observer.observe(ref.current)
      }
    })

    return () => observer.disconnect()
  }, [])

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

    const characterAssignments = assignments.filter((a: any) => a.character_id === characterId)
    const totalLines = characterAssignments.length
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
      <div className="min-h-screen bg-[#0a0a1a] text-white flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white pb-24">
        {/* Compact Welcome Header */}
        <div className="bg-gradient-to-b from-[#12122a] to-[#0a0a1a] px-4 py-6">
          <div className="max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-amber-400 uppercase tracking-widest mb-1">Femi Adeleke Production</p>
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
        <div className="px-4 py-8">
          <div className="max-w-lg mx-auto bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 text-center">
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
          <div className="max-w-lg mx-auto px-4">
            <div className="flex items-center justify-around py-2">
              <button
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'home' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <Home className="w-5 h-5" />
                <span className="text-xs">Home</span>
              </button>

              <Link
                href="/voice-studio/record"
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'record' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <Mic className="w-5 h-5" />
                <span className="text-xs">Record</span>
              </Link>

              <Link
                href="/voice-studio/submissions"
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'submissions' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <FileText className="w-5 h-5" />
                <span className="text-xs">Submissions</span>
              </Link>

              <Link
                href="/voice-studio/profile"
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'profile' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="text-xs">Profile</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (profile?.status === 'pending') {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white pb-24">
        {/* Compact Welcome Header */}
        <div className="bg-gradient-to-b from-[#12122a] to-[#0a0a1a] px-4 py-6">
          <div className="max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-amber-400 uppercase tracking-widest mb-1">Femi Adeleke Production</p>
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
        <div className="px-4 py-8">
          <div className="max-w-lg mx-auto bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 text-center">
            <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center text-yellow-400 mx-auto mb-6">
              <Clock className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">Account Pending Approval</h2>
            <p className="text-slate-400 mb-6 text-sm">
              Your registration is being reviewed by the production team. You'll be notified once your account is approved.
            </p>
            <div className="bg-[#0a0a1a] rounded-xl p-4 text-left mb-6">
              <p className="text-xs text-slate-400 mb-2 font-medium">What happens next:</p>
              <ul className="text-xs text-slate-500 space-y-2">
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
            <p className="text-xs text-slate-500">
              This typically takes 1-2 business days.
            </p>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-[#12122a] border-t border-[#2a2a4a] z-50">
          <div className="max-w-lg mx-auto px-4">
            <div className="flex items-center justify-around py-2">
              <button
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'home' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <Home className="w-5 h-5" />
                <span className="text-xs">Home</span>
              </button>

              <Link
                href="/voice-studio/record"
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'record' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <Mic className="w-5 h-5" />
                <span className="text-xs">Record</span>
              </Link>

              <Link
                href="/voice-studio/submissions"
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'submissions' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <FileText className="w-5 h-5" />
                <span className="text-xs">Submissions</span>
              </Link>

              <Link
                href="/voice-studio/profile"
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'profile' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="text-xs">Profile</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (profile?.status === 'rejected') {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white pb-24">
        {/* Compact Welcome Header */}
        <div className="bg-gradient-to-b from-[#12122a] to-[#0a0a1a] px-4 py-6">
          <div className="max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-amber-400 uppercase tracking-widest mb-1">Femi Adeleke Production</p>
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
        <div className="px-4 py-8">
          <div className="max-w-lg mx-auto bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 text-center">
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
          <div className="max-w-lg mx-auto px-4">
            <div className="flex items-center justify-around py-2">
              <button
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'home' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <Home className="w-5 h-5" />
                <span className="text-xs">Home</span>
              </button>

              <Link
                href="/voice-studio/record"
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'record' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <Mic className="w-5 h-5" />
                <span className="text-xs">Record</span>
              </Link>

              <Link
                href="/voice-studio/submissions"
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'submissions' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <FileText className="w-5 h-5" />
                <span className="text-xs">Submissions</span>
              </Link>

              <Link
                href="/voice-studio/profile"
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'profile' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="text-xs">Profile</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (assignments.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white pb-24">
        {/* Compact Welcome Header */}
        <div className="bg-gradient-to-b from-[#12122a] to-[#0a0a1a] px-4 py-6">
          <div className="max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-amber-400 uppercase tracking-widest mb-1">Femi Adeleke Production</p>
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
        <div className="px-4 py-8">
          <div className="max-w-lg mx-auto bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 text-center">
            <div className="w-20 h-20 bg-slate-500/20 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-6">
              <Clock className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">No Assignments Yet</h2>
            <p className="text-slate-400 mb-6 text-sm">
              An administrator will assign you to a character before recording tasks become available.
            </p>
            <div className="bg-[#0a0a1a] rounded-xl p-4 text-left mb-6">
              <p className="text-xs text-slate-400 mb-2 font-medium">What happens next:</p>
              <ul className="text-xs text-slate-500 space-y-2">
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
            <p className="text-xs text-slate-500">
              This typically takes 1-2 business days after approval.
            </p>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-[#12122a] border-t border-[#2a2a4a] z-50">
          <div className="max-w-lg mx-auto px-4">
            <div className="flex items-center justify-around py-2">
              <button
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'home' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <Home className="w-5 h-5" />
                <span className="text-xs">Home</span>
              </button>

              <Link
                href="/voice-studio/record"
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'record' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <Mic className="w-5 h-5" />
                <span className="text-xs">Record</span>
              </Link>

              <Link
                href="/voice-studio/submissions"
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'submissions' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <FileText className="w-5 h-5" />
                <span className="text-xs">Submissions</span>
              </Link>

              <Link
                href="/voice-studio/profile"
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'profile' ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="text-xs">Profile</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white pb-24">
      {/* Compact Welcome Header */}
      <div ref={heroRef} className="bg-gradient-to-b from-[#12122a] to-[#0a0a1a] px-4 py-6 opacity-0">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-amber-400 uppercase tracking-widest mb-1">Femi Adeleke Production</p>
              <h1 className="text-xl font-cormorant font-semibold">Welcome, {profile?.full_name?.split(' ')[0]}</h1>
            </div>
            <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center">
              <Mic className="w-6 h-6 text-amber-400" />
            </div>
          </div>
          <p className="text-sm text-slate-400 italic">Bring characters to life. Your voice helps our stories reach farther.</p>
        </div>
      </div>

      {/* Statistics Grid */}
      <div ref={statsRef} className="px-4 py-4 opacity-0">
        <div className="max-w-lg mx-auto grid grid-cols-2 gap-3">
          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4 hover:border-amber-400/50 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                <User className="w-4 h-4" />
              </div>
              <span className="text-2xl font-bold">{assignments.length}</span>
            </div>
            <p className="text-xs text-slate-400">Characters</p>
          </div>

          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4 hover:border-amber-400/50 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400">
                <PlayCircle className="w-4 h-4" />
              </div>
              <span className="text-2xl font-bold">{dialogueLines.length}</span>
            </div>
            <p className="text-xs text-slate-400">Dialogue Lines</p>
          </div>

          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4 hover:border-amber-400/50 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400">
                <Mic className="w-4 h-4" />
              </div>
              <span className="text-2xl font-bold">Ready</span>
            </div>
            <p className="text-xs text-slate-400">Studio</p>
          </div>

          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4 hover:border-amber-400/50 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center text-orange-400">
                <AudioLines className="w-4 h-4" />
              </div>
              <span className="text-2xl font-bold">{recordings.length}</span>
            </div>
            <p className="text-xs text-slate-400">Recordings</p>
          </div>
        </div>
      </div>

      {/* Your Characters */}
      <div ref={charactersRef} className="px-4 py-4 opacity-0">
        <div className="max-w-lg mx-auto">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-amber-400" />
            Your Characters
          </h2>

          <div className="space-y-3">
            {assignments.map((assignment: any) => {
              const characterDialogue = dialogueLines.filter((d: any) => d.character_id === assignment.character_id)
              const isExpanded = expandedCharacter === assignment.id

              return (
                <div key={assignment.id} className="bg-[#12122a] border border-[#2a2a4a] rounded-xl overflow-hidden hover:border-amber-400/50 transition-colors">
                  {/* Character Header - Always Visible */}
                  <div
                    className="p-4 cursor-pointer"
                    onClick={() => setExpandedCharacter(isExpanded ? null : assignment.id)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{assignment.character?.name}</h3>
                        <p className="text-xs text-slate-400">{assignment.character?.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded-full">
                          Active
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span>{characterDialogue.length} lines</span>
                      {assignment.character?.age_range && (
                        <span>Age: {assignment.character?.age_range}</span>
                      )}
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-[#2a2a4a]">
                      {/* Voice Description */}
                      <div className="py-3">
                        <p className="text-xs text-slate-400 mb-1">
                          <span className="font-medium">Voice:</span> {assignment.character?.voice_description}
                        </p>
                      </div>

                      {/* Dialogue Preview */}
                      {characterDialogue.length > 0 && (
                        <div className="py-3">
                          <p className="text-xs text-slate-400 mb-2">
                            <span className="font-medium">Dialogue Preview:</span>
                          </p>
                          <div className="space-y-2">
                            {characterDialogue.slice(0, 2).map((line: any) => (
                              <div key={line.id} className="bg-[#0a0a1a] rounded-lg p-3 text-sm">
                                <p className="text-amber-400 mb-1">{line.yoruba_dialogue}</p>
                                <p className="text-slate-500 text-xs">{line.english_interpretation}</p>
                              </div>
                            ))}
                            {characterDialogue.length > 2 && (
                              <p className="text-xs text-slate-500">+ {characterDialogue.length - 2} more lines</p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="pt-3 space-y-2">
                        <Link
                          href="/voice-studio/record"
                          className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors h-12"
                        >
                          <Mic className="w-5 h-5" />
                          Recording Studio
                        </Link>
                        <button
                          onClick={() => handleSubmitForReview(assignment.character_id, assignment.episode_id)}
                          className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-lg transition-colors h-12"
                        >
                          <Upload className="w-5 h-5" />
                          Submit for Review
                        </button>
                        <Link
                          href="/voice-studio/submissions"
                          className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-[#2a2a4a] hover:bg-[#3a3a5a] text-white font-medium rounded-lg transition-colors h-12"
                        >
                          <Send className="w-5 h-5" />
                          My Submissions
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Recent Recordings */}
      {recordings.length > 0 && (
        <div ref={recordingsRef} className="px-4 py-4 opacity-0">
          <div className="max-w-lg mx-auto">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <AudioLines className="w-5 h-5 text-amber-400" />
              Recent Recordings
            </h2>

            <div className="space-y-3">
              {recordings.slice(0, 5).map((recording) => (
                <div key={recording.id} className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center text-orange-400">
                          <AudioLines className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm">Version {recording.version_number}</h3>
                          <span className={`px-2 py-0.5 rounded text-xs ${
                            recording.status === 'draft' ? 'bg-yellow-500/20 text-yellow-400' :
                            recording.status === 'submitted' ? 'bg-blue-500/20 text-blue-400' :
                            'bg-emerald-500/20 text-emerald-400'
                          }`}>{recording.status}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#0a0a1a] rounded-lg p-3 mb-3">
                    <p className="text-sm text-slate-400 mb-1">
                      <span className="font-medium">Character:</span> {recording.dialogue_line?.character?.name || 'Unknown'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {recording.dialogue_line?.yoruba_dialogue || ''} - {recording.dialogue_line?.english_interpretation || ''}
                    </p>
                  </div>

                  {recording.original_file_path ? (
                    <div className="mb-3">
                      <audio
                        controls
                        src={recording.original_file_path}
                        className="w-full h-10"
                      />
                    </div>
                  ) : (
                    <div className="mb-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-2 text-xs text-yellow-400">
                      No audio file
                    </div>
                  )}

                  <div className="flex gap-2">
                    {recording.status === 'draft' && (
                      <button
                        onClick={() => handleSubmitRecording(recording.id)}
                        className="flex-1 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1 h-10"
                      >
                        <Upload className="w-3 h-3" />
                        Submit
                      </button>
                    )}
                    <button
                      onClick={() => window.open(`/voice-studio/record?recordingId=${recording.id}`, '_blank')}
                      className="flex-1 py-2 bg-[#2a2a4a] hover:bg-[#3a3a5a] text-white text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1 h-10"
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
        </div>
      )}

      {/* Studio Tips */}
      <div className="px-4 py-4">
        <div className="max-w-lg mx-auto">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Headphones className="w-5 h-5 text-amber-400" />
            Studio Tips
          </h2>

          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 flex-shrink-0">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Use Quality Headphones</p>
                <p className="text-xs text-slate-400">Clear audio monitoring improves recording quality</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 flex-shrink-0">
                <Mic className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Speak Clearly</p>
                <p className="text-xs text-slate-400">Natural delivery with good enunciation</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 flex-shrink-0">
                <PlayCircle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Follow Character Emotion</p>
                <p className="text-xs text-slate-400">Match the tone and feeling of your character</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 flex-shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Submit Before Deadline</p>
                <p className="text-xs text-slate-400">Timely submissions help production schedules</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#12122a] border-t border-[#2a2a4a] z-50">
        <div className="max-w-lg mx-auto px-4">
          <div className="flex items-center justify-around py-2">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'home' ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-xs">Home</span>
            </button>

            <Link
              href="/voice-studio/record"
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'record' ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              <Mic className="w-5 h-5" />
              <span className="text-xs">Record</span>
            </Link>

            <Link
              href="/voice-studio/submissions"
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'submissions' ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              <FileText className="w-5 h-5" />
              <span className="text-xs">Submissions</span>
            </Link>

            <Link
              href="/voice-studio/profile"
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'profile' ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-xs">Profile</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
