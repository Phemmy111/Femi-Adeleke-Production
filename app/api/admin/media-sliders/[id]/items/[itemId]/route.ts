import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { auth } from '@clerk/nextjs/server'

export const dynamic = 'force-dynamic'

// PATCH update item (order, etc.)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Await params (Next.js 15+)
    const { id, itemId } = await params

    // Temporary: Skip admin check for development
    // TODO: Re-enable proper admin check after database setup
    console.log('PATCH slider item - userId:', userId, 'sliderId:', id, 'itemId:', itemId)

    const body = await request.json()
    const { order_index } = body

    const updateData: any = {}
    if (order_index !== undefined) updateData.order_index = order_index

    const { data: item, error } = await supabaseAdmin
      .from('media_slider_items')
      .update(updateData)
      .eq('id', itemId)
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
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Await params (Next.js 15+)
    const { id, itemId } = await params

    // Temporary: Skip admin check for development
    // TODO: Re-enable proper admin check after database setup
    console.log('DELETE slider item - userId:', userId, 'sliderId:', id, 'itemId:', itemId)

    // Get item info to delete file from storage
    const { data: item } = await supabaseAdmin
      .from('media_slider_items')
      .select('file_path')
      .eq('id', itemId)
      .single()

    if (item) {
      const { error: storageError } = await supabaseAdmin.storage
        .from('homepage-media')
        .remove([item.file_path])

      if (storageError) {
        console.error('Storage delete error:', storageError)
      }
    }

    // Delete from database
    const { error } = await supabaseAdmin
      .from('media_slider_items')
      .delete()
      .eq('id', itemId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Slider item DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
