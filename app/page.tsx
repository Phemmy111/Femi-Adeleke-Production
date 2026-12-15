'use client'

import { useEffect, useState } from 'react'
import { Play, ChevronRight, Menu, X, Film, Instagram, Twitter, Youtube, Mail } from 'lucide-react'
import Link from 'next/link'
import MediaSlider from '@/components/MediaSlider'

export const dynamic = 'force-dynamic'

interface HomepageMedia {
  section_key: string
  section_name: string
  media_type: 'image' | 'video'
  display_settings: any
  media: {
    id: string
    file_name: string
    media_type: string
    file_path: string
    url: string
    alt_text?: string
  } | null
}

export default function Homepage() {
  const [mediaData, setMediaData] = useState<HomepageMedia[]>([])
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    loadHomepageMedia()
  }, [])

  const loadHomepageMedia = async () => {
    try {
      const response = await fetch('/api/homepage/media')
      const data = await response.json()
      if (data.sections) {
        setMediaData(data.sections)
      }
    } catch (error) {
      console.error('Failed to load homepage media:', error)
    } finally {
      setLoading(false)
    }
  }

  const getMedia = (sectionKey: string) => {
    return mediaData.find(m => m.section_key === sectionKey)
  }

  const renderMedia = (sectionKey: string, className: string = '') => {
    const section = getMedia(sectionKey)
    if (!section?.media) {
      return <div className={`bg-[#1a1a2e] flex items-center justify-center ${className}`}>
        <span className="text-slate-500">No media set</span>
      </div>
    }

    if (section.media_type === 'video') {
      return (
        <video
          src={section.media.url}
          poster={section.media.thumbnail_path || undefined}
          autoPlay={section.display_settings?.autoplay || false}
          muted={section.display_settings?.muted || true}
          loop={section.display_settings?.loop || false}
          playsInline
          controls={!section.display_settings?.autoplay}
          className={`w-full h-full object-cover ${className}`}
        />
      )
    }

    return (
      <img
        src={section.media.url}
        alt={section.media.alt_text || section.section_name}
        className={`w-full h-full object-cover ${className}`}
        style={{ objectPosition: section.display_settings?.objectPosition || 'center center' }}
      />
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center">
        <div className="text-amber-400 text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a1a]/95 backdrop-blur-md border-b border-[#2a2a4a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3">
              <Film className="w-8 h-8 text-amber-400" />
              <span className="text-xl font-bold text-amber-400 tracking-wide">
                FEMI ADELEKE PRODUCTION
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <Link href="/" className="text-white hover:text-amber-400 transition-colors border-b-2 border-amber-400 pb-1">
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
              <Link href="/news" className="text-slate-300 hover:text-amber-400 transition-colors">
                News & Updates
              </Link>
              <Link href="/contact" className="text-slate-300 hover:text-amber-400 transition-colors">
                Contact
              </Link>
            </div>

            {/* Watch Now Button */}
            <div className="hidden md:flex items-center gap-4">
              <Link
                href="/productions"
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
              <Link href="/productions" className="block text-slate-300 hover:text-amber-400 transition-colors">
                Our Productions
              </Link>
              <Link href="/voice-studio" className="block text-slate-300 hover:text-amber-400 transition-colors">
                Voice Studio
              </Link>
              <Link href="/about" className="block text-slate-300 hover:text-amber-400 transition-colors">
                About Us
              </Link>
              <Link href="/news" className="block text-slate-300 hover:text-amber-400 transition-colors">
                News & Updates
              </Link>
              <Link href="/contact" className="block text-slate-300 hover:text-amber-400 transition-colors">
                Contact
              </Link>
              <Link
                href="/productions"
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
      <section className="relative h-screen">
        <div className="absolute inset-0">
          <MediaSlider targetPage="homepage" className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-[#0a0a1a]" />
        </div>
        <div className="relative z-10 h-full flex items-center justify-center text-center px-4">
          <div className="max-w-4xl">
            <p className="text-sm md:text-base text-white/80 uppercase tracking-widest mb-4">
              Yoruba Stories. Timeless Impact.
            </p>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif text-amber-400 mb-6 leading-tight">
              Stories Worth Experiencing.
            </h1>
            <p className="text-base md:text-lg text-white/90 mb-8 max-w-2xl mx-auto">
              A cinematic journey into power, tradition and destiny - brought to life by Femi Adeleke Production.
            </p>
            <Link
              href="/productions"
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-8 py-3 rounded-lg transition-colors"
            >
              <Play className="w-5 h-5" />
              Watch Our Films
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Production - ASÁN */}
      <section className="py-20 px-4 bg-[#0a0a1a]">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-sm text-amber-400 uppercase tracking-widest mb-2">
                Our Flagship Series
              </p>
              <h2 className="text-4xl md:text-5xl font-serif text-amber-400 mb-4">
                ASÁN
              </h2>
              <div className="flex items-center gap-2 mb-4">
                {Array(3).fill(0).map((_, i) => (
                  <div key={i} className="w-8 h-0.5 bg-amber-400" />
                ))}
              </div>
              <p className="text-xl text-white/90 mb-6">
                THE SHADOW OF THE CROWN
              </p>
              <p className="text-slate-400 mb-8 leading-relaxed">
                Power. Politics. Destiny. In a kingdom where ambition never sleeps, one man's rise could change everything.
              </p>
              <Link
                href="/productions/asan"
                className="inline-flex items-center gap-2 border-2 border-white/30 hover:border-amber-400 text-white px-6 py-3 rounded-lg transition-colors"
              >
                Watch Episode 2
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
            <div className="aspect-video">
              {renderMedia('featured_production', 'rounded-lg overflow-hidden')}
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 px-4 bg-[#0a0a1a]">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="aspect-video">
              {renderMedia('about', 'rounded-lg overflow-hidden')}
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-serif text-amber-400 mb-6">
                About Femi Adeleke Production
              </h2>
              <p className="text-slate-300 mb-8 leading-relaxed">
                We are a Yoruba film production company committed to telling authentic stories that inspire, educate and entertain. Our productions blend traditional storytelling with cinematic excellence, bringing Yoruba culture to the global stage.
              </p>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 border-2 border-amber-400 text-amber-400 px-6 py-3 rounded-lg transition-colors"
              >
                Our Story
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Voice Studio Section */}
      <section className="py-20 px-4 bg-[#0a0a1a]">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="aspect-video">
              {renderMedia('voice_studio', 'rounded-lg overflow-hidden')}
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-serif text-amber-400 mb-4">
                Voice Studio
              </h2>
              <p className="text-xl text-white/90 mb-6">
                Be Part of the Story
              </p>
              <p className="text-slate-300 mb-8 leading-relaxed">
                Join our voice talent community and help bring ASÁN and future productions to life. Whether you're an experienced voice actor or just starting out, we welcome you to be part of our creative journey.
              </p>
              <Link
                href="/voice-studio"
                className="inline-flex items-center gap-2 border-2 border-amber-400 text-amber-400 px-6 py-3 rounded-lg transition-colors"
              >
                Get Started
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Join the Production Section */}
      <section className="relative py-32 px-4">
        <div className="absolute inset-0">
          {renderMedia('join_production', 'h-full w-full')}
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-serif text-amber-400 mb-6">
            Join the Production
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Act. Voice. Support. Be Part of Something Greater.
          </p>
          <Link
            href="/voice-studio"
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold px-8 py-3 rounded-lg transition-colors"
          >
            Learn More
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#050510] border-t border-[#2a2a4a] py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            {/* Brand */}
            <div>
              <Link href="/" className="flex items-center gap-3 mb-4">
                <Film className="w-6 h-6 text-amber-400" />
                <span className="text-lg font-bold text-amber-400">
                  FEMI ADELEKE PRODUCTION
                </span>
              </Link>
              <p className="text-slate-500 text-sm">
                Every Voice Tells a Story.
              </p>
            </div>

            {/* Navigation */}
            <div>
              <h3 className="text-white font-semibold mb-4">Navigation</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/" className="text-slate-400 hover:text-amber-400 transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/productions" className="text-slate-400 hover:text-amber-400 transition-colors">
                    Our Productions
                  </Link>
                </li>
                <li>
                  <Link href="/voice-studio" className="text-slate-400 hover:text-amber-400 transition-colors">
                    Voice Studio
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="text-slate-400 hover:text-amber-400 transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-slate-400 hover:text-amber-400 transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Social Links */}
            <div>
              <h3 className="text-white font-semibold mb-4">Follow Us</h3>
              <div className="flex gap-4">
                <a href="#" className="text-slate-400 hover:text-amber-400 transition-colors">
                  <Instagram className="w-5 h-5" />
                </a>
                <a href="#" className="text-slate-400 hover:text-amber-400 transition-colors">
                  <Twitter className="w-5 h-5" />
                </a>
                <a href="#" className="text-slate-400 hover:text-amber-400 transition-colors">
                  <Youtube className="w-5 h-5" />
                </a>
                <a href="#" className="text-slate-400 hover:text-amber-400 transition-colors">
                  <Mail className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-[#2a2a4a] pt-8 text-center">
            <p className="text-slate-500 text-sm">
              © {new Date().getFullYear()} Femi Adeleke Production. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
