'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Mic, User, PlayCircle, CheckCircle, Clock, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function VolunteerDashboard() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [assignments, setAssignments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) {
      router.push('/sign-in?redirect_url=/voice-studio/dashboard')
      return
    }
    loadAssignments()
  }, [userId, router])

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
              Once assigned, you'll see your characters here and can start recording.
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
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
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400">
                <Mic className="w-5 h-5" />
              </div>
              <span className="text-2xl font-bold">Ready to Record</span>
            </div>
            <p className="text-sm text-slate-400">Recording Studio</p>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold mb-4">Your Characters</h2>

          {assignments.map((assignment: any) => (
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

              <Link
                href="/voice-studio/record"
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium transition-colors"
              >
                <Mic className="w-4 h-4" />
                Go to Recording Studio
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
