import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { projectId, name, trackType, trackIndex, color } = body

    const { data, error } = await supabase
      .from('voice_timeline_tracks')
      .insert({
        project_id: projectId,
        name,
        track_type: trackType,
        track_index: trackIndex,
        color: color || '#3b82f6',
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error creating track:', error)
    return NextResponse.json(
      { error: 'Failed to create track' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, volume, pan, isMuted, isSolo, isLocked, name, color } = body

    const { data, error } = await supabase
      .from('voice_timeline_tracks')
      .update({
        volume,
        pan,
        is_muted: isMuted,
        is_solo: isSolo,
        is_locked: isLocked,
        name,
        color,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error updating track:', error)
    return NextResponse.json(
      { error: 'Failed to update track' },
      { status: 500 }
    )
  }
}
