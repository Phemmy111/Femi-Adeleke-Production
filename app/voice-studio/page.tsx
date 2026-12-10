'use client'

import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Mic, ArrowRight, User, Users, PlayCircle } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function VoiceStudioLanding() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()

  const handleRegister = () => {
    if (userId) {
      router.push('/voice-studio/register')
    } else {
      router.push('/sign-up?redirect_url=/voice-studio/register')
    }
  }

  const handleSignIn = () => {
    if (userId) {
      router.push('/voice-studio/dashboard')
    } else {
      router.push('/voice-studio/sign-in')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-6">
            <Mic className="w-10 h-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Voice Studio</h1>
          <p className="text-xl text-slate-400 mb-2">Femi Adeleke Production</p>
          <p className="text-emerald-400">Every Voice Tells a Story</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-colors">
            <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400 mb-4">
              <User className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold mb-3">I'm a Volunteer</h2>
            <p className="text-slate-400 mb-6">
              Register to volunteer for voice acting projects. After approval, you'll be assigned characters and can record dialogue.
            </p>
            <div className="space-y-3">
              <button
                onClick={handleSignIn}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium transition-colors"
              >
                Sign In
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleRegister}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
              >
                Register
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-colors">
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400 mb-4">
              <Users className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold mb-3">I'm an Admin</h2>
            <p className="text-slate-400 mb-6">
              Manage productions, characters, dialogue, approve volunteers, and oversee the entire voice acting workflow.
            </p>
            <Link
              href="/voice-studio/admin"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors"
            >
              Go to Admin
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="mt-12 text-center">
          <h3 className="text-xl font-semibold mb-4">How It Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400 mx-auto mb-3">
                <span className="text-xl font-bold">1</span>
              </div>
              <h4 className="font-semibold mb-2">Register</h4>
              <p className="text-sm text-slate-400">
                Create your volunteer profile with your contact information
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center text-yellow-400 mx-auto mb-3">
                <span className="text-xl font-bold">2</span>
              </div>
              <h4 className="font-semibold mb-2">Get Approved</h4>
              <p className="text-sm text-slate-400">
                Admin reviews your application and approves your registration
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400 mx-auto mb-3">
                <span className="text-xl font-bold">3</span>
              </div>
              <h4 className="font-semibold mb-2">Start Recording</h4>
              <p className="text-sm text-slate-400">
                Get assigned characters and record dialogue in the studio
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
