import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { trackId, loopId, recordingTakeId, name, startTime, duration, color } = body

    const { data, error } = await supabase
      .from('voice_timeline_clips')
      .insert({
        track_id: trackId,
        loop_id: loopId || null,
        recording_take_id: recordingTakeId || null,
        name,
        start_time: startTime,
        duration,
        color: color || '#10b981',
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error creating clip:', error)
    return NextResponse.json(
      { error: 'Failed to create clip' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, startTime, duration, volume, speed, fadeIn, fadeOut } = body

    const { data, error } = await supabase
      .from('voice_timeline_clips')
      .update({
        start_time: startTime,
        duration,
        volume,
        speed,
        fade_in: fadeIn,
        fade_out: fadeOut,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error updating clip:', error)
    return NextResponse.json(
      { error: 'Failed to update clip' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Clip ID is required' },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('voice_timeline_clips')
      .delete()
      .eq('id', id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting clip:', error)
    return NextResponse.json(
      { error: 'Failed to delete clip' },
      { status: 500 }
    )
  }
}
