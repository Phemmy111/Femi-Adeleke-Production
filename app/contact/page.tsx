'use client'

import { ChevronRight, Play, Mail, Youtube } from 'lucide-react'
import Link from 'next/link'

export default function ContactPage() {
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
              <Link href="/" className="text-slate-300 hover:text-amber-400 transition-colors">
                Home
              </Link>
              <Link href="/productions" className="text-slate-300 hover:text-amber-400 transition-colors">
                Our Productions
              </Link>
              <Link href="/voice-studio" className="text-slate-300 hover:text-amber-400 transition-colors">
                Voice Studio
              </Link>
              <Link href="/about" className="text-slate-300 hover:text-amber-400 transition-colors">
                About Us
              </Link>
              <Link href="/contact" className="text-white hover:text-amber-400 transition-colors border-b-2 border-amber-400 pb-1">
                Contact
              </Link>
            </div>

            <Link
              href="https://www.youtube.com/@femiadelekeproduction"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-6 py-2 rounded-lg transition-colors"
            >
              <Play className="w-4 h-4" />
              Watch Now
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm text-amber-400 uppercase tracking-widest mb-4">
              Get In Touch
            </p>
            <h1 className="text-5xl md:text-6xl font-serif text-white mb-6">
              Contact Us
            </h1>
            <div className="flex items-center justify-center gap-3 mb-8">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="w-16 h-px bg-amber-400" />
              ))}
            </div>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6">
                <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4">
                  <Mail className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Email</h3>
                <a href="mailto:info@femiadelekeproduction.com" className="text-slate-400 hover:text-amber-400 transition-colors">
                  info@femiadelekeproduction.com
                </a>
              </div>

              <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6">
                <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 mb-4">
                  <Youtube className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">YouTube</h3>
                <a
                  href="https://www.youtube.com/@femiadelekeproduction"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-amber-400 transition-colors"
                >
                  @femiadelekeproduction
                </a>
              </div>
            </div>

            <div className="text-center">
              <p className="text-slate-300 mb-8">
                Have questions about our productions, want to collaborate, or interested in joining our voice studio? We'd love to hear from you!
              </p>
              <Link
                href="/voice-studio"
                className="inline-flex items-center gap-2 border-2 border-amber-400 text-amber-400 px-6 py-3 rounded-lg transition-colors"
              >
                Join Voice Studio
                <ChevronRight className="w-5 h-5" />
              </Link>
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
