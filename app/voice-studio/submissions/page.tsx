'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { supabase } from '@/lib/supabase'
import { Send, Clock, CheckCircle, XCircle, MessageSquare, Home, User, AudioLines, FileText, ArrowLeft, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function VolunteerSubmissionsPage() {
  const { user } = useUser()
  const [submissions, setSubmissions] = useState<any[]>([])
  const [savedRecordings, setSavedRecordings] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [activeTab, setActiveTab] = useState('submissions')

  useEffect(() => {
    if (user) {
      loadProfile()
    }
  }, [user])

  const loadProfile = async () => {
    const { data, error } = await supabase
      .from('voice_profiles')
      .select('*')
      .eq('clerk_user_id', user?.id)
      .single()

    if (error) {
      console.error('Error loading profile:', error)
      setIsLoading(false)
    } else if (data) {
      console.log('Profile loaded:', data.id)
      setProfile(data)
      loadSubmissions(data.id)
      loadSavedRecordings(data.id)
    } else {
      console.log('No profile found')
      setIsLoading(false)
    }
  }

  const loadSavedRecordings = async (profileId: string) => {
    const { data, error } = await supabase
      .from('voice_recording_takes')
      .select(`
        *,
        dialogue:voice_dialogue_lines(
          *,
          character:voice_characters(*),
          scene:voice_scenes(*),
          episode:voice_episodes(*)
        ),
        assets:voice_recording_assets(*)
      `)
      .eq('volunteer_id', profileId)
      .in('status', ['saved', 'draft'])
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error loading saved recordings:', error)
    } else {
      console.log('Saved recordings loaded:', data?.length)
      // Map recordings to include audio URL from assets
      const recordingsWithAudio = (data || []).map(recording => ({
        ...recording,
        audio_url: recording.assets?.[0]?.file_path || recording.extracted_file_path || recording.original_file_path
      }))
      setSavedRecordings(recordingsWithAudio)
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
      console.log('Submissions loaded:', data?.length)
      setSubmissions(data || [])
    }
    setIsLoading(false)
  }

  const handleCreateSubmission = async (characterId: string, episodeId: string) => {
    if (!profile) return

    const { data: assignments } = await supabase
      .from('voice_character_assignments')
      .select('dialogue_line_id')
      .eq('character_id', characterId)
      .eq('volunteer_id', profile.id)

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
      loadSavedRecordings(profile.id)
    }
  }

  const handleSubmitRecording = async (recordingId: string) => {
    if (!profile) return

    const { error } = await supabase
      .from('voice_recording_takes')
      .update({ status: 'submitted' })
      .eq('id', recordingId)

    if (error) {
      console.error('Error submitting recording:', error)
      alert('Failed to submit recording')
    } else {
      alert('Recording submitted successfully!')
      loadSavedRecordings(profile.id)
      loadSubmissions(profile.id)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-500/20 text-emerald-400'
      case 'rejected':
        return 'bg-red-500/20 text-red-400'
      case 'submitted':
        return 'bg-blue-500/20 text-blue-400'
      default:
        return 'bg-slate-500/20 text-slate-400'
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading submissions...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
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
              <h1 className="text-xl font-cormorant font-semibold">My Submissions</h1>
            </div>
          </div>
        </div>

        <div className="px-4 py-6">
          <div className="w-full lg:max-w-4xl lg:mx-auto bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-6 text-center">
            <p className="text-slate-400 mb-4">Please complete your profile first.</p>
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

              <Link
                href="/voice-studio/record"
                className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
              >
                <AudioLines className="w-5 h-5" />
                <span className="text-[10px]">Record</span>
              </Link>

              <button className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-amber-400">
                <FileText className="w-5 h-5" />
                <span className="text-[10px]">Submit</span>
              </button>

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
      {/* Header */}
      <div className="bg-gradient-to-b from-[#12122a] to-[#0a0a1a] px-4 py-6">
        <div className="w-full lg:max-w-4xl lg:mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <Link
              href="/voice-studio/dashboard"
              className="w-10 h-10 bg-[#2a2a4a] rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-cormorant font-semibold">My Submissions</h1>
          </div>
          <p className="text-sm text-slate-400">Track your dialogue submissions and review status</p>
        </div>
      </div>

      {/* Submissions List */}
      <div className="px-4 py-6">
        <div className="w-full lg:max-w-4xl lg:mx-auto">
          {submissions.length === 0 && savedRecordings.length === 0 ? (
            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 text-center">
              <div className="w-20 h-20 bg-slate-500/20 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-6">
                <Send className="w-10 h-10" />
              </div>
              <h2 className="text-xl font-semibold mb-3">No Submissions Yet</h2>
              <p className="text-slate-400 mb-6 text-sm">
                Complete your assigned dialogue recordings and submit them for review.
              </p>
              <Link
                href="/voice-studio/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg transition-colors"
              >
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Submitted Submissions */}
              {submissions.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold mb-4 text-amber-400">Submitted for Review</h2>
                  <div className="space-y-4">
                    {submissions.map((submission) => (
                      <div
                        key={submission.id}
                        className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-lg">{submission.character?.name}</h3>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(submission.status)}`}>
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
                          <div className="bg-[#0a0a1a] rounded-lg p-3 mb-3">
                            <p className="text-sm font-medium mb-1 flex items-center gap-2 text-amber-400">
                              <MessageSquare className="w-4 h-4" />
                              Admin Review Comments:
                            </p>
                            <p className="text-sm text-slate-400">{submission.admin_review_comments}</p>
                          </div>
                        )}

                        {submission.status === 'rejected' && (
                          <button
                            onClick={() => handleCreateSubmission(submission.character_id, submission.episode_id)}
                            className="w-full py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                          >
                            <Send className="w-4 h-4" />
                            Resubmit
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Saved Recordings (Ready to Submit) */}
              {savedRecordings.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold mb-4 text-emerald-400">Saved Recordings ({savedRecordings.length})</h2>
                  <div className="space-y-3">
                    {savedRecordings.map((recording) => (
                      <div
                        key={recording.id}
                        className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold">{recording.dialogue?.character?.name || 'Unknown Character'}</h3>
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-400">
                                Saved
                              </span>
                            </div>
                            <p className="text-sm text-slate-400 mb-1">
                              {recording.dialogue?.yoruba_dialogue || recording.dialogue?.yoruba_text || 'Dialogue'}
                            </p>
                            <p className="text-xs text-slate-500">
                              {recording.dialogue?.episode?.title || 'Unknown Episode'} • Scene {recording.dialogue?.scene?.scene_number || '?'}
                            </p>
                          </div>
                        </div>
                        {recording.audio_url ? (
                          <div className="bg-[#0a0a1a] rounded-lg p-3 mb-2">
                            <audio
                              controls
                              src={recording.audio_url}
                              className="w-full"
                              style={{ height: '40px' }}
                            />
                          </div>
                        ) : (
                          <div className="w-full h-10 bg-[#0a0a1a] rounded-lg mb-2 flex items-center justify-center text-slate-500 text-sm gap-2">
                            <AlertCircle className="w-4 h-4" />
                            No audio file available
                          </div>
                        )}
                        <div className="flex gap-2">
                          <Link
                            href="/voice-studio/record"
                            className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors text-center"
                          >
                            Retake
                          </Link>
                          <button
                            onClick={() => handleSubmitRecording(recording.id)}
                            className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-black text-sm font-medium rounded-lg transition-colors"
                          >
                            Submit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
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

            <Link
              href="/voice-studio/record"
              className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
            >
              <AudioLines className="w-5 h-5" />
              <span className="text-[10px]">Record</span>
            </Link>

            <button className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-amber-400">
              <FileText className="w-5 h-5" />
              <span className="text-[10px]">Submit</span>
            </button>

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
