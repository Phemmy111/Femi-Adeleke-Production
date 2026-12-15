'use client'

import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Mic, ArrowRight, User, Users, PlayCircle, Settings, Headphones, Mic2, Shield, FileAudio } from 'lucide-react'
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
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a1a]/95 backdrop-blur-md border-b border-[#2a2a4a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link href="/" className="flex items-center gap-3">
              <img
                src="/images/logo.png"
                alt="Femi Adeleke Production"
                className="h-10 w-auto"
              />
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <Link href="/" className="text-white hover:text-amber-400 transition-colors">
                Home
              </Link>
              <Link href="/productions" className="text-slate-300 hover:text-amber-400 transition-colors">
                Our Productions
              </Link>
              <Link href="/voice-studio" className="text-amber-400 border-b-2 border-amber-400 pb-1">
                Voice Studio
              </Link>
              <Link href="/about" className="text-slate-300 hover:text-amber-400 transition-colors">
                About Us
              </Link>
            </div>

            <div className="flex items-center gap-4">
              {userId ? (
                <Link
                  href="/voice-studio/dashboard"
                  className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-6 py-2 rounded-lg transition-colors"
                >
                  Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <Link
                  href="/sign-in?redirect_url=/voice-studio"
                  className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-6 py-2 rounded-lg transition-colors"
                >
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-sm text-amber-400 uppercase tracking-widest mb-4">
                Femi Adeleke Production
              </p>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-cormorant font-semibold text-white mb-6 leading-tight">
                Voice Studio
              </h1>
              <div className="flex items-center gap-3 mb-6">
                {Array(3).fill(0).map((_, i) => (
                  <div key={i} className="w-12 h-px bg-amber-400" />
                ))}
              </div>
              <p className="text-2xl text-amber-400 mb-6 italic">
                Every Voice Tells a Story.
              </p>
              <p className="text-slate-300 mb-8 leading-relaxed text-lg">
                Bring unforgettable characters to life. Join our creative voice community and help transform powerful stories into cinematic experiences.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={handleRegister}
                  className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-8 py-3 rounded-lg transition-colors"
                >
                  Join as a Volunteer
                  <ArrowRight className="w-5 h-5" />
                </button>
                <Link
                  href="/voice-studio/admin"
                  className="flex items-center gap-2 border-2 border-amber-400 text-amber-400 px-8 py-3 rounded-lg transition-colors hover:bg-amber-400/10"
                >
                  Admin Sign In
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-[#1a1a2e] to-[#2a2a4a] border border-[#2a2a4a] flex items-center justify-center">
                <div className="text-center">
                  <div className="w-32 h-32 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 mx-auto mb-6">
                    <Mic className="w-16 h-16" />
                  </div>
                  <p className="text-slate-400">Professional Voice Recording</p>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl" />
              <div className="absolute -top-4 -left-4 w-16 h-16 bg-amber-500/10 rounded-full blur-xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Entry Cards */}
      <section className="py-20 px-4 bg-[#0d0d1f]">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-10 hover:border-amber-400/50 transition-all duration-300 group">
              <div className="w-16 h-16 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-400 mb-6 group-hover:scale-110 transition-transform">
                <Mic className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-cormorant font-semibold text-white mb-4">
                For Voice Actors
              </h2>
              <p className="text-slate-400 mb-8 leading-relaxed">
                Register as a volunteer, get assigned to characters, and record dialogue from anywhere. Bring your voice to our cinematic productions.
              </p>
              <button
                onClick={handleRegister}
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-8 py-3 rounded-lg transition-colors"
              >
                Join as a Volunteer
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-10 hover:border-amber-400/50 transition-all duration-300 group">
              <div className="w-16 h-16 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-400 mb-6 group-hover:scale-110 transition-transform">
                <Settings className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-cormorant font-semibold text-white mb-4">
                Production Management
              </h2>
              <p className="text-slate-400 mb-8 leading-relaxed">
                Manage productions, characters, dialogue, approve volunteers, and oversee the entire voice acting workflow from a single dashboard.
              </p>
              <Link
                href="/voice-studio/admin"
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-8 py-3 rounded-lg transition-colors"
              >
                Admin Sign In
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm text-amber-400 uppercase tracking-widest mb-4">
              Process
            </p>
            <h2 className="text-4xl md:text-5xl font-cormorant font-semibold text-white mb-6">
              How It Works
            </h2>
            <div className="flex items-center justify-center gap-3">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="w-16 h-px bg-amber-400" />
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 mx-auto mb-6 border-2 border-amber-400/30">
                <span className="text-3xl font-cormorant font-bold">1</span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Register</h3>
              <p className="text-slate-400">
                Create your volunteer profile with your contact information and voice samples
              </p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 mx-auto mb-6 border-2 border-amber-400/30">
                <span className="text-3xl font-cormorant font-bold">2</span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Get Approved</h3>
              <p className="text-slate-400">
                Admin reviews your application and approves your registration
              </p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 mx-auto mb-6 border-2 border-amber-400/30">
                <span className="text-3xl font-cormorant font-bold">3</span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Start Recording</h3>
              <p className="text-slate-400">
                Get assigned characters and record dialogue in the studio
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Capabilities */}
      <section className="py-20 px-4 bg-[#0d0d1f]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm text-amber-400 uppercase tracking-widest mb-4">
              Features
            </p>
            <h2 className="text-4xl md:text-5xl font-cormorant font-semibold text-white mb-6">
              Studio Capabilities
            </h2>
            <div className="flex items-center justify-center gap-3">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="w-16 h-px bg-amber-400" />
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 hover:border-amber-400/50 transition-all duration-300">
              <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4">
                <Headphones className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Remote Recording</h3>
              <p className="text-slate-400 text-sm">
                Record dialogue from anywhere using your smartphone
              </p>
            </div>

            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 hover:border-amber-400/50 transition-all duration-300">
              <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4">
                <Mic2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Character Assignment</h3>
              <p className="text-slate-400 text-sm">
                Get assigned to specific characters for productions
              </p>
            </div>

            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 hover:border-amber-400/50 transition-all duration-300">
              <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Admin Approval</h3>
              <p className="text-slate-400 text-sm">
                Secure approval process for all volunteers
              </p>
            </div>

            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 hover:border-amber-400/50 transition-all duration-300">
              <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4">
                <FileAudio className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Professional Mixing</h3>
              <p className="text-slate-400 text-sm">
                Professional audio mixing and processing
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#050510] border-t border-[#2a2a4a] py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <Link href="/" className="flex items-center justify-center gap-3 mb-4">
              <img
                src="/images/logo.png"
                alt="Femi Adeleke Production"
                className="h-8 w-auto"
              />
            </Link>
            <p className="text-slate-500 text-sm">
              Every Voice Tells a Story.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
