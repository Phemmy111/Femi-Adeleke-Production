'use client'

import { useEffect, useState } from 'react'
import { Plus, Trash2, UserCheck, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([])
  const [characters, setCharacters] = useState<any[]>([])
  const [volunteers, setVolunteers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    character_id: '',
    volunteer_id: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const assignRes = await fetch('/api/voice-studio/assignments')
      const assignData = await assignRes.json()
      if (assignRes.ok) setAssignments(Array.isArray(assignData) ? assignData : [])

      const charRes = await fetch('/api/voice-studio/characters')
      const charData = await charRes.json()
      if (charRes.ok) setCharacters(Array.isArray(charData) ? charData : [])

      const volRes = await fetch('/api/voice-studio/volunteers')
      const volData = await volRes.json()
      if (volRes.ok) setVolunteers(Array.isArray(volData) ? volData : [])
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/voice-studio/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (!res.ok) {
        const errorData = await res.json()
        alert('Failed to create assignment: ' + (errorData.error || 'Unknown error'))
        return
      }
      setShowModal(false)
      setFormData({ character_id: '', volunteer_id: '' })
      loadData()
    } catch (error) {
      console.error('Failed to create assignment:', error)
      alert('Failed to create assignment. Please try again.')
    }
  }

  const handleDelete = async (assignmentId: string) => {
    if (!confirm('Are you sure you want to remove this assignment?')) return

    try {
      const res = await fetch(`/api/voice-studio/assignments/${assignmentId}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const errorData = await res.json()
        alert('Failed to delete assignment: ' + (errorData.error || 'Unknown error'))
        return
      }
      loadData()
    } catch (error) {
      console.error('Failed to delete assignment:', error)
      alert('Failed to delete assignment. Please try again.')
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
            <h1 className="text-3xl font-bold">Character Assignments</h1>
            <p className="text-slate-400">Assign volunteers to characters for recording</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Assignment
          </button>
        </div>

        <div className="space-y-4">
          {assignments.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center">
              <UserCheck className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No assignments yet</h3>
              <p className="text-slate-400 mb-4">Assign volunteers to characters to start the recording process</p>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create First Assignment
              </button>
            </div>
          ) : (
            assignments.map((assignment) => (
              <div key={assignment.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-sm rounded-full">
                        {assignment.character?.name}
                      </span>
                      <span className="text-slate-400">→</span>
                      <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-sm rounded-full">
                        {assignment.volunteer?.full_name}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400">{assignment.volunteer?.email}</p>
                    {assignment.character?.description && (
                      <p className="text-sm text-slate-500 mt-2">{assignment.character.description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(assignment.id)}
                    className="px-3 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">New Assignment</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Character *</label>
                  <select
                    required
                    value={formData.character_id}
                    onChange={(e) => setFormData({ ...formData, character_id: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="" className="text-slate-400">Select character</option>
                    {characters.map((char) => (
                      <option key={char.id} value={char.id} className="text-white">{char.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Volunteer *</label>
                  <select
                    required
                    value={formData.volunteer_id}
                    onChange={(e) => setFormData({ ...formData, volunteer_id: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="" className="text-slate-400">Select volunteer</option>
                    {volunteers.map((vol) => (
                      <option key={vol.id} value={vol.id} className="text-white">{vol.full_name} ({vol.email})</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
                  >
                    Create Assignment
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
