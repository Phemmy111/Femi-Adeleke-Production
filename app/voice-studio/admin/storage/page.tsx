'use client'

import { useEffect, useState } from 'react'
import { HardDrive, Trash2, RefreshCw, ArrowLeft, Database, FileAudio, AlertTriangle } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function StorageManagementPage() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [cleaning, setCleaning] = useState(false)
  const [cleanupDays, setCleanupDays] = useState(30)
  const [cleanupResult, setCleanupResult] = useState<any>(null)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const res = await fetch('/api/admin/storage-stats')
      const data = await res.json()
      if (res.ok) {
        setStats(data)
      } else {
        console.error('Failed to load stats:', data.error)
      }
    } catch (error) {
      console.error('Failed to load stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCleanup = async () => {
    if (!confirm(`Delete all deleted recordings older than ${cleanupDays} days? This cannot be undone.`)) {
      return
    }

    setCleaning(true)
    try {
      const res = await fetch('/api/admin/storage-cleanup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ daysOld: cleanupDays }),
      })
      const data = await res.json()
      if (res.ok) {
        setCleanupResult(data)
        loadStats() // Refresh stats after cleanup
      } else {
        alert('Failed to cleanup storage: ' + (data.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Failed to cleanup storage:', error)
      alert('Failed to cleanup storage. Please try again.')
    } finally {
      setCleaning(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading storage stats...</p>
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
            <h1 className="text-3xl font-bold">Storage Management</h1>
            <p className="text-slate-400">Monitor and optimize Supabase storage usage</p>
          </div>
          <button
            onClick={loadStats}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {/* Storage Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400">
                <HardDrive className="w-6 h-6" />
              </div>
              <span className="text-sm text-slate-400">Total Storage</span>
            </div>
            <p className="text-3xl font-bold">{stats?.totalSizeMB || '0'} MB</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400">
                <Database className="w-6 h-6" />
              </div>
              <span className="text-sm text-slate-400">Total Files</span>
            </div>
            <p className="text-3xl font-bold">{stats?.fileCount || '0'}</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                <FileAudio className="w-6 h-6" />
              </div>
              <span className="text-sm text-slate-400">Recordings</span>
            </div>
            <p className="text-3xl font-bold">{stats?.recordingCount || '0'}</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center text-orange-400">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <span className="text-sm text-slate-400">Deleted (Cleanable)</span>
            </div>
            <p className="text-3xl font-bold">{stats?.deletedRecordings || '0'}</p>
          </div>
        </div>

        {/* Cleanup Section */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-red-400" />
            Storage Cleanup
          </h2>
          <p className="text-slate-400 mb-6">
            Delete old deleted recordings to free up storage space. Only recordings with status='deleted' will be removed.
          </p>

          <div className="flex items-center gap-4 mb-6">
            <label className="text-sm font-medium">Delete recordings older than:</label>
            <select
              value={cleanupDays}
              onChange={(e) => setCleanupDays(parseInt(e.target.value))}
              className="px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
              <option value={30}>30 days</option>
              <option value={60}>60 days</option>
              <option value={90}>90 days</option>
            </select>
            <span className="text-sm text-slate-400">
              Estimated cleanup: ~{stats?.estimatedCleanupSize || '0'} MB
            </span>
          </div>

          <button
            onClick={handleCleanup}
            disabled={cleaning || (stats?.deletedRecordings || 0) === 0}
            className="px-6 py-3 bg-red-600 hover:bg-red-500 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            {cleaning ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Cleaning...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                Run Cleanup
              </>
            )}
          </button>

          {cleanupResult && (
            <div className="mt-4 p-4 bg-emerald-500/20 border border-emerald-500/30 rounded-lg">
              <p className="text-emerald-400 font-medium">Cleanup completed successfully!</p>
              <p className="text-sm text-slate-300 mt-1">
                Deleted {cleanupResult.deletedRecordings} recordings and {cleanupResult.deletedFiles} files
              </p>
            </div>
          )}
        </div>

        {/* Storage Tips */}
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-amber-400">
            <AlertTriangle className="w-5 h-5" />
            Storage Tips
          </h3>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>• Regularly run cleanup to free up space from deleted recordings</li>
            <li>• Recordings marked as "deleted" are kept for recovery but consume storage</li>
            <li>• Supabase free tier has 1GB storage limit</li>
            <li>• Monitor usage regularly to avoid hitting limits</li>
            <li>• Consider audio compression for large recordings</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
