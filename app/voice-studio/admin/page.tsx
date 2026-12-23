'use client'

import { useEffect, useState } from 'react'
import { useAuth, SignOutButton } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import {
  PlayCircle,
  Users,
  Mic,
  FileAudio,
  Settings,
  Shield,
  LogOut,
  Music,
  Download,
  Sparkles,
  Bot,
  Film,
  Video,
  HardDrive,
  LayoutDashboard,
  Clock,
  TrendingUp,
  UserPlus,
  ChevronRight,
  Menu,
  X,
  Bell,
  CheckCircle,
  AlertCircle,
  Home,
} from 'lucide-react'
import Link from 'next/link'
import { useUser } from '@clerk/nextjs'

export const dynamic = 'force-dynamic'

export default function AdminDashboard() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true) // Will be set by useEffect based on screen size
  const [stats, setStats] = useState({
    productions: 0,
    volunteers: 0,
    recordings: 0,
    submissions: 0,
  })
  const [recentActivity, setRecentActivity] = useState<any[]>([])
  const [statsLoading, setStatsLoading] = useState(true)

  useEffect(() => {
    checkAdmin()
    loadDashboardData()

    // Set sidebar state based on screen size
    const handleResize = () => {
      setSidebarOpen(window.innerWidth >= 1024)
    }

    handleResize() // Initial check
    window.addEventListener('resize', handleResize)

    return () => window.removeEventListener('resize', handleResize)
  }, [userId, user, router])

  const checkAdmin = async () => {
    try {
      if (!userId) {
        router.push('/sign-in?redirect_url=/voice-studio/admin')
        return
      }

      const email = user?.emailAddresses?.[0]?.emailAddress

      const response = await fetch('/api/admin/check-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, email }),
      })

      const adminData = await response.json()
      setIsAdmin(adminData?.isAdmin || false)
    } catch (error) {
      console.error('Failed to check admin status:', error)
      setIsAdmin(false)
    } finally {
      setLoading(false)
    }
  }

  const loadDashboardData = async () => {
    try {
      setStatsLoading(true)

      // Load statistics
      const statsRes = await fetch('/api/admin/dashboard-stats')
      const statsData = await statsRes.json()
      setStats(statsData)

      // Load recent activity
      const activityRes = await fetch('/api/admin/recent-activity')
      const activityData = await activityRes.json()
      setRecentActivity(activityData)
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setStatsLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0f1a] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0a0f1a] text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
          <p className="text-slate-400 mb-6">
            You don't have administrator privileges. Please contact the production team for access.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              href="/voice-studio"
              className="inline-block px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-medium transition-colors"
            >
              Return to Voice Studio
            </Link>
            <SignOutButton>
              <button className="inline-block px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium transition-colors">
                Sign Out
              </button>
            </SignOutButton>
          </div>
        </div>
      </div>
    )
  }

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/voice-studio/admin', active: true },
    { icon: TrendingUp, label: 'Analytics', href: '/voice-studio/admin/analytics' },
    { icon: Shield, label: 'Admin Management', href: '/voice-studio/admin/admins' },
    { icon: PlayCircle, label: 'Productions', href: '/voice-studio/admin/productions' },
    { icon: Users, label: 'Characters', href: '/voice-studio/admin/characters' },
    { icon: Bell, label: 'Character Requests', href: '/voice-studio/admin/character-requests' },
    { icon: Mic, label: 'Dialogue', href: '/voice-studio/admin/dialogue' },
    { icon: Users, label: 'Volunteers', href: '/voice-studio/admin/volunteers' },
    { icon: Mic, label: 'Review Submissions', href: '/voice-studio/admin/submissions' },
    { icon: FileAudio, label: 'Review Recordings', href: '/voice-studio/admin/submissions' },
    { icon: Music, label: 'Mixing Studio', href: '/voice-studio/admin/mixing' },
    { icon: Settings, label: 'Mixing Presets', href: '/voice-studio/admin/presets' },
    { icon: Music, label: 'Audio Profiles', href: '/voice-studio/admin/audio-profiles' },
    { icon: Download, label: 'Audio Export', href: '/voice-studio/admin/export' },
    { icon: Sparkles, label: 'AI Script Analysis', href: '/voice-studio/admin/script-analysis' },
    { icon: Bot, label: 'AI Providers', href: '/voice-studio/admin/ai-providers' },
    { icon: Sparkles, label: 'Auphonic AI Keys', href: '/voice-studio/admin/auphonic' },
    { icon: Music, label: 'Loop Library', href: '/voice-studio/admin/loops' },
    { icon: Settings, label: 'Media Sliders', href: '/voice-studio/admin/media-sliders' },
    { icon: Video, label: 'Live Rehearsals', href: '/voice-studio/admin/rehearsals' },
    { icon: HardDrive, label: 'Storage Management', href: '/voice-studio/admin/storage' },
    { icon: Film, label: 'Featured Productions', href: '/voice-studio/admin/featured-productions' },
  ]

  const productionModules = [
    {
      category: 'Content Management',
      modules: [
        { icon: PlayCircle, title: 'Productions', description: 'Manage productions, episodes, scenes', href: '/voice-studio/admin/productions', color: 'emerald' },
        { icon: Users, title: 'Characters', description: 'Create character profiles', href: '/voice-studio/admin/characters', color: 'blue' },
        { icon: Bell, title: 'Character Requests', description: 'Review volunteer character applications', href: '/voice-studio/admin/character-requests', color: 'amber' },
        { icon: Mic, title: 'Dialogue', description: 'Add dialogue lines and instructions', href: '/voice-studio/admin/dialogue', color: 'purple' },
        { icon: Users, title: 'Volunteers', description: 'Register and assign volunteers', href: '/voice-studio/admin/volunteers', color: 'yellow' },
      ],
    },
    {
      category: 'Audio Production',
      modules: [
        { icon: FileAudio, title: 'Mixing Studio', description: 'Professional audio mixing', href: '/voice-studio/admin/mixing', color: 'pink' },
        { icon: Settings, title: 'Mixing Presets', description: 'Audio processing presets', href: '/voice-studio/admin/presets', color: 'cyan' },
        { icon: Music, title: 'Audio Profiles', description: 'Character audio profiles', href: '/voice-studio/admin/audio-profiles', color: 'orange' },
        { icon: Download, title: 'Audio Export', description: 'Export processed audio', href: '/voice-studio/admin/export', color: 'purple' },
        { icon: Sparkles, title: 'Auphonic AI Keys', description: 'Cloud AI denoise & dereverb keys', href: '/voice-studio/admin/auphonic', color: 'emerald' },
        { icon: Music, title: 'Loop Library', description: 'Audio loops for mixing', href: '/voice-studio/admin/loops', color: 'rose' },
      ],
    },
    {
      category: 'AI & Automation',
      modules: [
        { icon: Sparkles, title: 'AI Script Analysis', description: 'Auto-generate content from scripts', href: '/voice-studio/admin/script-analysis', color: 'indigo' },
        { icon: Bot, title: 'AI Providers', description: 'Manage AI configurations', href: '/voice-studio/admin/ai-providers', color: 'violet' },
      ],
    },
    {
      category: 'System & Media',
      modules: [
        { icon: Settings, title: 'Media Sliders', description: 'Homepage media configuration', href: '/voice-studio/admin/media-sliders', color: 'purple' },
        { icon: Video, title: 'Live Rehearsals', description: 'Schedule rehearsal events', href: '/voice-studio/admin/rehearsals', color: 'emerald' },
        { icon: HardDrive, title: 'Storage Management', description: 'Monitor and clean storage', href: '/voice-studio/admin/storage', color: 'blue' },
        { icon: Film, title: 'Featured Productions', description: 'Homepage featured content', href: '/voice-studio/admin/featured-productions', color: 'amber' },
      ],
    },
  ]

  const quickActions = [
    { icon: TrendingUp, title: 'Analytics Dashboard', description: 'View recording statistics and progress', href: '/voice-studio/admin/analytics' },
    { icon: Mic, title: 'Review Submissions', description: 'Review pending recording submissions', href: '/voice-studio/admin/submissions' },
    { icon: Users, title: 'Manage Assignments', description: 'Assign characters to volunteers', href: '/voice-studio/admin/assignments' },
    { icon: FileAudio, title: 'Review Recordings', description: 'Review and approve recordings', href: '/voice-studio/admin/reviews' },
    { icon: Video, title: 'Schedule Rehearsals', description: 'Create live rehearsal events', href: '/voice-studio/admin/rehearsals' },
  ]

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date()
    const then = new Date(timestamp)
    const diffMs = now.getTime() - then.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'volunteer_registered':
        return <UserPlus className="w-4 h-4 text-emerald-400" />
      case 'submission':
        return <CheckCircle className="w-4 h-4 text-blue-400" />
      case 'production_update':
        return <TrendingUp className="w-4 h-4 text-amber-400" />
      default:
        return <Clock className="w-4 h-4 text-slate-400" />
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0f1a] text-white flex">
      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          w-64 bg-[#0d121d] border-r border-white/5
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-white/5">
            <Link href="/voice-studio/admin" className="flex items-center gap-3">
              <img
                src="/images/logo.png"
                alt="Femi Adeleke Production"
                className="w-10 h-10 object-contain"
              />
              <div>
                <h1 className="font-semibold text-lg leading-tight">Femi Adeleke</h1>
                <p className="text-xs text-amber-500 font-medium">Production</p>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
                  ${item.active
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
                {item.active && <ChevronRight className="w-4 h-4 ml-auto" />}
              </Link>
            ))}
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full flex items-center justify-center">
                <span className="text-sm font-semibold">
                  {user?.firstName?.[0] || user?.emailAddresses?.[0]?.emailAddress[0]}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {user?.firstName || user?.emailAddresses?.[0]?.emailAddress}
                </p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
            </div>
            <div className="space-y-2">
              <Link
                href="/voice-studio"
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white rounded-lg text-sm font-medium transition-colors"
              >
                <Home className="w-4 h-4" />
                Back to Voice Studio
              </Link>
              <SignOutButton>
                <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg text-sm font-medium transition-colors">
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </SignOutButton>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 min-h-screen overflow-x-hidden">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between p-4 border-b border-white/5 bg-[#0d121d]">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <div className="flex items-center gap-2">
            <img
              src="/images/logo.png"
              alt="Femi Adeleke Production"
              className="w-8 h-8 object-contain"
            />
            <span className="font-semibold text-sm">Femi Adeleke Production</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/voice-studio"
              className="p-2 hover:bg-white/5 rounded-lg transition-colors"
            >
              <Home className="w-5 h-5 text-slate-400" />
            </Link>
            <SignOutButton>
              <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                <LogOut className="w-5 h-5 text-slate-400" />
              </button>
            </SignOutButton>
          </div>
        </div>

        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-8 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl lg:text-4xl font-serif font-bold mb-2">
                Welcome, {user?.firstName || 'Administrator'}
              </h1>
              <p className="text-slate-400 text-lg">
                Your production command center. Manage content, oversee recordings, and coordinate with your creative team.
              </p>
            </div>
            <Link
              href="/voice-studio"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-500/30 text-slate-300 hover:text-amber-400 rounded-lg text-sm font-medium transition-all duration-200 w-fit"
            >
              <Home className="w-4 h-4" />
              Back to Voice Studio
            </Link>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statsLoading ? (
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-6 animate-pulse">
                  <div className="w-12 h-12 bg-white/10 rounded-lg mb-4"></div>
                  <div className="h-8 bg-white/10 rounded mb-2"></div>
                  <div className="h-4 bg-white/10 rounded w-2/3"></div>
                </div>
              ))
            ) : (
              <>
                <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border border-emerald-500/20 rounded-xl p-6">
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center mb-4">
                    <PlayCircle className="w-6 h-6 text-emerald-400" />
                  </div>
                  <p className="text-3xl font-bold text-emerald-400 mb-1">{stats.productions}</p>
                  <p className="text-sm text-slate-400">Productions</p>
                </div>

                <div className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/20 rounded-xl p-6">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
                    <Users className="w-6 h-6 text-blue-400" />
                  </div>
                  <p className="text-3xl font-bold text-blue-400 mb-1">{stats.volunteers}</p>
                  <p className="text-sm text-slate-400">Volunteers</p>
                </div>

                <div className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border border-purple-500/20 rounded-xl p-6">
                  <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
                    <Mic className="w-6 h-6 text-purple-400" />
                  </div>
                  <p className="text-3xl font-bold text-purple-400 mb-1">{stats.recordings}</p>
                  <p className="text-sm text-slate-400">Recordings (This Month)</p>
                </div>

                <div className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 border border-amber-500/20 rounded-xl p-6">
                  <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center mb-4">
                    <AlertCircle className="w-6 h-6 text-amber-400" />
                  </div>
                  <p className="text-3xl font-bold text-amber-400 mb-1">{stats.submissions}</p>
                  <p className="text-sm text-slate-400">Pending Submissions</p>
                </div>
              </>
            )}
          </div>

          {/* Production Management */}
          <div className="mb-8">
            <h2 className="text-2xl font-serif font-bold mb-6">Production Management</h2>
            <div className="space-y-8">
              {productionModules.map((category) => (
                <div key={category.category}>
                  <h3 className="text-sm font-semibold text-amber-500 uppercase tracking-wider mb-4">
                    {category.category}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {category.modules.map((module) => (
                      <Link
                        key={module.href}
                        href={module.href}
                        className="group bg-white/5 border border-white/10 hover:border-amber-500/30 hover:bg-white/10 rounded-xl p-5 transition-all duration-200"
                      >
                        <div className={`w-12 h-12 bg-${module.color}-500/20 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                          <module.icon className={`w-6 h-6 text-${module.color}-400`} />
                        </div>
                        <h4 className="font-semibold mb-1 group-hover:text-amber-400 transition-colors">
                          {module.title}
                        </h4>
                        <p className="text-sm text-slate-400">{module.description}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Recent Activity */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-serif font-bold">Recent Activity</h2>
                <Clock className="w-5 h-5 text-slate-400" />
              </div>
              <div className="space-y-4">
                {recentActivity.length === 0 ? (
                  <p className="text-slate-400 text-sm">No recent activity</p>
                ) : (
                  recentActivity.map((activity, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-3 bg-white/5 rounded-lg"
                    >
                      <div className="mt-0.5">{getActivityIcon(activity.type)}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-200 mb-1">{activity.title}</p>
                        <p className="text-xs text-slate-500">
                          {formatTimeAgo(activity.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-serif font-bold">Quick Actions</h2>
                <Sparkles className="w-5 h-5 text-slate-400" />
              </div>
              <div className="space-y-3">
                {quickActions.map((action) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="flex items-center gap-4 p-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-500/30 rounded-lg transition-all duration-200 group"
                  >
                    <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <action.icon className="w-5 h-5 text-amber-400" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium group-hover:text-amber-400 transition-colors">
                        {action.title}
                      </p>
                      <p className="text-sm text-slate-400">{action.description}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="border-t border-white/5 pt-8 pb-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-center md:text-left">
                <p className="font-semibold text-amber-500">Femi Adeleke Production</p>
                <p className="text-sm text-slate-400">Voice Studio — Professional. Creative. Collaborative.</p>
              </div>
              <p className="text-xs text-slate-500">
                © {new Date().getFullYear()} Femi Adeleke Production. All rights reserved.
              </p>
            </div>
          </footer>
        </div>
      </main>
    </div>
  )
}
