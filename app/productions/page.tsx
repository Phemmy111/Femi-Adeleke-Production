'use client'

import { useEffect, useState } from 'react'
import { Play, ChevronRight, Youtube as YoutubeIcon, Home, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

interface Production {
  id: string
  title: string
  description: string
  artwork_url: string
  is_published: boolean
  youtube_video_id?: string
  subtitle?: string
  cta_text?: string
  cta_link?: string
}

export default function ProductionsPage() {
  const [productions, setProductions] = useState<Production[]>([])
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    loadProductions()
  }, [])

  const loadProductions = async () => {
    try {
      // Fetch from voice_productions table
      const { data: voiceProductions, error: voiceError } = await supabase
        .from('voice_productions')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false })

      if (voiceError) throw voiceError

      // Fetch from featured_productions table
      const { data: featuredProductions, error: featuredError } = await supabase
        .from('featured_productions')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (featuredError) console.error('Failed to load featured productions:', featuredError)

      // Combine both sources, avoiding duplicates by title
      const allProductions = [
        ...(voiceProductions || []),
        ...(featuredProductions || [])
      ]

      // Remove duplicates based on title
      const uniqueProductions = allProductions.filter((production, index, self) =>
        index === self.findIndex((p) => p.title === production.title)
      )

      setProductions(uniqueProductions)
    } catch (error) {
      console.error('Failed to load productions:', error)
    } finally {
      setLoading(false)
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
              <Link href="/" className="text-slate-300 hover:text-amber-400 transition-colors">
                Home
              </Link>
              <Link href="/productions" className="text-white hover:text-amber-400 transition-colors border-b-2 border-amber-400 pb-1">
                Our Productions
              </Link>
              <Link href="/voice-studio" className="text-slate-300 hover:text-amber-400 transition-colors">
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
                Home
              </Link>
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

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0a0a1a] border-t border-[#2a2a4a]">
            <div className="px-4 py-6 space-y-4">
              <Link href="/" className="block text-white hover:text-amber-400 transition-colors">
                Home
              </Link>
              <Link href="/productions" className="block text-amber-400 hover:text-amber-300 transition-colors">
                Our Productions
              </Link>
              <Link href="/voice-studio" className="block text-slate-300 hover:text-amber-400 transition-colors">
                Voice Studio
              </Link>
              <Link href="/about" className="block text-slate-300 hover:text-amber-400 transition-colors">
                About Us
              </Link>
              <Link
                href="/"
                className="flex items-center gap-2 text-slate-300 hover:text-white px-4 py-2 rounded-lg transition-colors border border-transparent hover:border-white/10"
              >
                <Home className="w-4 h-4" />
                Home
              </Link>
              <Link
                href="https://www.youtube.com/@femiadelekeproduction"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-6 py-2 rounded-lg transition-colors mt-4"
              >
                <Play className="w-4 h-4" />
                Watch Now
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm text-amber-400 uppercase tracking-widest mb-4">
              Femi Adeleke Production
            </p>
            <h1 className="text-5xl md:text-6xl font-serif text-white mb-6">
              Our Productions
            </h1>
            <div className="flex items-center justify-center gap-3 mb-8">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="w-16 h-px bg-amber-400" />
              ))}
            </div>
            <p className="text-xl text-slate-300 max-w-2xl mx-auto">
              Explore our cinematic productions, from epic series to captivating films that bring Yoruba stories to life.
            </p>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-400 mt-4">Loading productions...</p>
            </div>
          ) : productions.length === 0 ? (
            <div className="text-center py-20 bg-[#12122a] rounded-2xl border border-[#2a2a4a]">
              <YoutubeIcon className="w-16 h-16 text-amber-400 mx-auto mb-4" />
              <h2 className="text-2xl font-serif text-white mb-2">No Productions Yet</h2>
              <p className="text-slate-400 mb-6">
                Check back soon for our latest productions.
              </p>
              <Link
                href="https://www.youtube.com/@femiadelekeproduction"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                <YoutubeIcon className="w-5 h-5" />
                Visit Our YouTube Channel
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {productions.map((production) => (
                <div
                  key={production.id}
                  className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl overflow-hidden hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 transition-all duration-300 group"
                >
                  <div className="aspect-video bg-[#1a1a2e] relative overflow-hidden">
                    {production.youtube_video_id ? (
                      <>
                        <img
                          src={`https://img.youtube.com/vi/${production.youtube_video_id}/maxresdefault.jpg`}
                          alt={production.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.currentTarget.src = `https://img.youtube.com/vi/${production.youtube_video_id}/hqdefault.jpg`
                          }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/30 transition-colors">
                          <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <YoutubeIcon className="w-8 h-8 text-white ml-1" />
                          </div>
                        </div>
                        <a
                          href={`https://www.youtube.com/watch?v=${production.youtube_video_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="absolute inset-0"
                          aria-label="Watch on YouTube"
                        />
                      </>
                    ) : production.artwork_url ? (
                      <img
                        src={production.artwork_url}
                        alt={production.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1a1a2e] to-[#2a2a4a]">
                        <Play className="w-12 h-12 text-amber-400" />
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-serif text-white mb-2 group-hover:text-amber-400 transition-colors">
                      {production.title}
                    </h3>
                    {production.subtitle && (
                      <p className="text-amber-400 text-sm mb-2 italic">
                        {production.subtitle}
                      </p>
                    )}
                    {production.description && (
                      <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                        {production.description}
                      </p>
                    )}
                    {production.youtube_video_id ? (
                      <a
                        href={`https://www.youtube.com/watch?v=${production.youtube_video_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 transition-colors text-sm font-medium"
                      >
                        <YoutubeIcon className="w-4 h-4" />
                        Watch on YouTube
                        <ChevronRight className="w-4 h-4" />
                      </a>
                    ) : (
                      <Link
                        href="https://www.youtube.com/@femiadelekeproduction"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 transition-colors text-sm font-medium"
                      >
                        <YoutubeIcon className="w-4 h-4" />
                        Watch on YouTube
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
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
