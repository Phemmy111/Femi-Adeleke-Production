'use client'

import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, UserPlus, User, Mail, Phone, ArrowLeft, Clock } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function VolunteersPage() {
  const [volunteers, setVolunteers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadVolunteers()
  }, [])

  const loadVolunteers = async () => {
    try {
      const res = await fetch('/api/voice-studio/volunteers')
      const data = await res.json()
      if (res.ok) {
        setVolunteers(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error('Failed to load volunteers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (volunteerId: string) => {
    try {
      const res = await fetch(`/api/voice-studio/volunteers/${volunteerId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' }),
      })
      if (res.ok) {
        loadVolunteers()
      }
    } catch (error) {
      console.error('Failed to approve volunteer:', error)
    }
  }

  const handleReject = async (volunteerId: string) => {
    try {
      const res = await fetch(`/api/voice-studio/volunteers/${volunteerId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected' }),
      })
      if (res.ok) {
        loadVolunteers()
      }
    } catch (error) {
      console.error('Failed to reject volunteer:', error)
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/voice-studio/admin" className="text-slate-400 hover:text-white mb-2 inline-block">
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              Back to Admin
            </Link>
            <h1 className="text-3xl font-bold">Volunteers</h1>
            <p className="text-slate-400">Approve volunteers and assign characters</p>
          </div>
        </div>

        {volunteers.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center">
            <User className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No volunteers yet</h3>
            <p className="text-slate-400 mb-4">
              Volunteers will appear here after they complete registration.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {volunteers.map((volunteer) => (
              <div key={volunteer.id} className="bg-white/5 border border-white/10 rounded-xl p-4 sm:p-6">
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 flex-shrink-0">
                    <User className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <h3 className="text-lg sm:text-xl font-semibold truncate">{volunteer.full_name}</h3>
                        <p className="text-xs sm:text-sm text-slate-400 flex items-center gap-1 sm:gap-2 truncate">
                          <Mail className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                          <span className="truncate">{volunteer.email}</span>
                        </p>
                      </div>
                      <div className="flex-shrink-0">
                        {volunteer.status === 'pending' && (
                          <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span className="hidden sm:inline">Pending</span>
                          </span>
                        )}
                        {volunteer.status === 'approved' && (
                          <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded-full flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            <span className="hidden sm:inline">Approved</span>
                          </span>
                        )}
                        {volunteer.status === 'rejected' && (
                          <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded-full flex items-center gap-1">
                            <XCircle className="w-3 h-3" />
                            <span className="hidden sm:inline">Rejected</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-xs sm:text-sm mb-3 sm:mb-4">
                      <div className="min-w-0">
                        <span className="text-slate-400">WhatsApp:</span>
                        <span className="ml-1 sm:ml-2 truncate block">{volunteer.whatsapp_number || 'Not provided'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Registered:</span>
                        <span className="ml-1 sm:ml-2">{new Date(volunteer.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {volunteer.assignments && volunteer.assignments.length > 0 && (
                      <div className="mb-3 sm:mb-4">
                        <p className="text-xs sm:text-sm text-slate-400 mb-2">Assigned Characters:</p>
                        <div className="flex flex-wrap gap-1 sm:gap-2">
                          {volunteer.assignments.map((assignment: any) => (
                            <span
                              key={assignment.id}
                              className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full"
                            >
                              {assignment.character?.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-3 sm:pt-4 border-t border-white/10">
                      {volunteer.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(volunteer.id)}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium transition-colors flex-1"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(volunteer.id)}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm font-medium transition-colors flex-1"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </>
                      )}
                      {volunteer.status === 'approved' && (
                        <Link
                          href={`/voice-studio/admin/volunteers/${volunteer.id}/assign`}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors flex-1"
                        >
                          <UserPlus className="w-4 h-4" />
                          {volunteer.assignments?.length > 0 ? 'Edit Assignments' : 'Assign Character'}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
