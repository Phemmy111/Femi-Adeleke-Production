import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const productionId = searchParams.get('productionId')

    if (productionId) {
      // Get timeline and milestones for specific production
      const [milestonesRes, eventsRes] = await Promise.all([
        supabaseAdmin
          .from('voice_project_milestones')
          .select('*, assigned_to:voice_profiles(full_name)')
          .eq('production_id', productionId)
          .order('target_date', { ascending: true }),
        supabaseAdmin
          .from('voice_timeline_events')
          .select('*, episode:voice_episodes(title)')
          .eq('production_id', productionId)
          .order('start_date', { ascending: true })
      ])

      return NextResponse.json({
        milestones: milestonesRes.data || [],
        events: eventsRes.data || []
      })
    }

    // Get all upcoming milestones across all productions
    const { data: milestones, error: milestonesError } = await supabaseAdmin
      .from('voice_project_milestones')
      .select(`
        *,
        production:voice_productions(title),
        assigned_to:voice_profiles(full_name)
      `)
      .in('status', ['pending', 'in_progress'])
      .order('target_date', { ascending: true })
      .limit(20)

    if (milestonesError) throw milestonesError

    // Get overdue milestones
    const { data: overdue, error: overdueError } = await supabaseAdmin
      .from('voice_project_milestones')
      .select(`
        *,
        production:voice_productions(title),
        assigned_to:voice_profiles(full_name)
      `)
      .eq('status', 'pending')
      .lt('target_date', new Date().toISOString().split('T')[0])
      .order('target_date', { ascending: true })

    if (overdueError) throw overdueError

    return NextResponse.json({
      upcoming: milestones || [],
      overdue: overdue || []
    })
  } catch (error) {
    console.error('Failed to fetch timeline data:', error)
    return NextResponse.json({ error: 'Failed to fetch timeline data' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { type, ...data } = body

    if (type === 'milestone') {
      const { data: milestone, error } = await supabaseAdmin
        .from('voice_project_milestones')
        .insert({
          milestone_name: data.milestone_name,
          milestone_description: data.milestone_description,
          target_date: data.target_date,
          production_id: data.production_id,
          priority: data.priority || 'medium',
          assigned_to: data.assigned_to
        })
        .select()
        .single()

      if (error) throw error
      return NextResponse.json({ success: true, milestone })
    }

    if (type === 'event') {
      const { data: event, error } = await supabaseAdmin
        .from('voice_timeline_events')
        .insert({
          event_name: data.event_name,
          event_type: data.event_type,
          start_date: data.start_date,
          end_date: data.end_date,
          production_id: data.production_id,
          episode_id: data.episode_id,
          notes: data.notes
        })
        .select()
        .single()

      if (error) throw error
      return NextResponse.json({ success: true, event })
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  } catch (error) {
    console.error('Failed to create timeline item:', error)
    return NextResponse.json({ error: 'Failed to create timeline item' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, type, ...data } = body

    if (type === 'milestone') {
      const { error } = await supabaseAdmin
        .from('voice_project_milestones')
        .update({
          status: data.status,
          completed_date: data.status === 'completed' ? new Date().toISOString().split('T')[0] : null,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)

      if (error) throw error
      return NextResponse.json({ success: true })
    }

    if (type === 'event') {
      const { error } = await supabaseAdmin
        .from('voice_timeline_events')
        .update({
          status: data.status,
          progress: data.progress,
          notes: data.notes,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)

      if (error) throw error
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  } catch (error) {
    console.error('Failed to update timeline item:', error)
    return NextResponse.json({ error: 'Failed to update timeline item' }, { status: 500 })
  }
}
