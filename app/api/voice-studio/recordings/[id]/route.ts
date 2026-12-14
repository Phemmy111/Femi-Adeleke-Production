import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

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
