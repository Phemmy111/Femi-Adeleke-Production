import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { auth } from '@clerk/nextjs/server'

export const dynamic = 'force-dynamic'

// PATCH update slider
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
      } else {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
    }

    const body = await request.json()
    const { name, target_page, transition_type, slide_duration, is_active } = body

    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (target_page !== undefined) updateData.target_page = target_page
    if (transition_type !== undefined) updateData.transition_type = transition_type
    if (slide_duration !== undefined) updateData.slide_duration = slide_duration
    if (is_active !== undefined) updateData.is_active = is_active

    const { data: slider, error } = await supabase
      .from('media_sliders')
      .update(updateData)
      .eq('id', params.id)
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
  { params }: { params: { id: string } }
) {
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
      } else {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
    }

    const { error } = await supabase
      .from('media_sliders')
      .delete()
      .eq('id', params.id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Slider DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
