'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { CheckCircle, XCircle, Clock, MessageSquare, AudioLines } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [reviewForm, setReviewForm] = useState({
    action: 'approve',
    comments: '',
  })

  useEffect(() => {
    loadSubmissions()
  }, [])

  const loadSubmissions = async () => {
    setIsLoading(true)
    const { data, error } = await supabase
      .from('voice_recording_takes')
      .select(`
        *,
        dialogue_line:voice_dialogue_lines(*, character:voice_characters(*), scene:voice_scenes(*), episode:voice_episodes(*), production:voice_productions(*))
      `)
      .in('status', ['submitted', 'under_review', 'approved', 'rejected'])
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error loading submissions:', error)
    } else {
      setSubmissions(data || [])
    }
    setIsLoading(false)
  }

  const handleReview = async () => {
    if (!selectedSubmission) return

    const { error } = await supabase
      .from('voice_recording_takes')
      .update({
        status: reviewForm.action === 'approve' ? 'approved' : reviewForm.action === 'retake' ? 'draft' : 'rejected',
        admin_review_comments: reviewForm.comments,
      })
      .eq('id', selectedSubmission.id)

    if (error) {
      console.error('Error updating recording:', error)
      alert('Failed to update recording')
    } else {
      alert(`Recording ${reviewForm.action === 'approve' ? 'approved' : reviewForm.action === 'retake' ? 'sent back for retake' : 'rejected'} successfully!`)
      setShowReviewModal(false)
      loadSubmissions()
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
        <h1 className="text-3xl font-bold mb-2">Submissions Review</h1>
        <p className="text-slate-400">Review and approve volunteer dialogue submissions</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-400">Loading submissions...</div>
      ) : submissions.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
          <Clock className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Submissions Yet</h3>
          <p className="text-slate-400">
            Volunteers will submit their dialogue recordings here for your review.
          </p>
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
                      {submission.dialogue_line?.character?.name}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(submission.status)}`}>
                      <span className="flex items-center gap-1">
                        {getStatusIcon(submission.status)}
                        {submission.status}
                      </span>
                    </span>
                  </div>
                  <div className="text-sm text-slate-400 space-y-1">
                    <p>Episode: {submission.dialogue_line?.episode?.title}</p>
                    <p>Line: {submission.dialogue_line?.yoruba_dialogue}</p>
                    <p>Version: {submission.version_number}</p>
                    <p>Submitted: {new Date(submission.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {submission.admin_review_comments && (
                <div className="bg-white/5 rounded-lg p-3 mb-4">
                  <p className="text-sm font-medium mb-1">Admin Review Comments:</p>
                  <p className="text-sm text-slate-400">{submission.admin_review_comments}</p>
                </div>
              )}

              {submission.original_file_path && (
                <div className="bg-white/5 rounded-lg p-3 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AudioLines className="w-5 h-5 text-emerald-400" />
                    <span className="text-sm font-medium">Audio Preview</span>
                  </div>
                  <audio
                    src={submission.original_file_path}
                    className="w-full"
                    controls
                  />
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setSelectedSubmission(submission)
                    setReviewForm({ action: 'approve', comments: '' })
                    setShowReviewModal(true)
                  }}
                  className="flex-1 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approve
                </button>
                <button
                  onClick={() => {
                    setSelectedSubmission(submission)
                    setReviewForm({ action: 'reject', comments: '' })
                    setShowReviewModal(true)
                  }}
                  className="flex-1 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
                <button
                  onClick={() => {
                    setSelectedSubmission(submission)
                    setReviewForm({ action: 'retake', comments: '' })
                    setShowReviewModal(true)
                  }}
                  className="flex-1 py-2 bg-orange-600/20 hover:bg-orange-600/30 text-orange-400 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  Request Retake
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && selectedSubmission && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-lg w-full">
            <h2 className="text-2xl font-bold mb-6">
              {reviewForm.action === 'approve' ? 'Approve' : reviewForm.action === 'reject' ? 'Reject' : 'Request Retake for'}{' '}
              {selectedSubmission.dialogue_line?.character?.name}
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Review Comments</label>
                <textarea
                  value={reviewForm.comments}
                  onChange={(e) => setReviewForm({ ...reviewForm, comments: e.target.value })}
                  placeholder={reviewForm.action === 'approve' ? 'Optional approval notes...' : 'Please explain your decision...'}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[100px]"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReview}
                  className="flex-1 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all"
                >
                  {reviewForm.action === 'approve' ? 'Approve' : reviewForm.action === 'reject' ? 'Reject' : 'Request Retake'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
