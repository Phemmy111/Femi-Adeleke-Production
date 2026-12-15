import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { auth } from '@clerk/nextjs/server'

export const dynamic = 'force-dynamic'

// PATCH update featured production
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    console.log('PATCH featured production - userId:', userId, 'productionId:', id)

    const body = await request.json()
    const { title, subtitle, description, youtube_video_id, episode_number, cta_text, cta_link, is_active } = body

    const updateData: any = {}
    if (title !== undefined) updateData.title = title
    if (subtitle !== undefined) updateData.subtitle = subtitle
    if (description !== undefined) updateData.description = description
    if (youtube_video_id !== undefined) updateData.youtube_video_id = youtube_video_id
    if (episode_number !== undefined) updateData.episode_number = episode_number
    if (cta_text !== undefined) updateData.cta_text = cta_text
    if (cta_link !== undefined) updateData.cta_link = cta_link
    if (is_active !== undefined) updateData.is_active = is_active

    const { data: production, error } = await supabaseAdmin
      .from('featured_productions')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Supabase update error:', error)
      return NextResponse.json({ error: 'Failed to update: ' + error.message }, { status: 500 })
    }

    return NextResponse.json({ production })
  } catch (error) {
    console.error('Featured production PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error: ' + (error as Error).message }, { status: 500 })
  }
}

// DELETE featured production
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    console.log('DELETE featured production - userId:', userId, 'productionId:', id)

    const { error } = await supabaseAdmin
      .from('featured_productions')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Featured production DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
