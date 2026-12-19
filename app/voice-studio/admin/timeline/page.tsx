'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Calendar, Clock, AlertTriangle, CheckCircle, Plus, Edit, Target, PlayCircle, BarChart3, FileText, Upload, Truck } from 'lucide-react'

export default function ProjectTimelinePage() {
  const supabase = createClient()
  const [productions, setProductions] = useState<any[]>([])
  const [selectedProduction, setSelectedProduction] = useState<string>('all')
  const [milestones, setMilestones] = useState<any[]>([])
  const [events, setEvents] = useState<any[]>([])
  const [upcoming, setUpcoming] = useState<any[]>([])
  const [overdue, setOverdue] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showMilestoneModal, setShowMilestoneModal] = useState(false)
  const [showEventModal, setShowEventModal] = useState(false)
  const [newMilestone, setNewMilestone] = useState({
    milestone_name: '',
    milestone_description: '',
    target_date: '',
    priority: 'medium'
  })

  useEffect(() => {
    loadProductions()
    loadTimelineData()
  }, [selectedProduction])

  const loadProductions = async () => {
    const { data } = await supabase
      .from('voice_productions')
      .select('*')
      .order('created_at', { ascending: false })
    setProductions(data || [])
  }

  const loadTimelineData = async () => {
    setLoading(true)
    try {
      const url = selectedProduction === 'all'
        ? '/api/admin/timeline'
        : `/api/admin/timeline?productionId=${selectedProduction}`

      const res = await fetch(url)
      const data = await res.json()

      if (selectedProduction === 'all') {
        setUpcoming(data.upcoming || [])
        setOverdue(data.overdue || [])
        setMilestones([])
        setEvents([])
      } else {
        setMilestones(data.milestones || [])
        setEvents(data.events || [])
        setUpcoming([])
        setOverdue([])
      }
    } catch (error) {
      console.error('Failed to load timeline:', error)
    } finally {
      setLoading(false)
    }
  }

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'recording': return <PlayCircle className="w-4 h-4" />
      case 'mixing': return <BarChart3 className="w-4 h-4" />
      case 'review': return <FileText className="w-4 h-4" />
      case 'export': return <Upload className="w-4 h-4" />
      case 'delivery': return <Truck className="w-4 h-4" />
      default: return <Target className="w-4 h-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
      case 'in_progress': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      case 'delayed': return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
      case 'overdue': return 'bg-red-500/20 text-red-400 border-red-500/30'
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-400'
      case 'high': return 'text-orange-400'
      case 'medium': return 'text-yellow-400'
      default: return 'text-slate-400'
    }
  }

  const createMilestone = async () => {
    try {
      const res = await fetch('/api/admin/timeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'milestone',
          ...newMilestone,
          production_id: selectedProduction
        })
      })
      if (res.ok) {
        setShowMilestoneModal(false)
        setNewMilestone({ milestone_name: '', milestone_description: '', target_date: '', priority: 'medium' })
        loadTimelineData()
      }
    } catch (error) {
      console.error('Failed to create milestone:', error)
    }
  }

  const updateMilestoneStatus = async (id: string, status: string) => {
    try {
      await fetch('/api/admin/timeline', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, type: 'milestone', status })
      })
      loadTimelineData()
    } catch (error) {
      console.error('Failed to update milestone:', error)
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Project Timeline & Milestones</h1>
          <p className="text-sm md:text-base text-slate-400">Track production deadlines, milestones, and project progress</p>
        </div>
        <select
          value={selectedProduction}
          onChange={(e) => setSelectedProduction(e.target.value)}
          className="px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="all">All Productions</option>
          {productions.map((prod) => (
            <option key={prod.id} value={prod.id}>{prod.title}</option>
          ))}
        </select>
      </div>

      {/* Alert for overdue items */}
      {overdue.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400" />
          <div className="flex-1">
            <p className="font-medium text-red-400">{overdue.length} Overdue Milestone{overdue.length > 1 ? 's' : ''}</p>
            <p className="text-sm text-slate-400">Action required to stay on schedule</p>
          </div>
        </div>
      )}

      {/* Upcoming Milestones (All Productions View) */}
      {selectedProduction === 'all' && (
        <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Calendar className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-bold">Upcoming Milestones</h2>
          </div>

          {upcoming.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No upcoming milestones</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map((item) => (
                <div
                  key={item.id}
                  className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4 hover:border-blue-500/30 transition-all"
                >
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <Target className="w-6 h-6 text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white">{item.milestone_name}</p>
                    <p className="text-sm text-slate-400">{item.production?.title}</p>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <p className="text-sm font-medium text-slate-300">{new Date(item.target_date).toLocaleDateString()}</p>
                    <p className={`text-xs ${getPriorityColor(item.priority)}`}>{item.priority}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Production-specific Timeline */}
      {selectedProduction !== 'all' && (
        <>
          {/* Milestones */}
          <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Target className="w-6 h-6 text-purple-400" />
                <h2 className="text-xl font-bold">Milestones</h2>
              </div>
              <button
                onClick={() => setShowMilestoneModal(true)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-white text-sm font-medium flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Milestone
              </button>
            </div>

            {milestones.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No milestones yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {milestones.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-purple-500/30 transition-all"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        {item.status === 'completed' ? (
                          <CheckCircle className="w-6 h-6 text-emerald-400" />
                        ) : (
                          <Clock className="w-6 h-6 text-slate-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <p className="font-medium text-white">{item.milestone_name}</p>
                          <span className={`px-2 py-0.5 rounded text-xs ${getStatusColor(item.status)}`}>
                            {item.status}
                          </span>
                          <span className={`text-xs ${getPriorityColor(item.priority)}`}>{item.priority}</span>
                        </div>
                        {item.milestone_description && (
                          <p className="text-sm text-slate-400 mb-2">{item.milestone_description}</p>
                        )}
                        <p className="text-sm text-slate-500">
                          Target: {new Date(item.target_date).toLocaleDateString()}
                          {item.assigned_to && ` • Assigned to: ${item.assigned_to.full_name}`}
                        </p>
                      </div>
                      {item.status !== 'completed' && (
                        <button
                          onClick={() => updateMilestoneStatus(item.id, 'completed')}
                          className="px-3 py-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-xs rounded-lg"
                        >
                          Mark Complete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Timeline Events (Gantt-style) */}
          <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <BarChart3 className="w-6 h-6 text-emerald-400" />
              <h2 className="text-xl font-bold">Timeline Events</h2>
            </div>

            {events.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No timeline events yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-emerald-500/30 transition-all"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                        {getEventIcon(event.event_type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <p className="font-medium text-white">{event.event_name}</p>
                          <span className={`px-2 py-0.5 rounded text-xs ${getStatusColor(event.status)}`}>
                            {event.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-400 mb-2">
                          {event.episode?.title || 'Production-wide'}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(event.start_date).toLocaleDateString()} - {new Date(event.end_date).toLocaleDateString()}
                          </span>
                          {event.progress > 0 && (
                            <span className="flex items-center gap-1">
                              <BarChart3 className="w-3 h-3" />
                              {event.progress}% complete
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Add Milestone Modal */}
      {showMilestoneModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-lg w-full">
            <h2 className="text-2xl font-bold mb-6">Add Milestone</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Milestone Name</label>
                <input
                  type="text"
                  value={newMilestone.milestone_name}
                  onChange={(e) => setNewMilestone({ ...newMilestone, milestone_name: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g., Complete Episode 1 Recording"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description (Optional)</label>
                <textarea
                  value={newMilestone.milestone_description}
                  onChange={(e) => setNewMilestone({ ...newMilestone, milestone_description: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[80px]"
                  placeholder="Add details about this milestone..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Target Date</label>
                <input
                  type="date"
                  value={newMilestone.target_date}
                  onChange={(e) => setNewMilestone({ ...newMilestone, target_date: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Priority</label>
                <select
                  value={newMilestone.priority}
                  onChange={(e) => setNewMilestone({ ...newMilestone, priority: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowMilestoneModal(false)}
                  className="flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={createMilestone}
                  className="flex-1 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all"
                >
                  Create Milestone
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
