'use client'

import { ChevronRight, Play } from 'lucide-react'
import Link from 'next/link'

export default function AboutPage() {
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
              <Link href="/about" className="text-white hover:text-amber-400 transition-colors border-b-2 border-amber-400 pb-1">
                About Us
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
              Our Story
            </p>
            <h1 className="text-5xl md:text-6xl font-serif text-white mb-6">
              About Femi Adeleke Production
            </h1>
            <div className="flex items-center justify-center gap-3 mb-8">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="w-16 h-px bg-amber-400" />
              ))}
            </div>
          </div>

          <div className="max-w-3xl mx-auto">
            <p className="text-xl text-slate-300 mb-8 leading-relaxed">
              We are a Yoruba film production company committed to telling authentic stories that inspire, educate and entertain. Our productions blend traditional storytelling with cinematic excellence, bringing Yoruba culture to the global stage.
            </p>
            <p className="text-xl text-slate-300 mb-8 leading-relaxed">
              Founded with a passion for preserving and promoting Yoruba heritage through film, we create productions that resonate with audiences worldwide while staying true to our cultural roots.
            </p>
            <Link
              href="/productions"
              className="inline-flex items-center gap-2 border-2 border-amber-400 text-amber-400 px-6 py-3 rounded-lg transition-colors"
            >
              View Our Productions
              <ChevronRight className="w-5 h-5" />
            </Link>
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
