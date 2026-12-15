import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { auth } from '@clerk/nextjs/server'

export const dynamic = 'force-dynamic'

// PATCH update slider
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Await params (Next.js 15+)
    const { id } = await params

    // Temporary: Skip admin check for development
    // TODO: Re-enable proper admin check after database setup
    console.log('PATCH slider - userId:', userId, 'sliderId:', id)

    const body = await request.json()
    const { name, target_page, transition_type, slide_duration, is_active } = body

    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (target_page !== undefined) updateData.target_page = target_page
    if (transition_type !== undefined) updateData.transition_type = transition_type
    if (slide_duration !== undefined) updateData.slide_duration = slide_duration
    if (is_active !== undefined) updateData.is_active = is_active

    const { data: slider, error } = await supabaseAdmin
      .from('media_sliders')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ slider })
  } catch (error) {
    console.error('Slider PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE slider
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Await params (Next.js 15+)
    const { id } = await params

    // Temporary: Skip admin check for development
    // TODO: Re-enable proper admin check after database setup
    console.log('DELETE slider - userId:', userId, 'sliderId:', id)

    const { error } = await supabaseAdmin
      .from('media_sliders')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Slider DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
