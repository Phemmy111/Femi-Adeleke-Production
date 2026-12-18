'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { ArrowLeft, User, Clock, CheckCircle, XCircle, MessageSquare, Send } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export default function CharacterRequestsPage() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [isAdmin, setIsAdmin] = useState(false)
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRequest, setSelectedRequest] = useState<any>(null)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [reviewForm, setReviewForm] = useState({
    action: 'approve',
    comments: '',
  })

  useEffect(() => {
    checkAdmin()
  }, [userId, user, router])

  const checkAdmin = async () => {
    try {
      if (!userId) {
        router.push('/sign-in?redirect_url=/voice-studio/admin/character-requests')
        return
      }

      const email = user?.emailAddresses?.[0]?.emailAddress

      // Temporary client-side fallback
      if (email === 'femiadeleke2020@gmail.com') {
        setIsAdmin(true)
        loadRequests()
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
        loadRequests()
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

  const loadRequests = async () => {
    try {
      const res = await fetch('/api/voice-studio/character-requests')
      const data = await res.json()

      if (res.ok) {
        // Filter for pending requests
        const pendingRequests = (data.data || []).filter((r: any) => r.status === 'pending')
        setRequests(pendingRequests)
      } else {
        console.error('Error loading requests:', data)
      }
    } catch (error) {
      console.error('Failed to load requests:', error)
    }
  }

  const handleReview = async () => {
    if (!selectedRequest) return

    try {
      // Update request status
      const updateRes = await fetch(`/api/voice-studio/character-requests/${selectedRequest.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: reviewForm.action === 'approve' ? 'approved' : 'rejected',
          reviewed_at: new Date().toISOString(),
          reviewed_by_admin_id: user?.emailAddresses?.[0]?.emailAddress,
          admin_review_comments: reviewForm.comments,
        }),
      })

      if (!updateRes.ok) {
        const errorData = await updateRes.json()
        alert('Failed to update request: ' + (errorData.error || errorData.message || 'Unknown error'))
        return
      }

      // If approved, create assignment
      if (reviewForm.action === 'approve') {
        const assignRes = await fetch('/api/voice-studio/assignments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            character_id: selectedRequest.character_id,
            volunteer_id: selectedRequest.volunteer_id,
            assigned_by_admin_id: user?.emailAddresses?.[0]?.emailAddress,
            status: 'active',
          }),
        })

        if (!assignRes.ok) {
          const errorData = await assignRes.json()
          alert('Request approved but failed to create assignment: ' + (errorData.error || errorData.message || 'Unknown error'))
        }
      }

      alert(`Request ${reviewForm.action === 'approve' ? 'approved' : 'rejected'} successfully!`)
      setShowReviewModal(false)
      setReviewForm({ action: 'approve', comments: '' })
      setSelectedRequest(null)
      loadRequests()
    } catch (error) {
      console.error('Review error:', error)
      alert('Failed to update request')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
      case 'rejected':
        return 'bg-red-500/20 text-red-400 border-red-500/30'
      case 'pending':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30'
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
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/voice-studio/admin"
            className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Character Assignment Requests</h1>
            <p className="text-slate-400">Review and approve volunteer character requests</p>
          </div>
        </div>

        {requests.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
            <Clock className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Pending Requests</h3>
            <p className="text-slate-400">
              Volunteers will submit character requests here for your review.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <div
                key={request.id}
                className="bg-white/5 border border-white/10 rounded-xl p-6 hover:border-emerald-500/30 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">
                        {request.character?.name}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}>
                        <span className="flex items-center gap-1">
                          {getStatusIcon(request.status)}
                          {request.status}
                        </span>
                      </span>
                    </div>
                    <div className="text-sm text-slate-400 space-y-1">
                      <p>Volunteer: {request.volunteer?.full_name} ({request.volunteer?.email})</p>
                      <p>Production: {request.character?.production?.title}</p>
                      <p>Requested: {new Date(request.requested_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                {request.request_message && (
                  <div className="bg-white/5 rounded-lg p-3 mb-4">
                    <p className="text-sm font-medium mb-1">Volunteer's Message:</p>
                    <p className="text-sm text-slate-400">"{request.request_message}"</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setSelectedRequest(request)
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
                      setSelectedRequest(request)
                      setReviewForm({ action: 'reject', comments: '' })
                      setShowReviewModal(true)
                    }}
                    className="flex-1 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {showReviewModal && selectedRequest && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-lg w-full">
            <h2 className="text-2xl font-bold mb-6">
              {reviewForm.action === 'approve' ? 'Approve' : 'Reject'} {selectedRequest.character?.name}
            </h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Review Comments (Optional)</label>
              <textarea
                value={reviewForm.comments}
                onChange={(e) => setReviewForm({ ...reviewForm, comments: e.target.value })}
                placeholder="Add your feedback for the volunteer..."
                className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                rows={4}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowReviewModal(false)
                  setSelectedRequest(null)
                  setReviewForm({ action: 'approve', comments: '' })
                }}
                className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReview}
                className={`flex-1 py-3 ${
                  reviewForm.action === 'approve' 
                    ? 'bg-emerald-600 hover:bg-emerald-500' 
                    : 'bg-red-600 hover:bg-red-500'
                } text-white font-semibold rounded-lg transition-colors`}
              >
                {reviewForm.action === 'approve' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
