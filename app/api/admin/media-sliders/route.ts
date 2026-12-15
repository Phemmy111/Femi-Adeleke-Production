import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { auth } from '@clerk/nextjs/server'

export const dynamic = 'force-dynamic'

// GET all sliders
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is admin
    const { data: admin } = await supabase
      .from('admins')
      .select('*')
      .eq('clerk_user_id', userId)
      .single()

    // Temporary fallback for initial admin email
    if (!admin) {
      const { data: adminByEmail } = await supabase
        .from('admins')
        .select('*')
        .eq('email', 'femiadeleke2020@gmail.com')
        .single()
      
      if (adminByEmail) {
        // Update clerk_user_id for future requests
        await supabase
          .from('admins')
          .update({ clerk_user_id: userId })
          .eq('id', adminByEmail.id)
        console.log('Updated clerk_user_id for admin:', adminByEmail.email)
      } else {
        console.log('No admin found for email: femiadeleke2020@gmail.com')
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
    }

    const { data: sliders, error } = await supabase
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
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Get public URLs for media items
    const slidersWithUrls = await Promise.all(
      sliders.map(async (slider: any) => {
        const itemsWithUrls = await Promise.all(
          slider.media_slider_items.map(async (item: any) => {
            const { data: urlData } = supabase.storage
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

    // Check if user is admin
    const { data: admin } = await supabase
      .from('admins')
      .select('*')
      .eq('clerk_user_id', userId)
      .single()

    // Temporary fallback for initial admin email
    if (!admin) {
      const { data: adminByEmail } = await supabase
        .from('admins')
        .select('*')
        .eq('email', 'femiadeleke2020@gmail.com')
        .single()
      
      if (adminByEmail) {
        // Update clerk_user_id for future requests
        await supabase
          .from('admins')
          .update({ clerk_user_id: userId })
          .eq('id', adminByEmail.id)
        console.log('Updated clerk_user_id for admin:', adminByEmail.email)
      } else {
        console.log('No admin found for email: femiadeleke2020@gmail.com')
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
    }

    const body = await request.json()
    const { name, target_page, transition_type, slide_duration, is_active } = body

    if (!name || !target_page) {
      return NextResponse.json({ error: 'name and target_page are required' }, { status: 400 })
    }

    const { data: slider, error } = await supabase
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
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ slider })
  } catch (error) {
    console.error('Sliders POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
