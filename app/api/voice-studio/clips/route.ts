import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  try {
    const { data, error } = await supabaseAdmin
      .from('voice_video_clips')
      .select(`
        *,
        scene:voice_scenes(
          episode_id,
          episode:voice_episodes(production_id)
        )
      `)
      .order('created_at', { ascending: false })

    console.log('Clips fetched:', data?.length || 0)
    console.log('First clip data:', data?.[0])

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to fetch clips:', error)
    return NextResponse.json({ error: 'Failed to fetch clips' }, { status: 500 })
  }
}
