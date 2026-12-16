import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    const activities = []

    // Get recent volunteer registrations
    const { data: volunteers } = await supabaseAdmin
      .from('voice_profiles')
      .select('full_name, created_at')
      .order('created_at', { ascending: false })
      .limit(5)

    volunteers?.forEach(v => {
      activities.push({
        type: 'volunteer_registered',
        title: `${v.full_name} registered as a volunteer`,
        timestamp: v.created_at,
      })
    })

    // Get recent submissions
    const { data: submissions } = await supabaseAdmin
      .from('voice_recording_takes')
      .select(`
        created_at,
        volunteer:voice_profiles!inner(full_name),
        dialogue:voice_dialogue_lines!inner(
          character:voice_characters!inner(name)
        )
      `)
      .eq('status', 'submitted')
      .order('created_at', { ascending: false })
      .limit(5)

    submissions?.forEach(s => {
      activities.push({
        type: 'submission',
        title: `${s.volunteer.full_name} submitted recording for ${s.dialogue.character.name}`,
        timestamp: s.created_at,
      })
    })

    // Get recent production updates (episodes/scenes created)
    const { data: episodes } = await supabaseAdmin
      .from('voice_episodes')
      .select(`
        created_at,
        title,
        production:voice_productions!inner(title)
      `)
      .order('created_at', { ascending: false })
      .limit(5)

    episodes?.forEach(e => {
      activities.push({
        type: 'production_update',
        title: `New episode "${e.title}" added to ${e.production.title}`,
        timestamp: e.created_at,
      })
    })

    // Sort all activities by timestamp (most recent first)
    activities.sort((a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )

    // Return only the 10 most recent activities
    return NextResponse.json(activities.slice(0, 10))
  } catch (error) {
    console.error('Error fetching recent activity:', error)
    return NextResponse.json(
      { error: 'Failed to fetch recent activity' },
      { status: 500 }
    )
  }
}
