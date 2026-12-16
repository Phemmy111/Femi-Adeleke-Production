'use client'

import { useEffect, useState, useRef } from 'react'
import Image from 'next/image'

interface SliderItem {
  id: string
  media_type: 'image' | 'video'
  url: string
  alt_text?: string
  caption?: string
}

interface Slider {
  id: string
  name: string
  target_page: string
  transition_type: string
  slide_duration: number
  is_active: boolean
  media_slider_items: SliderItem[]
}

interface MediaSliderProps {
  targetPage: string
  className?: string
  showCaptions?: boolean
}

export default function MediaSlider({ targetPage, className = '', showCaptions = false }: MediaSliderProps) {
  const [slider, setSlider] = useState<Slider | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [isPaused, setIsPaused] = useState(false)
  const [loadedIndexes, setLoadedIndexes] = useState<Set<number>>(new Set([0]))
  const progressRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadSlider()
  }, [targetPage])

  const loadSlider = async () => {
    try {
      const response = await fetch(`/api/sliders?target_page=${targetPage}`)
      const data = await response.json()
      if (data.slider && data.slider.media_slider_items && data.slider.media_slider_items.length > 0) {
        setSlider(data.slider)
      }
    } catch (error) {
      console.error('Failed to load slider:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!slider || !slider.media_slider_items || slider.media_slider_items.length <= 1) return

    const interval = setInterval(() => {
      if (!isPaused) {
        setCurrentIndex((prev) => (prev + 1) % slider.media_slider_items.length)
      }
    }, slider.slide_duration)

    return () => clearInterval(interval)
  }, [slider, isPaused])

  // Preload next slide only
  useEffect(() => {
    if (!slider || !slider.media_slider_items) return

    const nextIndex = (currentIndex + 1) % slider.media_slider_items.length
    setLoadedIndexes((prev) => new Set([...prev, nextIndex]))
  }, [currentIndex, slider])

  // Animate progress indicator using CSS instead of requestAnimationFrame (less CPU)
  useEffect(() => {
    if (!slider || !progressRef.current || isPaused) return

    progressRef.current.style.transition = `width ${slider.slide_duration}ms linear`
    progressRef.current.style.width = '0%'

    // Trigger animation in next frame
    requestAnimationFrame(() => {
      if (progressRef.current) {
        progressRef.current.style.width = '100%'
      }
    })

    return () => {
      if (progressRef.current) {
        progressRef.current.style.transition = 'none'
      }
    }
  }, [slider, currentIndex, isPaused])

  if (loading || !slider || !slider.media_slider_items || slider.media_slider_items.length === 0) {
    return null
  }

  const currentItem = slider.media_slider_items[currentIndex]

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {slider.media_slider_items && slider.media_slider_items.map((item, index) => (
        <div
          key={item.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentIndex ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {item.media_type === 'video' ? (
            <video
              src={item.url}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
              preload={loadedIndexes.has(index) ? 'auto' : 'none'}
            />
          ) : (
            <Image
              src={item.url}
              alt={item.alt_text || slider.name}
              fill
              className="object-cover"
              priority={index === 0}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              quality={85}
            />
          )}
          {showCaptions && item.caption && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent p-6 animate-fade-in">
              <p className="text-amber-400 font-cormorant text-lg text-center italic">
                {item.caption}
              </p>
            </div>
          )}
        </div>
      ))}

      {/* Progress Bar */}
      {slider.media_slider_items && slider.media_slider_items.length > 1 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-400/20">
          <div
            ref={progressRef}
            className="h-full bg-amber-400"
            style={{ width: '0%' }}
          />
        </div>
      )}

      {/* Slider Indicators */}
      {slider.media_slider_items && slider.media_slider_items.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
          {slider.media_slider_items.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentIndex ? 'bg-amber-400 w-6' : 'bg-white/50 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
