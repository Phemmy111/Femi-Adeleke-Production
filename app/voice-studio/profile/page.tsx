'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { User, Mail, Phone, ArrowLeft, LogOut, Edit, Home, AudioLines, FileText } from 'lucide-react'
import Link from 'next/link'
import { SignOutButton } from '@clerk/nextjs'

export const dynamic = 'force-dynamic'

export default function ProfilePage() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) {
      router.push('/sign-in?redirect_url=/voice-studio/profile')
      return
    }
    loadProfile()
  }, [userId, router])

  const loadProfile = async () => {
    try {
      const res = await fetch(`/api/voice-studio/profile?userId=${userId}`)
      const data = await res.json()
      if (res.ok && data.profile) {
        setProfile(data.profile)
      }
    } catch (error) {
      console.error('Failed to load profile:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] text-white overflow-x-hidden flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white overflow-x-hidden pb-24">
      {/* Header */}
      <div className="bg-gradient-to-b from-[#12122a] to-[#0a0a1a] px-4 py-6">
        <div className="w-full lg:max-w-4xl lg:mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <Link
              href="/voice-studio/dashboard"
              className="w-10 h-10 bg-[#2a2a4a] rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-cormorant font-semibold">My Profile</h1>
          </div>
        </div>
      </div>

      {/* Profile Content */}
      <div className="px-4 py-6">
        <div className="w-full lg:max-w-4xl lg:mx-auto space-y-4">
          {/* Profile Card */}
          <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-500/20 to-purple-500/20 rounded-full flex items-center justify-center">
                <User className="w-10 h-10 text-amber-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold mb-1">{profile?.full_name || user?.fullName}</h2>
                <span className={`px-3 py-1 rounded-full text-xs ${
                  profile?.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' :
                  profile?.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {profile?.status || 'Unknown'}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#2a2a4a] rounded-lg flex items-center justify-center text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Email</p>
                  <p className="text-sm">{profile?.email || user?.emailAddresses?.[0]?.emailAddress}</p>
                </div>
              </div>

              {profile?.whatsapp_number && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#2a2a4a] rounded-lg flex items-center justify-center text-slate-400">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">WhatsApp</p>
                    <p className="text-sm">{profile.whatsapp_number}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#2a2a4a] rounded-lg flex items-center justify-center text-slate-400">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Registered</p>
                  <p className="text-sm">{new Date(profile?.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <Link
              href="/voice-studio/register"
              className="flex items-center gap-3 bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4 hover:border-amber-400/50 transition-colors"
            >
              <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400">
                <Edit className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Edit Profile</p>
                <p className="text-xs text-slate-400">Update your information</p>
              </div>
            </Link>

            <SignOutButton>
              <button className="flex items-center gap-3 bg-[#12122a] border border-[#2a2a4a] rounded-xl p-4 hover:border-red-400/50 transition-colors w-full">
                <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center text-red-400">
                  <LogOut className="w-5 h-5" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium">Sign Out</p>
                  <p className="text-xs text-slate-400">Log out of your account</p>
                </div>
              </button>
            </SignOutButton>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#12122a] border-t border-[#2a2a4a] z-50">
        <div className="w-full lg:max-w-4xl lg:mx-auto px-2 overflow-x-auto">
          <div className="flex items-center justify-around py-2 min-w-max">
            <Link
              href="/voice-studio/dashboard"
              className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
            >
              <Home className="w-5 h-5" />
              <span className="text-[10px]">Home</span>
            </Link>

            <button className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400">
              <User className="w-5 h-5" />
              <span className="text-[10px]">Characters</span>
            </button>

            <Link
              href="/voice-studio/record"
              className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
            >
              <AudioLines className="w-5 h-5" />
              <span className="text-[10px]">Record</span>
            </Link>

            <Link
              href="/voice-studio/submissions"
              className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-slate-400"
            >
              <FileText className="w-5 h-5" />
              <span className="text-[10px]">Submit</span>
            </Link>

            <button className="flex flex-col items-center gap-0.5 px-1 py-1 rounded transition-colors text-amber-400">
              <User className="w-5 h-5" />
              <span className="text-[10px]">Profile</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
