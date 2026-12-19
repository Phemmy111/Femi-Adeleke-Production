'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Trophy, Star, Award, TrendingUp, Users, Target, Zap, Crown, Medal } from 'lucide-react'

export default function VolunteerPerformancePage() {
  const supabase = createClient()
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [achievements, setAchievements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPerformanceData()
  }, [])

  const loadPerformanceData = async () => {
    try {
      const res = await fetch('/api/admin/volunteer-performance')
      const data = await res.json()
      setLeaderboard(data.leaderboard || [])
      setAchievements(data.achievements || [])
    } catch (error) {
      console.error('Failed to load performance data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRankIcon = (index: number) => {
    if (index === 0) return <Crown className="w-6 h-6 text-yellow-400" />
    if (index === 1) return <Medal className="w-6 h-6 text-slate-300" />
    if (index === 2) return <Medal className="w-6 h-6 text-amber-600" />
    return <span className="w-6 h-6 flex items-center justify-center text-slate-400 font-bold">{index + 1}</span>
  }

  const getAchievementIcon = (type: string) => {
    switch (type) {
      case 'recordings': return <Target className="w-5 h-5" />
      case 'quality': return <Star className="w-5 h-5" />
      case 'activity': return <Zap className="w-5 h-5" />
      default: return <Award className="w-5 h-5" />
    }
  }

  if (loading) {
    return (
      <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Volunteer Performance</h1>
        <p className="text-sm md:text-base text-slate-400">Track volunteer achievements, ratings, and performance statistics</p>
      </div>

      {/* Leaderboard */}
      <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 border border-white/10 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Trophy className="w-6 h-6 text-amber-400" />
          <h2 className="text-xl font-bold">Leaderboard</h2>
          <span className="text-sm text-slate-400">Top performers by approval rate</span>
        </div>

        {leaderboard.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No performance data yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leaderboard.map((entry, index) => (
              <div
                key={entry.id}
                className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4 hover:border-emerald-500/30 transition-all"
              >
                <div className="flex-shrink-0">
                  {getRankIcon(index)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white truncate">{entry.volunteer?.full_name || 'Unknown'}</p>
                  <p className="text-sm text-slate-400">
                    {entry.total_recordings} recordings • {entry.approved_recordings} approved
                  </p>
                </div>
                <div className="flex-shrink-0 text-right">
                  <p className="text-2xl font-bold text-emerald-400">{entry.approval_rate.toFixed(1)}%</p>
                  <p className="text-xs text-slate-400">Approval Rate</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Achievements */}
      <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 border border-white/10 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Award className="w-6 h-6 text-purple-400" />
          <h2 className="text-xl font-bold">Recent Achievements</h2>
        </div>

        {achievements.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Award className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No achievements earned yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-purple-500/30 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                    {getAchievementIcon(achievement.achievement_type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white text-sm">{achievement.achievement_name}</p>
                    <p className="text-xs text-slate-400 mt-1">{achievement.achievement_description}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      {achievement.volunteer?.full_name || 'Unknown'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-emerald-900/20 to-emerald-800/20 border border-emerald-500/20 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <span className="text-sm text-slate-400">Top Approval Rate</span>
          </div>
          <p className="text-3xl font-bold text-emerald-400">
            {leaderboard.length > 0 ? leaderboard[0].approval_rate.toFixed(1) : 0}%
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-900/20 to-blue-800/20 border border-blue-500/20 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-blue-400" />
            <span className="text-sm text-slate-400">Active Volunteers</span>
          </div>
          <p className="text-3xl font-bold text-blue-400">{leaderboard.length}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-900/20 to-purple-800/20 border border-purple-500/20 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <Star className="w-5 h-5 text-purple-400" />
            <span className="text-sm text-slate-400">Total Achievements</span>
          </div>
          <p className="text-3xl font-bold text-purple-400">{achievements.length}</p>
        </div>
      </div>
    </div>
  )
}
