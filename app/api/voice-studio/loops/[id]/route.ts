import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data: loop } = await supabase
      .from('voice_loop_library')
      .select('file_url')
      .eq('id', params.id)
      .single()

    if (!loop) {
      return NextResponse.json(
        { error: 'Loop not found' },
        { status: 404 }
      )
    }

    // Delete file from storage
    const fileName = loop.file_url.split('/').pop()
    if (fileName) {
      await supabase.storage
        .from('voice-loops')
        .remove([fileName])
    }

    // Delete record from database
    const { error } = await supabase
      .from('voice_loop_library')
      .delete()
      .eq('id', params.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting loop:', error)
    return NextResponse.json(
      { error: 'Failed to delete loop' },
      { status: 500 }
    )
  }
}
