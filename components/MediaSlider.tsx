'use client'

import { useEffect, useState, useRef } from 'react'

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
  const progressRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadSlider()
  }, [targetPage])

  const loadSlider = async () => {
    try {
      const response = await fetch(`/api/sliders?target_page=${targetPage}`)
      const data = await response.json()
      console.log(`MediaSlider [${targetPage}] response:`, data)
      if (data.slider && data.slider.media_slider_items && data.slider.media_slider_items.length > 0) {
        setSlider(data.slider)
      } else {
        console.log(`No slider found for target_page: ${targetPage}`)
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

  // Animate progress indicator
  useEffect(() => {
    if (!slider || !progressRef.current) return

    const duration = slider.slide_duration
    const startTime = Date.now()

    const animateProgress = () => {
      if (!progressRef.current) return

      const elapsed = Date.now() - startTime
      const progress = (elapsed % duration) / duration

      progressRef.current.style.width = `${progress * 100}%`

      requestAnimationFrame(animateProgress)
    }

    const animationId = requestAnimationFrame(animateProgress)

    return () => cancelAnimationFrame(animationId)
  }, [slider, currentIndex])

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
            />
          ) : (
            <img
              src={item.url}
              alt={item.alt_text || slider.name}
              className={`w-full h-full object-cover ${
                index === currentIndex ? 'animate-ken-burns' : ''
              }`}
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
            className="h-full bg-amber-400 transition-all duration-100"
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
