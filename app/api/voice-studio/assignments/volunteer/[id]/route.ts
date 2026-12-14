import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    console.log('Deleting assignments for volunteer:', resolvedParams.id)
    const { error } = await supabaseAdmin
      .from('voice_character_assignments')
      .delete()
      .eq('volunteer_id', resolvedParams.id)

    if (error) {
      console.error('Delete assignments error:', error)
      throw error
    }
    console.log('Assignments deleted successfully')
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete assignments:', error)
    return NextResponse.json({ error: 'Failed to delete assignments' }, { status: 500 })
  }
}
