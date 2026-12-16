'use client'

import { useEffect, useState } from 'react'
import { useAuth, SignOutButton } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { PlayCircle, Users, Mic, FileAudio, Settings, LayoutDashboard, Shield, LogOut, Music, Download, Sparkles, Bot, Film, Video, HardDrive } from 'lucide-react'
import Link from 'next/link'
import { useUser } from '@clerk/nextjs'

export const dynamic = 'force-dynamic'
// Redeploy to pick up environment variables

export default function AdminDashboard() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAdmin()
  }, [userId, user, router])

  const checkAdmin = async () => {
    try {
      if (!userId) {
        router.push('/sign-in?redirect_url=/voice-studio/admin')
        return
      }

      const email = user?.emailAddresses?.[0]?.emailAddress
      console.log('Checking admin for email:', email, 'userId:', userId)

      // Temporary client-side fallback
      if (email === 'femiadeleke2020@gmail.com') {
        console.log('Client-side admin fallback triggered')
        setIsAdmin(true)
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

      console.log('Admin check result:', adminData)
      setIsAdmin(adminData?.isAdmin || false)
    } catch (error) {
      console.error('Failed to check admin status:', error)
      setIsAdmin(false)
    } finally {
      setLoading(false)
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
        <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
          <p className="text-slate-400 mb-6">
            You don't have administrator privileges. Please contact the production team for access.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              href="/voice-studio"
              className="inline-block px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium transition-colors"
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Voice Studio Admin</h1>
            <p className="text-slate-400">Femi Adeleke Production</p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/voice-studio"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Back to Voice Studio
            </Link>
            <SignOutButton>
              <button className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm font-medium transition-colors">
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </SignOutButton>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Admin Management temporarily disabled due to Supabase permissions
          <Link
            href="/voice-studio/admin/admins"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center text-red-400 mb-4">
              <Shield className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Admin Management</h2>
            <p className="text-sm text-slate-400">
              Add and remove admin users
            </p>
          </Link>
          */}

          <Link
            href="/voice-studio/admin/productions"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400 mb-4">
              <PlayCircle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Productions</h2>
            <p className="text-sm text-slate-400">
              Manage productions, episodes, scenes, and video clips
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/characters"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400 mb-4">
              <Users className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Characters</h2>
            <p className="text-sm text-slate-400">
              Create character profiles and manage voice descriptions
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/dialogue"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400 mb-4">
              <Mic className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Dialogue</h2>
            <p className="text-sm text-slate-400">
              Add dialogue lines with timestamps and acting instructions
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/volunteers"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center text-yellow-400 mb-4">
              <Users className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Volunteers</h2>
            <p className="text-sm text-slate-400">
              Register volunteers and assign them to characters
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/mixing"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-pink-500/20 rounded-lg flex items-center justify-center text-pink-400 mb-4">
              <FileAudio className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Mixing Studio</h2>
            <p className="text-sm text-slate-400">
              Professional audio mixing with presets and DSP controls
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/presets"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center text-cyan-400 mb-4">
              <Settings className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Mixing Presets</h2>
            <p className="text-sm text-slate-400">
              Create and manage audio processing presets
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/audio-profiles"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center text-orange-400 mb-4">
              <Music className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Audio Profiles</h2>
            <p className="text-sm text-slate-400">
              Assign default mixing profiles to characters
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/export"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400 mb-4">
              <Download className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Audio Export</h2>
            <p className="text-sm text-slate-400">
              Export and download processed audio
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/script-analysis"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-400 mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">AI Script Analysis</h2>
            <p className="text-sm text-slate-400">
              Upload scripts and auto-generate characters, episodes, and dialogue
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/ai-providers"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-violet-500/20 rounded-lg flex items-center justify-center text-violet-400 mb-4">
              <Bot className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">AI Providers</h2>
            <p className="text-sm text-slate-400">
              Manage AI model configurations and API keys with fallback support
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/loops"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-rose-500/20 rounded-lg flex items-center justify-center text-rose-400 mb-4">
              <Music className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Loop Library</h2>
            <p className="text-sm text-slate-400">
              Manage audio loops for mixing - drums, bass, ambient, and more
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/media-sliders"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400 mb-4">
              <Settings className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Media Sliders</h2>
            <p className="text-sm text-slate-400">
              Configure animated sliders for homepage and pages
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/rehearsals"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400 mb-4">
              <Video className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Live Rehearsals</h2>
            <p className="text-sm text-slate-400">
              Schedule and manage live rehearsal events with Jitsi
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/storage"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400 mb-4">
              <HardDrive className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Storage Management</h2>
            <p className="text-sm text-slate-400">
              Monitor storage usage and clean up old recordings
            </p>
          </Link>

          <Link
            href="/voice-studio/admin/featured-productions"
            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4">
              <Film className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Featured Productions</h2>
            <p className="text-sm text-slate-400">
              Manage featured productions for homepage with YouTube integration
            </p>
          </Link>
        </div>

        <div className="mt-8 bg-white/5 border border-white/10 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/voice-studio/admin/submissions"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              View Pending Submissions
            </Link>
            <Link
              href="/voice-studio/admin/assignments"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Manage Character Assignments
            </Link>
            <Link
              href="/voice-studio/admin/reviews"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Review Recordings
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
