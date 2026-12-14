'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { supabase } from '@/lib/supabase'
import { Send, Clock, CheckCircle, XCircle, MessageSquare } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function VolunteerSubmissionsPage() {
  const { user } = useUser()
  const [submissions, setSubmissions] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)

  useEffect(() => {
    if (user) {
      loadProfile()
    }
  }, [user])

  const loadProfile = async () => {
    const { data } = await supabase
      .from('voice_profiles')
      .select('*')
      .eq('clerk_user_id', user?.id)
      .single()

    if (data) {
      setProfile(data)
      loadSubmissions(data.id)
    }
  }

  const loadSubmissions = async (profileId: string) => {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('voice_submissions')
      .select(`
        *,
        character:voice_characters(*),
        episode:voice_episodes(*)
      `)
      .eq('volunteer_id', profileId)
      .order('submitted_at', { ascending: false })

    if (error) {
      console.error('Error loading submissions:', error)
    } else {
      setSubmissions(data || [])
    }
    setIsLoading(false)
  }

  const handleCreateSubmission = async (characterId: string, episodeId: string) => {
    if (!profile) return

    // Get total assigned lines for this character
    const { data: assignments } = await supabase
      .from('voice_character_assignments')
      .select('dialogue_line_id')
      .eq('character_id', characterId)
      .eq('volunteer_id', profile.id)

    // Get completed recordings
    const { data: recordings } = await supabase
      .from('voice_recording_takes')
      .select('dialogue_line_id')
      .eq('volunteer_id', profile.id)
      .in('status', ['saved', 'submitted'])

    const { error } = await supabase
      .from('voice_submissions')
      .insert({
        volunteer_id: profile.id,
        character_id: characterId,
        episode_id: episodeId,
        status: 'submitted',
        total_lines: assignments?.length || 0,
        completed_lines: recordings?.length || 0,
      })

    if (error) {
      console.error('Error creating submission:', error)
      alert('Failed to create submission')
    } else {
      alert('Submission created successfully!')
      loadSubmissions(profile.id)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
      case 'rejected':
        return 'bg-red-500/20 text-red-400 border-red-500/30'
      case 'submitted':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4" />
      case 'rejected':
        return <XCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">My Submissions</h1>
        <p className="text-slate-400">Track your dialogue submissions and review status</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-400">Loading submissions...</div>
      ) : submissions.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
          <Send className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Submissions Yet</h3>
          <p className="text-slate-400 mb-6">
            Complete your assigned dialogue recordings and submit them for review.
          </p>
          <a
            href="/voice-studio/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all"
          >
            Go to Dashboard
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((submission) => (
            <div
              key={submission.id}
              className="bg-white/5 border border-white/10 rounded-xl p-6 hover:border-emerald-500/30 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-lg">
                      {submission.character?.name}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(submission.status)}`}>
                      <span className="flex items-center gap-1">
                        {getStatusIcon(submission.status)}
                        {submission.status}
                      </span>
                    </span>
                  </div>
                  <div className="text-sm text-slate-400 space-y-1">
                    <p>Episode: {submission.episode?.title}</p>
                    <p>Submitted: {new Date(submission.submitted_at).toLocaleDateString()}</p>
                    <p>Progress: {submission.completed_lines} / {submission.total_lines} lines</p>
                  </div>
                </div>
              </div>

              {submission.admin_review_comments && (
                <div className="bg-white/5 rounded-lg p-3 mb-4">
                  <p className="text-sm font-medium mb-1 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Admin Review Comments:
                  </p>
                  <p className="text-sm text-slate-400">{submission.admin_review_comments}</p>
                </div>
              )}

              {submission.status === 'rejected' && (
                <button
                  onClick={() => handleCreateSubmission(submission.character_id, submission.episode_id)}
                  className="w-full py-2 bg-orange-600/20 hover:bg-orange-600/30 text-orange-400 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Resubmit
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
