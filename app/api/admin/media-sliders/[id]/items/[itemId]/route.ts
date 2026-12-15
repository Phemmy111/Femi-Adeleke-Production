import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { auth } from '@clerk/nextjs/server'

export const dynamic = 'force-dynamic'

// PATCH update item (order, etc.)
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string; itemId: string } }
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
    const { order_index } = body

    const updateData: any = {}
    if (order_index !== undefined) updateData.order_index = order_index

    const { data: item, error } = await supabase
      .from('media_slider_items')
      .update(updateData)
      .eq('id', params.itemId)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ item })
  } catch (error) {
    console.error('Slider item PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE item
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; itemId: string } }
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

    // Get item info to delete file from storage
    const { data: item } = await supabase
      .from('media_slider_items')
      .select('file_path')
      .eq('id', params.itemId)
      .single()

    if (item) {
      const { error: storageError } = await supabase.storage
        .from('homepage-media')
        .remove([item.file_path])

      if (storageError) {
        console.error('Storage delete error:', storageError)
      }
    }

    // Delete from database
    const { error } = await supabase
      .from('media_slider_items')
      .delete()
      .eq('id', params.itemId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Slider item DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
