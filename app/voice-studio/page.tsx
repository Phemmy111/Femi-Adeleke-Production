'use client'

import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Mic, ArrowRight, User, Users, PlayCircle, Settings, Headphones, Mic2, Shield, FileAudio, Home } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import MediaSlider from '@/components/MediaSlider'

export const dynamic = 'force-dynamic'

export default function VoiceStudioLanding() {
  const { userId } = useAuth()
  const { user } = useUser()
  const router = useRouter()

  const heroRef = useRef<HTMLDivElement>(null)
  const cardsRef = useRef<HTMLDivElement>(null)
  const howItWorksRef = useRef<HTMLDivElement>(null)
  const capabilitiesRef = useRef<HTMLDivElement>(null)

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

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-in-up')
          observer.unobserve(entry.target)
        }
      })
    }, observerOptions)

    const sections = [heroRef, cardsRef, howItWorksRef, capabilitiesRef]
    sections.forEach((ref) => {
      if (ref.current) {
        observer.observe(ref.current)
      }
    })

    return () => observer.disconnect()
  }, [])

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
              <Link
                href="/"
                className="flex items-center gap-2 text-slate-300 hover:text-white px-4 py-2 rounded-lg transition-colors border border-transparent hover:border-white/10"
              >
                <Home className="w-4 h-4" />
                Homepage
              </Link>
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
      <section ref={heroRef} className="pt-32 pb-20 px-4 opacity-0">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-sm text-amber-400 uppercase tracking-widest mb-4 animate-fade-in-up stagger-1">
                Femi Adeleke Production
              </p>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-cormorant font-semibold text-white mb-6 leading-tight animate-fade-in-up stagger-2">
                Voice Studio
              </h1>
              <div className="flex items-center gap-3 mb-6 animate-expand-line stagger-3">
                <div className="w-12 h-px bg-amber-400" />
                <div className="w-12 h-px bg-amber-400" />
                <div className="w-12 h-px bg-amber-400" />
              </div>
              <p className="text-2xl text-amber-400 mb-6 italic animate-fade-in-up stagger-4">
                Every Voice Tells a Story.
              </p>
              <p className="text-slate-300 mb-8 leading-relaxed text-lg animate-fade-in-up stagger-5">
                Bring unforgettable characters to life. Join our creative voice community and help transform powerful stories into cinematic experiences.
              </p>
              <div className="flex gap-4 animate-fade-in-up stagger-5">
                <button
                  onClick={handleRegister}
                  className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-8 py-3 rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-amber-500/20"
                >
                  Join as a Volunteer
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </button>
                <Link
                  href="/voice-studio/admin"
                  className="flex items-center gap-2 border-2 border-amber-400 text-amber-400 px-8 py-3 rounded-lg transition-all duration-300 hover:bg-amber-400/10 hover:scale-105"
                >
                  Admin Sign In
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
            <div className="relative animate-fade-in stagger-3">
              <div className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-[#1a1a2e] to-[#2a2a4a] border border-[#2a2a4a] flex items-center justify-center">
                <MediaSlider targetPage="voice-studio" className="h-full w-full" showCaptions={true} />
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl animate-pulse-subtle" />
              <div className="absolute -top-4 -left-4 w-16 h-16 bg-amber-500/10 rounded-full blur-xl animate-pulse-subtle" style={{ animationDelay: '1s' }} />
            </div>
          </div>
        </div>
      </section>

      {/* Entry Cards */}
      <section ref={cardsRef} className="py-20 px-4 bg-[#0d0d1f] opacity-0">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-10 hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-16 h-16 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-400 mb-6 group-hover:scale-110 group-hover:bg-amber-500/30 transition-all duration-300">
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
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-8 py-3 rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-amber-500/20"
              >
                Join as a Volunteer
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-10 hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-16 h-16 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-400 mb-6 group-hover:scale-110 group-hover:bg-amber-500/30 transition-all duration-300">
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
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-8 py-3 rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-amber-500/20"
              >
                Admin Sign In
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section ref={howItWorksRef} className="py-20 px-4 opacity-0">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm text-amber-400 uppercase tracking-widest mb-4 animate-fade-in">
              Process
            </p>
            <h2 className="text-4xl md:text-5xl font-cormorant font-semibold text-white mb-6 animate-fade-in-up">
              How It Works
            </h2>
            <div className="flex items-center justify-center gap-3 animate-expand-line">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="w-16 h-px bg-amber-400" />
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-10 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

            <div className="text-center animate-fade-in-up stagger-1 group">
              <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 mx-auto mb-6 border-2 border-amber-400/30 group-hover:scale-110 group-hover:border-amber-400 group-hover:bg-amber-500/30 transition-all duration-300">
                <span className="text-3xl font-cormorant font-bold">1</span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-amber-400 transition-colors">Register</h3>
              <p className="text-slate-400">
                Create your volunteer profile with your contact information and voice samples
              </p>
            </div>

            <div className="text-center animate-fade-in-up stagger-2 group">
              <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 mx-auto mb-6 border-2 border-amber-400/30 group-hover:scale-110 group-hover:border-amber-400 group-hover:bg-amber-500/30 transition-all duration-300">
                <span className="text-3xl font-cormorant font-bold">2</span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-amber-400 transition-colors">Get Approved</h3>
              <p className="text-slate-400">
                Admin reviews your application and approves your registration
              </p>
            </div>

            <div className="text-center animate-fade-in-up stagger-3 group">
              <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 mx-auto mb-6 border-2 border-amber-400/30 group-hover:scale-110 group-hover:border-amber-400 group-hover:bg-amber-500/30 transition-all duration-300">
                <span className="text-3xl font-cormorant font-bold">3</span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-amber-400 transition-colors">Start Recording</h3>
              <p className="text-slate-400">
                Get assigned characters and record dialogue in the studio
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Capabilities */}
      <section ref={capabilitiesRef} className="py-20 px-4 bg-[#0d0d1f] opacity-0">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm text-amber-400 uppercase tracking-widest mb-4 animate-fade-in">
              Features
            </p>
            <h2 className="text-4xl md:text-5xl font-cormorant font-semibold text-white mb-6 animate-fade-in-up">
              Studio Capabilities
            </h2>
            <div className="flex items-center justify-center gap-3 animate-expand-line">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="w-16 h-px bg-amber-400" />
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 transition-all duration-300 group animate-fade-in-up stagger-1">
              <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 group-hover:bg-amber-500/30 transition-all duration-300">
                <Headphones className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-amber-400 transition-colors">Remote Recording</h3>
              <p className="text-slate-400 text-sm">
                Record dialogue from anywhere using your smartphone
              </p>
            </div>

            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 transition-all duration-300 group animate-fade-in-up stagger-2">
              <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 group-hover:bg-amber-500/30 transition-all duration-300">
                <Mic2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-amber-400 transition-colors">Character Assignment</h3>
              <p className="text-slate-400 text-sm">
                Get assigned to specific characters for productions
              </p>
            </div>

            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 transition-all duration-300 group animate-fade-in-up stagger-3">
              <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 group-hover:bg-amber-500/30 transition-all duration-300">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-amber-400 transition-colors">Admin Approval</h3>
              <p className="text-slate-400 text-sm">
                Secure approval process for all volunteers
              </p>
            </div>

            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 transition-all duration-300 group animate-fade-in-up stagger-4">
              <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 group-hover:bg-amber-500/30 transition-all duration-300">
                <FileAudio className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-amber-400 transition-colors">Professional Mixing</h3>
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
