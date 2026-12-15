import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('voice_episodes')
      .select(`
        *,
        production:voice_productions(*)
      `)
      .order('production_id, episode_number')

    if (error) throw error
    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Error fetching episodes:', error)
    return NextResponse.json({ error: 'Failed to fetch episodes' }, { status: 500 })
  }
}
