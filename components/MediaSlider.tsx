'use client'

import { useEffect, useState } from 'react'

interface SliderItem {
  id: string
  media_type: 'image' | 'video'
  url: string
  alt_text?: string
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
}

export default function MediaSlider({ targetPage, className = '' }: MediaSliderProps) {
  const [slider, setSlider] = useState<Slider | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)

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
      setCurrentIndex((prev) => (prev + 1) % slider.media_slider_items.length)
    }, slider.slide_duration)

    return () => clearInterval(interval)
  }, [slider])

  if (loading || !slider || !slider.media_slider_items || slider.media_slider_items.length === 0) {
    return null
  }

  const currentItem = slider.media_slider_items[currentIndex]
  const transitionClass = {
    fade: 'animate-fade',
    slide: 'animate-slide',
    zoom: 'animate-zoom',
    blur: 'animate-blur',
  }[slider.transition_type] || 'animate-fade'

  return (
    <div className={`relative overflow-hidden ${className}`}>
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
              className="w-full h-full object-cover"
            />
          )}
        </div>
      ))}

      {/* Slider Indicators */}
      {slider.media_slider_items && slider.media_slider_items.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
          {slider.media_slider_items.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentIndex ? 'bg-amber-400' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
