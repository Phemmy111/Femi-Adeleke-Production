'use client'

import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Mic, ArrowRight, User } from 'lucide-react'
import Link from 'next/link'
import { useEffect } from 'react'

export const dynamic = 'force-dynamic'

export default function VolunteerSignInPage() {
  const { userId, isLoaded } = useAuth()
  const { user } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (isLoaded && userId) {
      router.push('/voice-studio/dashboard')
    }
  }, [isLoaded, userId, router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-4">
            <Mic className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Voice Studio</h1>
          <p className="text-slate-400">Femi Adeleke Production</p>
          <p className="text-sm text-emerald-400 mt-1">Every Voice Tells a Story</p>
        </div>

        <div className="space-y-4">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 text-center">
            <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-4">
              <User className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Volunteer Sign In</h2>
            <p className="text-sm text-slate-400 mb-4">
              Sign in to access your dashboard, view assigned characters, and record dialogue.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              href="/sign-in?redirect_url=/voice-studio/dashboard"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-emerald-500/25"
            >
              Sign In
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              href="/sign-up?redirect_url=/voice-studio/dashboard"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-slate-700 hover:bg-slate-600 rounded-xl font-semibold transition-all duration-200"
            >
              Create Account
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="text-center text-sm text-slate-400 mt-6">
            <Link
              href="/voice-studio/register"
              className="text-emerald-400 hover:text-emerald-300 font-medium"
            >
              New volunteer? Register here
            </Link>
          </div>

          <div className="text-center text-xs text-slate-500 mt-4 space-y-2">
            <p>Approved volunteers can access their dashboard after signing in.</p>
            <Link
              href="/voice-studio"
              className="text-slate-400 hover:text-white"
            >
              ← Back to Voice Studio
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
