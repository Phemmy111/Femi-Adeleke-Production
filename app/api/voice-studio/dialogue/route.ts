import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// Cache for 5 minutes to reduce CPU
export const revalidate = 300

export async function GET(req: NextRequest) {
  try {
    const { data, error } = await supabaseAdmin
      .from('voice_dialogue_lines')
      .select(`
        *,
        character:voice_characters(name, production_id),
        episode:voice_episodes(title, episode_number),
        scene:voice_scenes(scene_number, episode_id, episode:voice_episodes(title, episode_number), video_url),
        video_clip:voice_video_clips(title, video_url, scene_id)
      `)
      .order('created_at', { ascending: false })

    if (error) throw error

    const response = NextResponse.json(data)
    response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
    return response
  } catch (error) {
    console.error('Failed to fetch dialogue:', error)
    return NextResponse.json({ error: 'Failed to fetch dialogue' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { data, error } = await supabaseAdmin
      .from('voice_dialogue_lines')
      .insert(body)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to create dialogue:', error)
    return NextResponse.json({ error: 'Failed to create dialogue' }, { status: 500 })
  }
}
