'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth, SignOutButton } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import {
  LayoutDashboard, TrendingUp, Shield, PlayCircle, Users, Bell, Mic,
  FileAudio, Settings, Music, Download, Sparkles, Bot, Video,
  HardDrive, Film, Menu, X, Home, LogOut, ChevronRight, GripVertical, Calendar
} from 'lucide-react'
import Link from 'next/link'
import { useUser } from '@clerk/nextjs'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [sidebarWidth, setSidebarWidth] = useState(288) // Default 72 * 4 = 288px
  const [isResizing, setIsResizing] = useState(false)
  const sidebarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load saved width from localStorage
    const savedWidth = localStorage.getItem('adminSidebarWidth')
    if (savedWidth) {
      setSidebarWidth(parseInt(savedWidth))
    }

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024)
      setSidebarOpen(window.innerWidth >= 1024)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsResizing(true)
    e.preventDefault()
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing) return
    const newWidth = e.clientX
    const minWidth = 200
    const maxWidth = 500
    if (newWidth >= minWidth && newWidth <= maxWidth) {
      setSidebarWidth(newWidth)
    }
  }

  const handleMouseUp = () => {
    if (isResizing) {
      setIsResizing(false)
      localStorage.setItem('adminSidebarWidth', sidebarWidth.toString())
    }
  }

  // Ensure sidebarWidth is within bounds
  const clampedWidth = Math.max(200, Math.min(500, sidebarWidth))

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    } else {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizing, sidebarWidth])

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/voice-studio/admin' },
    { icon: TrendingUp, label: 'Analytics', href: '/voice-studio/admin/analytics' },
    { icon: Shield, label: 'Admin Management', href: '/voice-studio/admin/admins' },
    { icon: PlayCircle, label: 'Productions', href: '/voice-studio/admin/productions' },
    { icon: Users, label: 'Characters', href: '/voice-studio/admin/characters' },
    { icon: Bell, label: 'Character Requests', href: '/voice-studio/admin/character-requests' },
    { icon: Mic, label: 'Dialogue', href: '/voice-studio/admin/dialogue' },
    { icon: Users, label: 'Volunteers', href: '/voice-studio/admin/volunteers' },
    { icon: TrendingUp, label: 'Volunteer Performance', href: '/voice-studio/admin/volunteer-performance' },
    { icon: FileAudio, label: 'Mixing Studio', href: '/voice-studio/admin/mixing' },
    { icon: Settings, label: 'Mixing Presets', href: '/voice-studio/admin/presets' },
    { icon: Music, label: 'Audio Profiles', href: '/voice-studio/admin/audio-profiles' },
    { icon: Download, label: 'Audio Export', href: '/voice-studio/admin/export' },
    { icon: Sparkles, label: 'AI Script Analysis', href: '/voice-studio/admin/script-analysis' },
    { icon: Bot, label: 'AI Providers', href: '/voice-studio/admin/ai-providers' },
    { icon: Music, label: 'Loop Library', href: '/voice-studio/admin/loops' },
    { icon: Settings, label: 'Media Sliders', href: '/voice-studio/admin/media-sliders' },
    { icon: Video, label: 'Live Rehearsals', href: '/voice-studio/admin/rehearsals' },
    { icon: HardDrive, label: 'Storage Management', href: '/voice-studio/admin/storage' },
    { icon: Film, label: 'Featured Productions', href: '/voice-studio/admin/featured-productions' },
    { icon: Calendar, label: 'Project Timeline', href: '/voice-studio/admin/timeline' },
  ]

  const isActive = (href: string) => {
    const pathname = typeof window !== 'undefined' ? window.location.pathname : ''
    return pathname === href || pathname.startsWith(href + '/')
  }

  return (
    <div className="min-h-screen bg-[#0a0f1a] text-white flex">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-[#0d121d] border-b border-white/5 p-4 flex items-center justify-between">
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
        <Link
          href="/voice-studio"
          className="p-2 hover:bg-white/5 rounded-lg transition-colors"
        >
          <Home className="w-5 h-5 text-slate-400" />
        </Link>
      </div>

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        style={{ width: isMobile ? (sidebarOpen ? `${clampedWidth}px` : '0px') : `${clampedWidth}px` }}
        className={`
          fixed inset-y-0 left-0 z-40
          bg-[#0d121d] border-r border-white/5
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
          ${isResizing ? 'select-none' : ''}
        `}
      >
        <div className="flex flex-col h-full pt-16 lg:pt-0">
          {/* Logo */}
          <div className="p-6 border-b border-white/5 hidden lg:block">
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
                onClick={() => isMobile && setSidebarOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
                  ${isActive(item.href)
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
                {isActive(item.href) && <ChevronRight className="w-4 h-4 ml-auto" />}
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
                onClick={() => isMobile && setSidebarOpen(false)}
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

        {/* Resize Handle */}
        {!isMobile && (
          <div
            onMouseDown={handleMouseDown}
            className="absolute right-0 top-0 bottom-0 w-1 hover:w-2 bg-slate-600 hover:bg-amber-500 cursor-col-resize transition-colors"
          >
            <GripVertical className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>
        )}
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black/50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Desktop spacer for fixed sidebar */}
      <div
        className="hidden lg:block flex-shrink-0"
        style={{ width: `${clampedWidth}px` }}
      />

      {/* Main Content */}
      <main className="flex-1 min-h-screen overflow-x-hidden pt-16 lg:pt-0">
        {children}
      </main>
    </div>
  )
}
