import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// Cache for 5 minutes (300 seconds) to reduce CPU usage
export const revalidate = 300

// GET active sliders for a specific page
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const targetPage = searchParams.get('target_page')

    if (!targetPage) {
      return NextResponse.json({ error: 'target_page is required' }, { status: 400 })
    }

    const { data: sliders, error } = await supabaseAdmin
      .from('media_sliders')
      .select(`
        *,
        media_slider_items (
          id,
          media_type,
          file_path,
          file_name,
          order_index,
          alt_text,
          display_settings
        )
      `)
      .eq('target_page', targetPage)
      .eq('is_active', true)
      .limit(1)

    if (error || !sliders || sliders.length === 0) {
      return NextResponse.json({ slider: null })
    }

    const slider = sliders[0]

    // Get public URLs for media items
    const itemsWithUrls = await Promise.all(
      slider.media_slider_items.map(async (item: any) => {
        const { data: urlData } = supabaseAdmin.storage
          .from('homepage-media')
          .getPublicUrl(item.file_path)

        return {
          ...item,
          url: urlData.publicUrl
        }
      })
    )

    const response = NextResponse.json({
      slider: {
        ...slider,
        media_slider_items: itemsWithUrls.sort((a: any, b: any) => a.order_index - b.order_index)
      }
    })

    // Add cache headers
    response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
    response.headers.set('CDN-Cache-Control', 'public, s-maxage=300')

    return response
  } catch (error) {
    console.error('Sliders GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
