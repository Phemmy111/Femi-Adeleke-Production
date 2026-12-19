'use client'

import { useState, useEffect } from 'react'
import { BarChart3, Users, Film, Clock, TrendingUp, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' })

  useEffect(() => {
    loadAnalytics()
  }, [dateRange])

  const loadAnalytics = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (dateRange.startDate) params.append('startDate', dateRange.startDate)
      if (dateRange.endDate) params.append('endDate', dateRange.endDate)

      const res = await fetch(`/api/admin/analytics?${params.toString()}`)
      const data = await res.json()
      if (res.ok) {
        setAnalytics(data)
      }
    } catch (error) {
      console.error('Failed to load analytics:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <div className="bg-white/5 border border-white/10 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-2">
        <Icon className={`w-5 h-5 ${color}`} />
        <span className="text-slate-400 text-sm">{label}</span>
      </div>
      <div className="text-3xl font-bold">{value}</div>
    </div>
  )

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Analytics Dashboard</h1>
        <p className="text-slate-400">Track recording statistics and production progress</p>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Start Date</label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              className="bg-slate-800 border border-slate-600 rounded-lg px-4 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">End Date</label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              className="bg-slate-800 border border-slate-600 rounded-lg px-4 py-2 text-white"
            />
          </div>
          <button
            onClick={() => setDateRange({ startDate: '', endDate: '' })}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-400">Loading analytics...</div>
      ) : !analytics ? (
        <div className="text-center py-12 text-slate-400">No data available</div>
      ) : (
        <>
          {/* Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={BarChart3}
              label="Total Recordings"
              value={analytics.totalRecordings}
              color="text-blue-400"
            />
            <StatCard
              icon={Clock}
              label="Total Duration (min)"
              value={analytics.totalDuration}
              color="text-emerald-400"
            />
            <StatCard
              icon={Users}
              label="Active Volunteers"
              value={analytics.volunteerActivity?.length || 0}
              color="text-purple-400"
            />
            <StatCard
              icon={Film}
              label="Productions"
              value={analytics.productionCounts?.length || 0}
              color="text-orange-400"
            />
          </div>

          {/* Status Breakdown */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              Recording Status Breakdown
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-slate-400">Approved</span>
                </div>
                <div className="text-2xl font-bold text-emerald-400">
                  {analytics.statusCounts?.approved || 0}
                </div>
              </div>
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-slate-400">Submitted</span>
                </div>
                <div className="text-2xl font-bold text-blue-400">
                  {analytics.statusCounts?.submitted || 0}
                </div>
              </div>
              <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 text-purple-400" />
                  <span className="text-sm text-slate-400">Under Review</span>
                </div>
                <div className="text-2xl font-bold text-purple-400">
                  {analytics.statusCounts?.under_review || 0}
                </div>
              </div>
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <span className="text-sm text-slate-400">Rejected</span>
                </div>
                <div className="text-2xl font-bold text-red-400">
                  {analytics.statusCounts?.rejected || 0}
                </div>
              </div>
            </div>
          </div>

          {/* Production Progress */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Film className="w-5 h-5 text-orange-400" />
              Production Progress
            </h2>
            <div className="space-y-4">
              {analytics.progressByProduction?.map((prod: any) => (
                <div key={prod.id}>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">{prod.name}</span>
                    <span className="text-slate-400">{prod.completed} / {prod.total} ({prod.percentage}%)</span>
                  </div>
                  <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all"
                      style={{ width: `${prod.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Volunteers */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-400" />
              Top Volunteers
            </h2>
            <div className="space-y-3">
              {analytics.volunteerActivity?.map((vol: any, index: number) => (
                <div key={vol.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center text-purple-400 font-bold">
                      {index + 1}
                    </div>
                    <span className="font-medium">{vol.name}</span>
                  </div>
                  <span className="text-slate-400">{vol.count} recordings</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recordings by Production */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              Recordings by Production
            </h2>
            <div className="space-y-3">
              {analytics.productionCounts?.map((prod: any) => (
                <div key={prod.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                  <span className="font-medium">{prod.name}</span>
                  <span className="text-slate-400">{prod.count} recordings</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
