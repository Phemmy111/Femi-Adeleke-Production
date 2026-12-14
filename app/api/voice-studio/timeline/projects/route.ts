import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const episodeId = searchParams.get('episodeId')
    const sceneId = searchParams.get('sceneId')

    let query = supabase
      .from('voice_timeline_projects')
      .select(`
        *,
        tracks:voice_timeline_tracks(*),
        clips:voice_timeline_clips(*)
      `)
      .order('created_at', { ascending: false })

    if (episodeId) {
      query = query.eq('episode_id', episodeId)
    }

    if (sceneId) {
      query = query.eq('scene_id', sceneId)
    }

    const { data, error } = await query

    if (error) throw error

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Error fetching timeline projects:', error)
    return NextResponse.json(
      { error: 'Failed to fetch timeline projects' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { episodeId, sceneId, title, description, bpm, timeSignature } = body

    const { data, error } = await supabase
      .from('voice_timeline_projects')
      .insert({
        episode_id: episodeId || null,
        scene_id: sceneId || null,
        title,
        description,
        bpm: bpm || 120,
        time_signature: timeSignature || '4/4',
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error creating timeline project:', error)
    return NextResponse.json(
      { error: 'Failed to create timeline project' },
      { status: 500 }
    )
  }
}
