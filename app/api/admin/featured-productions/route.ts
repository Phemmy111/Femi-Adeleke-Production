import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { auth } from '@clerk/nextjs/server'

export const dynamic = 'force-dynamic'

// GET all featured productions
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('GET featured productions - userId:', userId)

    const { data: productions, error } = await supabaseAdmin
      .from('featured_productions')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ productions: [] })
    }

    console.log('Returning productions:', productions)

    return NextResponse.json({ productions })
  } catch (error) {
    console.error('Featured productions GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST create new featured production
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('POST featured production - userId:', userId)

    const body = await request.json()
    const { title, subtitle, description, youtube_video_id, episode_number, cta_text, cta_link, is_active } = body

    if (!title) {
      return NextResponse.json({ error: 'title is required' }, { status: 400 })
    }

    const { data: production, error } = await supabaseAdmin
      .from('featured_productions')
      .insert({
        title,
        subtitle: subtitle || null,
        description: description || null,
        youtube_video_id: youtube_video_id || null,
        episode_number: episode_number || null,
        cta_text: cta_text || 'Watch Now',
        cta_link: cta_link || null,
        is_active: is_active !== undefined ? is_active : true,
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase insert error:', error)
      // Check if table doesn't exist
      if (error.code === '42P01') {
        return NextResponse.json({ error: 'Table does not exist. Please run the SQL migration for featured_productions.' }, { status: 500 })
      }
      return NextResponse.json({ error: 'Failed to create featured production: ' + error.message }, { status: 500 })
    }

    return NextResponse.json({ production })
  } catch (error) {
    console.error('Featured productions POST error:', error)
    return NextResponse.json({ error: 'Internal server error: ' + (error as Error).message }, { status: 500 })
  }
}
