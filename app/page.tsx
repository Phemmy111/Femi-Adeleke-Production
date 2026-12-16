'use client'

import { useEffect, useState } from 'react'
import { Play, ChevronRight, Menu, X, Instagram, Twitter, Youtube, Mail, Mic, Users, Sparkles, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import MediaSlider from '@/components/MediaSlider'
import HeroTextSlider from '@/components/HeroTextSlider'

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
  const [featuredProduction, setFeaturedProduction] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    loadHomepageMedia()
    loadFeaturedProduction()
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
    }
  }

  const loadFeaturedProduction = async () => {
    try {
      const response = await fetch('/api/featured-production')
      const data = await response.json()
      if (data.production) {
        setFeaturedProduction(data.production)
      }
    } catch (error) {
      console.error('Failed to load featured production:', error)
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
      return null // Don't render anything if no media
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
      <style>{`
        @keyframes fade-glow {
          0%, 100% {
            opacity: 1;
            filter: brightness(1) drop-shadow(0 0 10px rgba(255, 255, 255, 0.3));
          }
          50% {
            opacity: 0.7;
            filter: brightness(1.2) drop-shadow(0 0 20px rgba(251, 191, 36, 0.6));
          }
        }
        @keyframes color-shift {
          0% {
            color: #ffffff;
          }
          20% {
            color: #fbbf24;
          }
          40% {
            color: #f97316;
          }
          60% {
            color: #eab308;
          }
          80% {
            color: #fb923c;
          }
          100% {
            color: #ffffff;
          }
        }
        @keyframes subtle-pulse {
          0%, 100% {
            transform: scale(1);
            letter-spacing: 0px;
          }
          50% {
            transform: scale(1.02);
            letter-spacing: 1px;
          }
        }
        @keyframes blur-effect {
          0%, 100% {
            filter: blur(0px);
          }
          50% {
            filter: blur(0.5px);
          }
        }
        .animate-brand-text {
          animation:
            fade-glow 6s ease-in-out infinite,
            color-shift 8s ease-in-out infinite,
            subtle-pulse 4s ease-in-out infinite,
            blur-effect 10s ease-in-out infinite;
        }
      `}</style>
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a1a]/95 backdrop-blur-md border-b border-[#2a2a4a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <a
              href="https://www.youtube.com/@femiadelekeproduction"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 md:gap-3"
            >
              <img
                src="/images/logo.png"
                alt="Femi Adeleke Production"
                className="h-8 md:h-10 w-auto"
              />
              <span className="text-lg md:text-2xl font-bold animate-brand-text">
                Femi Adeleke Production
              </span>
            </a>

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
                href={featuredProduction?.youtube_video_id
                  ? `https://www.youtube.com/watch?v=${featuredProduction.youtube_video_id}`
                  : 'https://www.youtube.com/@femiadelekeproduction'
                }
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
                href={featuredProduction?.youtube_video_id
                  ? `https://www.youtube.com/watch?v=${featuredProduction.youtube_video_id}`
                  : 'https://www.youtube.com/@femiadelekeproduction'
                }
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
      <section className="relative h-screen">
        <div className="absolute inset-0">
          <MediaSlider targetPage="homepage" className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-[#0a0a1a]" />
        </div>
        <HeroTextSlider />
      </section>

<<<<<<< HEAD
=======
      {/* Volunteer Recruitment Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-[#0a0a1a] to-[#12122a]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm text-amber-400 uppercase tracking-widest mb-4">
              Join Our Community
            </p>
            <h2 className="text-4xl md:text-5xl font-serif text-white mb-6">
              Become a Voice Actor
            </h2>
            <div className="flex items-center justify-center gap-3 mb-8">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="w-16 h-px bg-amber-400" />
              ))}
            </div>
            <p className="text-xl text-slate-300 max-w-3xl mx-auto">
              Your voice has the power to bring characters to life. Join our talented community of voice actors and help tell authentic Yoruba stories to the world.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-16 h-16 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-400 mb-6 group-hover:scale-110 group-hover:bg-amber-500/30 transition-all duration-300">
                <Mic className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-serif text-white mb-3 group-hover:text-amber-400 transition-colors">
                Record Anywhere
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Record dialogue from your smartphone. No studio required. Bring your talent wherever you are.
              </p>
            </div>

            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-16 h-16 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-400 mb-6 group-hover:scale-110 group-hover:bg-amber-500/30 transition-all duration-300">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-serif text-white mb-3 group-hover:text-amber-400 transition-colors">
                Join a Community
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Connect with fellow voice actors, learn from each other, and grow together in a supportive environment.
              </p>
            </div>

            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-2xl p-8 hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-16 h-16 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-400 mb-6 group-hover:scale-110 group-hover:bg-amber-500/30 transition-all duration-300">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-serif text-white mb-3 group-hover:text-amber-400 transition-colors">
                Bring Stories to Life
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Your voice becomes the soul of our characters. Help tell powerful stories that inspire and entertain audiences worldwide.
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/voice-studio"
              className="inline-flex items-center gap-3 bg-amber-500 hover:bg-amber-600 text-black font-bold px-10 py-4 rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-amber-500/20 text-lg"
            >
              <Mic className="w-5 h-5" />
              Apply as Volunteer
              <ArrowRight className="w-5 h-5" />
            </Link>
            <p className="text-slate-500 text-sm mt-4">
              No experience required • All skill levels welcome
            </p>
          </div>
        </div>
      </section>

>>>>>>> parent of 93ebd2e (fix(homepage): merge volunteer and voice studio sections into one)
      {/* Featured Production */}
      {featuredProduction && (
        <section className="py-20 px-4 bg-[#0a0a1a]">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-sm text-amber-400 uppercase tracking-widest mb-2">
                  Our Flagship Series
                </p>
                <h2 className="text-4xl md:text-5xl font-serif text-amber-400 mb-4">
                  {featuredProduction.title}
                </h2>
                <div className="flex items-center gap-2 mb-4">
                  {Array(3).fill(0).map((_, i) => (
                    <div key={i} className="w-8 h-0.5 bg-amber-400" />
                  ))}
                </div>
                {featuredProduction.subtitle && (
                  <p className="text-xl text-white/90 mb-6">
                    {featuredProduction.subtitle}
                  </p>
                )}
                {featuredProduction.description && (
                  <p className="text-slate-400 mb-8 leading-relaxed">
                    {featuredProduction.description}
                  </p>
                )}
                {featuredProduction.youtube_video_id ? (
                  <div className="mb-8">
                    <div className="aspect-video rounded-lg overflow-hidden bg-[#1a1a2e] relative group cursor-pointer">
                      <img
                        src={`https://img.youtube.com/vi/${featuredProduction.youtube_video_id}/maxresdefault.jpg`}
                        alt="Video thumbnail"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback to lower quality if maxresdefault fails
                          e.currentTarget.src = `https://img.youtube.com/vi/${featuredProduction.youtube_video_id}/hqdefault.jpg`
                        }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/30 transition-colors">
                        <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Youtube className="w-8 h-8 text-white ml-1" />
                        </div>
                      </div>
                      <a
                        href={`https://www.youtube.com/watch?v=${featuredProduction.youtube_video_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute inset-0"
                        aria-label="Watch on YouTube"
                      />
                    </div>
                  </div>
                ) : null}
                <Link
                  href="https://www.youtube.com/@femiadelekeproduction"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-white/30 hover:border-amber-400 text-white px-6 py-3 rounded-lg transition-colors"
                >
                  Watch Our Films
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
              <div className="aspect-video rounded-lg overflow-hidden">
                <MediaSlider targetPage="featured-production" className="h-full w-full" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      {getMedia('about')?.media && (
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
      )}

      {/* Voice Studio Section */}
      {getMedia('voice_studio')?.media && (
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
      )}

      {/* Join the Production Section */}
      {getMedia('join_production')?.media && (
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
      )}

      {/* Volunteer Registration Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-[#0a0a1a] to-[#12122a]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-sm text-amber-400 uppercase tracking-widest mb-4">
              Join Our Community
            </p>
            <h2 className="text-4xl md:text-5xl font-serif text-white mb-6">
              Become a Voice Volunteer
            </h2>
            <div className="flex items-center justify-center gap-3 mb-8">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="w-16 h-px bg-amber-400" />
              ))}
            </div>
            <p className="text-xl text-slate-300 max-w-3xl mx-auto mb-8">
              Your voice has the power to bring characters to life. Join our volunteer community and help transform powerful Yoruba stories into cinematic experiences. No experience required - just passion and dedication.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 text-center hover:border-amber-400/50 transition-colors">
              <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 mx-auto mb-4">
                <Mic className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Record Anywhere</h3>
              <p className="text-slate-400 text-sm">
                Record dialogue from your smartphone, anytime, anywhere
              </p>
            </div>

            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 text-center hover:border-amber-400/50 transition-colors">
              <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 mx-auto mb-4">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Join a Community</h3>
              <p className="text-slate-400 text-sm">
                Connect with fellow voice actors and creative professionals
              </p>
            </div>

            <div className="bg-[#12122a] border border-[#2a2a4a] rounded-xl p-6 text-center hover:border-amber-400/50 transition-colors">
              <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 mx-auto mb-4">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Build Your Portfolio</h3>
              <p className="text-slate-400 text-sm">
                Gain experience and build your voice acting portfolio
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/voice-studio/register"
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-bold px-10 py-4 rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-amber-500/20 text-lg"
            >
              Register as Volunteer
              <ChevronRight className="w-5 h-5" />
            </Link>
            <p className="text-slate-500 text-sm mt-4">
              Free to join • No experience required
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#050510] border-t border-[#2a2a4a] py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            {/* Brand */}
            <div>
              <a
                href="https://www.youtube.com/@femiadelekeproduction"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 mb-4"
              >
                <img
                  src="/images/logo.png"
                  alt="Femi Adeleke Production"
                  className="h-8 w-auto"
                />
              </a>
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
                <a href="https://www.youtube.com/@femiadelekeproduction" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-amber-400 transition-colors">
                  <Youtube className="w-5 h-5" />
                </a>
                <a href="mailto:info@femiadelekeproduction.com" className="text-slate-400 hover:text-amber-400 transition-colors">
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
