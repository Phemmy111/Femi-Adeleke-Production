import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { volunteer_id, character_id, episode_id, total_lines, completed_lines } = body

    // Check if there's already a pending submission for this volunteer/character/episode
    const { data: existing } = await supabase
      .from('voice_submissions')
      .select('*')
      .eq('volunteer_id', volunteer_id)
      .eq('character_id', character_id)
      .eq('episode_id', episode_id)
      .in('status', ['submitted', 'under_review'])
      .single()

    if (existing) {
      return NextResponse.json(
        { message: 'You already have a pending submission for this character in this episode' },
        { status: 400 }
      )
    }

    // Create the submission
    const { data, error } = await supabase
      .from('voice_submissions')
      .insert({
        volunteer_id,
        character_id,
        episode_id,
        status: 'submitted',
        total_lines,
        completed_lines,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating submission:', error)
      return NextResponse.json(
        { message: 'Failed to create submission', error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ data, message: 'Submission created successfully' })
  } catch (error) {
    console.error('Submission error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const volunteerId = searchParams.get('volunteer_id')

    let query = supabase.from('voice_submissions').select(`
      *,
      volunteer:voice_profiles(*),
      character:voice_characters(*),
      episode:voice_episodes(*)
    `)

    if (volunteerId) {
      query = query.eq('volunteer_id', volunteerId)
    }

    const { data, error } = await query.order('submitted_at', { ascending: false })

    if (error) {
      console.error('Error fetching submissions:', error)
      return NextResponse.json(
        { message: 'Failed to fetch submissions' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('Submissions fetch error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}
