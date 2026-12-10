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
              <div key={volunteer.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400">
                        <User className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold">{volunteer.full_name}</h3>
                        <p className="text-sm text-slate-400 flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          {volunteer.email}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      <div>
                        <span className="text-slate-400">WhatsApp:</span>
                        <span className="ml-2">{volunteer.whatsapp_number || 'Not provided'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Registered:</span>
                        <span className="ml-2">{new Date(volunteer.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {volunteer.assignments && volunteer.assignments.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm text-slate-400 mb-2">Assigned Characters:</p>
                        <div className="flex flex-wrap gap-2">
                          {volunteer.assignments.map((assignment: any) => (
                            <span
                              key={assignment.id}
                              className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full"
                            >
                              {assignment.character?.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-4 pt-4 border-t border-white/10 flex gap-3">
                      {volunteer.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(volunteer.id)}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium transition-colors"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(volunteer.id)}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm font-medium transition-colors"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </>
                      )}
                      {volunteer.status === 'approved' && (
                        <Link
                          href={`/voice-studio/admin/volunteers/${volunteer.id}/assign`}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors"
                        >
                          <UserPlus className="w-4 h-4" />
                          {volunteer.assignments?.length > 0 ? 'Edit Assignments' : 'Assign Character'}
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="ml-4">
                    {volunteer.status === 'pending' && (
                      <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full flex items-center gap-2">
                        <Clock className="w-3 h-3" />
                        Pending
                      </span>
                    )}
                    {volunteer.status === 'approved' && (
                      <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded-full flex items-center gap-2">
                        <CheckCircle className="w-3 h-3" />
                        Approved
                      </span>
                    )}
                    {volunteer.status === 'rejected' && (
                      <span className="px-3 py-1 bg-red-500/20 text-red-400 text-xs rounded-full flex items-center gap-2">
                        <XCircle className="w-3 h-3" />
                        Rejected
                      </span>
                    )}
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
