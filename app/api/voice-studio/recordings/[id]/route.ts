import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status } = body

    console.log('PATCH request:', { id, body })

    const { data, error } = await supabase
      .from('voice_recording_takes')
      .update({ status })
      .eq('id', id)
      .select()
      .single()

    console.log('Supabase update result:', { data, error })

    if (error) {
      console.error('Error updating recording:', error)
      return NextResponse.json(
        { message: 'Failed to update recording', error: error.message, details: error },
        { status: 500 }
      )
    }

    return NextResponse.json({ data, message: 'Recording updated successfully' })
  } catch (error) {
    console.error('Recording update error:', error)
    return NextResponse.json(
      { message: 'Internal server error', error: String(error) },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { data, error } = await supabase
      .from('voice_recording_takes')
      .select('*, dialogue_line:voice_dialogue_lines(*, character:voice_characters(*), episode:voice_episodes(*))')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching recording:', error)
      return NextResponse.json(
        { message: 'Failed to fetch recording' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('Recording fetch error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Get recording assets to delete from storage
    const { data: assets } = await supabaseAdmin
      .from('voice_recording_assets')
      .select('file_path')
      .eq('recording_take_id', id)

    // Delete files from Supabase Storage
    if (assets && assets.length > 0) {
      for (const asset of assets) {
        if (asset.file_path) {
          try {
            // Extract file path from URL if it's a full URL
            const filePath = asset.file_path.split('/').pop()
            if (filePath) {
              await supabaseAdmin.storage.from('recordings').remove([filePath])
            }
          } catch (error) {
            console.error('Failed to delete file from storage:', error)
            // Continue even if file deletion fails
          }
        }
      }
    }

    // Delete recording from database (cascades to assets)
    const { error } = await supabaseAdmin
      .from('voice_recording_takes')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting recording:', error)
      return NextResponse.json(
        { message: 'Failed to delete recording' },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: 'Recording deleted successfully' })
  } catch (error) {
    console.error('Recording delete error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}
