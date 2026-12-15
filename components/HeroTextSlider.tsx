'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Play, ChevronRight } from 'lucide-react'

interface TextSlide {
  eyebrow: string
  headline1: string
  headline2: string
  supporting: string
  transition: 'fade' | 'slide' | 'zoom' | 'blur' | 'scale'
}

const slides: TextSlide[] = [
  {
    eyebrow: 'FEMI ADELEKE PRODUCTION',
    headline1: 'Stories Beyond',
    headline2: 'Boundaries.',
    supporting: 'FILMS • SERIES • DOCUMENTARIES • MORE',
    transition: 'fade',
  },
  {
    eyebrow: 'THE ART OF STORYTELLING',
    headline1: 'Every Story',
    headline2: 'Deserves to Be Told.',
    supporting: 'CULTURE • DRAMA • HISTORY • HUMAN STORIES',
    transition: 'slide',
  },
  {
    eyebrow: 'A WORLD OF POSSIBILITIES',
    headline1: 'Different Worlds.',
    headline2: 'One Cinematic Vision.',
    supporting: 'FILM • SERIES • ANIMATION • DOCUMENTARIES',
    transition: 'zoom',
  },
  {
    eyebrow: 'YORUBA STORIES',
    headline1: 'Timeless Impact.',
    headline2: 'Global Reach.',
    supporting: 'TRADITION • CULTURE • EXCELLENCE • LEGACY',
    transition: 'blur',
  },
]

export default function HeroTextSlider() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (isPaused) return

    const interval = setInterval(() => {
      setIsAnimating(true)
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % slides.length)
        setIsAnimating(false)
      }, 500)
    }, 5000)

    return () => clearInterval(interval)
  }, [isPaused])

  const currentSlide = slides[currentIndex]

  const getTransitionClasses = () => {
    const transition = currentSlide.transition

    const baseClasses = {
      fade: {
        exit: 'opacity-0',
        enter: 'opacity-100',
      },
      slide: {
        exit: 'opacity-0 -translate-x-8',
        enter: 'opacity-100 translate-x-0',
      },
      zoom: {
        exit: 'opacity-0 scale-95',
        enter: 'opacity-100 scale-100',
      },
      blur: {
        exit: 'opacity-0 blur-sm',
        enter: 'opacity-100 blur-0',
      },
      scale: {
        exit: 'opacity-0 scale-110',
        enter: 'opacity-100 scale-100',
      },
    }

    return baseClasses[transition]
  }

  const transitionClasses = getTransitionClasses()

  return (
    <div
      className="relative z-10 h-full flex items-center justify-center text-center px-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-4xl">
        {/* Eyebrow */}
        <div className={`mb-6 transition-all duration-500 ${isAnimating ? transitionClasses.exit : transitionClasses.enter}`}>
          <div className="flex items-center justify-center gap-4 mb-2">
            <div className="w-12 h-px bg-amber-400" />
            <p className="text-sm md:text-base text-white/80 uppercase tracking-[0.3em] font-light">
              {currentSlide.eyebrow}
            </p>
            <div className="w-12 h-px bg-amber-400" />
          </div>
        </div>

        {/* Headline */}
        <div className={`mb-8 transition-all duration-800 ${isAnimating ? transitionClasses.exit : transitionClasses.enter}`}>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-cormorant font-semibold leading-tight">
            <span className="text-white block mb-2 italic">{currentSlide.headline1}</span>
            <span className="text-amber-400 font-bold">{currentSlide.headline2}</span>
          </h1>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent mx-auto mt-6" />
        </div>

        {/* Supporting Text */}
        <div className={`mb-10 transition-all duration-600 delay-100 ${isAnimating ? transitionClasses.exit : transitionClasses.enter}`}>
          <p className="text-sm md:text-base text-white/70 uppercase tracking-[0.2em] font-light">
            {currentSlide.supporting}
          </p>
        </div>

        {/* Slide Indicators */}
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setIsAnimating(true)
                setTimeout(() => {
                  setCurrentIndex(index)
                  setIsAnimating(false)
                }, 500)
              }}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentIndex ? 'bg-amber-400 w-6' : 'bg-white/30 hover:bg-white/50'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* CTA Button */}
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
  )
}
