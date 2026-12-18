import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status, reviewed_at, reviewed_by_admin_id, admin_review_comments } = body

    console.log('Updating character request:', { id, status })

    const { data, error } = await supabaseAdmin
      .from('voice_character_requests')
      .update({
        status,
        reviewed_at,
        reviewed_by_admin_id,
        admin_review_comments,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating request:', error)
      return NextResponse.json(
        { message: 'Failed to update request', error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ data, message: 'Request updated successfully' })
  } catch (error) {
    console.error('Update error:', error)
    return NextResponse.json(
      { message: 'Internal server error', error: String(error) },
      { status: 500 }
    )
  }
}
