import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { auth } from '@clerk/nextjs/server'

export const dynamic = 'force-dynamic'

// GET all sliders
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Temporary: Skip admin check for development
    // TODO: Re-enable proper admin check after database setup
    console.log('GET sliders - userId:', userId)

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
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error:', error)
      // Return empty array if table doesn't exist yet
      return NextResponse.json({ sliders: [] })
    }

    // Get public URLs for media items
    const slidersWithUrls = await Promise.all(
      sliders.map(async (slider: any) => {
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

        return {
          ...slider,
          media_slider_items: itemsWithUrls.sort((a: any, b: any) => a.order_index - b.order_index)
        }
      })
    )

    console.log('Returning sliders with items:', slidersWithUrls)

    return NextResponse.json({ sliders: slidersWithUrls })
  } catch (error) {
    console.error('Sliders GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST create new slider
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Temporary: Skip admin check for development
    // TODO: Re-enable proper admin check after database setup
    console.log('POST slider - userId:', userId, 'using supabaseAdmin:', true)

    const body = await request.json()
    const { name, target_page, transition_type, slide_duration, is_active } = body

    if (!name || !target_page) {
      return NextResponse.json({ error: 'name and target_page are required' }, { status: 400 })
    }

    const { data: slider, error } = await supabaseAdmin
      .from('media_sliders')
      .insert({
        name,
        target_page,
        transition_type: transition_type || 'fade',
        slide_duration: slide_duration || 5000,
        is_active: is_active !== undefined ? is_active : true,
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ error: 'Failed to create slider: ' + error.message }, { status: 500 })
    }

    return NextResponse.json({ slider })
  } catch (error) {
    console.error('Sliders POST error:', error)
    return NextResponse.json({ error: 'Internal server error: ' + (error as Error).message }, { status: 500 })
  }
}
