import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('voice_scenes')
      .select(`
        *,
        episode:voice_episodes(
          *,
          production:voice_productions(*)
        )
      `)
      .order('episode_id, scene_number')

    if (error) throw error
    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Error fetching scenes:', error)
    return NextResponse.json({ error: 'Failed to fetch scenes' }, { status: 500 })
  }
}
