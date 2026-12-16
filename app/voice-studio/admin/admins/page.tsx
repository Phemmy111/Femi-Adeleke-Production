'use client'

import { useEffect, useState } from 'react'
import { Plus, Trash2, UserCheck, X, Shield } from 'lucide-react'
import Link from 'next/link'
import { useAuth, useUser } from '@clerk/nextjs'

export const dynamic = 'force-dynamic'

export default function AdminsPage() {
  const { userId } = useAuth()
  const { user } = useUser()
  const [admins, setAdmins] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [error, setError] = useState('')
  const [isSuperAdmin, setIsSuperAdmin] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
  })

  useEffect(() => {
    loadAdmins()
    checkSuperAdmin()
  }, [])

  const checkSuperAdmin = async () => {
    try {
      const email = user?.emailAddresses?.[0]?.emailAddress
      if (!email) return

      const response = await fetch('/api/admin/admins')
      const data = await response.json()
      const currentAdmin = data.find((a: any) => a.email === email)
      setIsSuperAdmin(currentAdmin?.role === 'superadmin')
    } catch (error) {
      console.error('Failed to check superadmin status:', error)
    }
  }

  const loadAdmins = async () => {
    try {
      const response = await fetch('/api/admin/admins')
      const data = await response.json()
      setAdmins(data || [])
    } catch (error) {
      console.error('Failed to load admins:', error)
      setError('Failed to load admins')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const email = user?.emailAddresses?.[0]?.emailAddress
      const response = await fetch('/api/admin/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, currentAdminEmail: email }),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to add admin')
      }
      setShowModal(false)
      setFormData({ email: '' })
      loadAdmins()
    } catch (error: any) {
      console.error('Failed to add admin:', error)
      setError(error.message || 'Failed to add admin')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this admin?')) return

    try {
      const response = await fetch(`/api/admin/admins/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to remove admin')
      loadAdmins()
    } catch (error) {
      console.error('Failed to remove admin:', error)
      setError('Failed to remove admin')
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
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/voice-studio/admin" className="text-slate-400 hover:text-white mb-2 inline-block">
              ← Back to Admin
            </Link>
            <h1 className="text-3xl font-bold">Admin Management</h1>
            {isSuperAdmin && (
              <p className="text-sm text-emerald-400">You are a Superadmin</p>
            )}
          </div>
          {isSuperAdmin && (
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Admin
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400">
            {error}
            <button onClick={() => setError('')} className="ml-2 float-right">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left p-4 text-slate-400 font-medium">Email</th>
                <th className="text-left p-4 text-slate-400 font-medium">Role</th>
                <th className="text-left p-4 text-slate-400 font-medium">Status</th>
                <th className="text-left p-4 text-slate-400 font-medium">Added</th>
                <th className="text-right p-4 text-slate-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((admin) => (
                <tr key={admin.id} className="border-b border-white/5 last:border-0">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        admin.role === 'superadmin' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {admin.role === 'superadmin' ? <Shield className="w-5 h-5" /> : <UserCheck className="w-5 h-5" />}
                      </div>
                      <div>
                        <div className="font-medium">{admin.email}</div>
                        {admin.clerk_user_id && (
                          <div className="text-xs text-slate-500">Connected</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      admin.role === 'superadmin'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-slate-500/20 text-slate-400'
                    }`}>
                      {admin.role || 'admin'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      admin.is_active
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {admin.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4 text-slate-400">
                    {new Date(admin.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    {isSuperAdmin && admin.email !== 'femiadeleke2020@gmail.com' && admin.role !== 'superadmin' && (
                      <button
                        onClick={() => handleDelete(admin.id)}
                        className="px-3 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm transition-colors"
                        title="Remove Admin"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Add New Admin</h2>
                <button
                  onClick={() => {
                    setShowModal(false)
                    setFormData({ email: '' })
                  }}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
                    {error}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-2">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="admin@example.com"
                  />
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setFormData({ email: '' })
                    }}
                    className="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg font-medium transition-colors"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors disabled:opacity-50"
                    disabled={submitting}
                  >
                    {submitting ? 'Adding...' : 'Add Admin'}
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
