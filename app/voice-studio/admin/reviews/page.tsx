'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { ArrowLeft, PlayCircle, User, AudioLines, Calendar, Clock } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function ReviewsPage() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [isAdmin, setIsAdmin] = useState(false)
  const [recordings, setRecordings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAdmin()
  }, [userId, user, router])

  const checkAdmin = async () => {
    try {
      if (!userId) {
        router.push('/sign-in?redirect_url=/voice-studio/admin/reviews')
        return
      }

      const email = user?.emailAddresses?.[0]?.emailAddress

      // Temporary client-side fallback
      if (email === 'femiadeleke2020@gmail.com') {
        setIsAdmin(true)
        loadRecordings()
        setLoading(false)
        return
      }

      const { data: adminData, error: authError } = await fetch('/api/admin/check-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, email }),
      }).then(res => res.json())

      if (authError) {
        console.error('Auth check error:', authError)
      }

      setIsAdmin(adminData?.isAdmin || false)
      if (adminData?.isAdmin) {
        loadRecordings()
      } else {
        router.push('/voice-studio/admin')
      }
    } catch (error) {
      console.error('Failed to check admin status:', error)
      router.push('/voice-studio/admin')
    } finally {
      setLoading(false)
    }
  }

  const loadRecordings = async () => {
    try {
      const res = await fetch('/api/voice-studio/admin/recordings')
      const data = await res.json()
      if (res.ok) {
        setRecordings(data.recordings || [])
      }
    } catch (error) {
      console.error('Failed to load recordings:', error)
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

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center px-4">
        <h2 className="text-2xl font-bold">Access Denied</h2>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/voice-studio/admin"
              className="text-slate-400 hover:text-white mb-2 inline-block"
            >
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              Back to Admin
            </Link>
            <h1 className="text-3xl font-bold mb-2">Review Recordings</h1>
            <p className="text-slate-400">View all recording takes submitted by volunteers</p>
          </div>
        </div>

        {recordings.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-xl p-8 text-center">
            <AudioLines className="w-16 h-16 text-slate-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Recordings Yet</h2>
            <p className="text-slate-400">
              Volunteers haven't submitted any recordings yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {recordings.map((recording) => (
              <div key={recording.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400">
                        <AudioLines className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Version {recording.version_number}</h3>
                        <p className="text-sm text-slate-400">
                          Status: <span className={`px-2 py-1 rounded text-xs ${
                            recording.status === 'draft' ? 'bg-yellow-500/20 text-yellow-400' :
                            recording.status === 'submitted' ? 'bg-blue-500/20 text-blue-400' :
                            'bg-emerald-500/20 text-emerald-400'
                          }`}>{recording.status}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(recording.submitted_at).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      {new Date(recording.submitted_at).toLocaleTimeString()}
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 rounded-lg p-4 mb-4">
                  <p className="text-sm text-slate-400 mb-2">
                    <span className="font-medium">Character:</span> {recording.dialogue_line?.character?.name || 'Unknown'}
                  </p>
                  <p className="text-sm text-slate-400 mb-2">
                    <span className="font-medium">Dialogue:</span> {recording.dialogue_line?.yoruba_dialogue || 'Unknown'}
                  </p>
                  <p className="text-sm text-slate-500">
                    {recording.dialogue_line?.english_interpretation || ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span>Duration: {recording.recording_end_offset?.toFixed(1)}s</span>
                  <span>•</span>
                  <span>Offset: {recording.recording_start_offset}s</span>
                </div>

                {recording.original_file_path ? (
                  <div className="mt-4">
                    <audio
                      controls
                      src={recording.original_file_path}
                      className="w-full"
                    />
                  </div>
                ) : (
                  <div className="mt-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 text-sm text-yellow-400">
                    <p>No audio file attached - this recording was saved before audio storage was implemented.</p>
                    <p className="text-xs text-yellow-500 mt-1">Record a new take to test audio playback.</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
