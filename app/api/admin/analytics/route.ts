import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  try {
    // Get date range from query params
    const { searchParams } = new URL(req.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    // Build date filter
    const dateFilter = startDate && endDate 
      ? `created_at >= '${startDate}' AND created_at <= '${endDate}'`
      : ''

    // 1. Total recordings by status
    const { data: recordingsByStatus } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('status')
      .gte('created_at', startDate || '1970-01-01')
      .lte('created_at', endDate || new Date().toISOString())

    const statusCounts = recordingsByStatus?.reduce((acc: any, r: any) => {
      acc[r.status] = (acc[r.status] || 0) + 1
      return acc
    }, {}) || {}

    // 2. Recordings by production
    const { data: recordingsByProduction } = await supabaseAdmin
      .from('voice_recording_takes')
      .select(`
        dialogue_line:voice_dialogue_lines(
          episode:voice_episodes(production_id)
        )
      `)
      .gte('created_at', startDate || '1970-01-01')
      .lte('created_at', endDate || new Date().toISOString())

    const productionCounts = recordingsByProduction?.reduce((acc: any, r: any) => {
      const prodId = r.dialogue_line?.episode?.production_id
      if (prodId) {
        acc[prodId] = (acc[prodId] || 0) + 1
      }
      return acc
    }, {}) || {}

    // Get production names
    const productionIds = Object.keys(productionCounts)
    const { data: productions } = await supabaseAdmin
      .from('voice_productions')
      .select('id, title')
      .in('id', productionIds.length > 0 ? productionIds : ['00000000-0000-0000-0000-000000000000'])

    const productionMap = productions?.reduce((acc: any, p: any) => {
      acc[p.id] = p.title
      return acc
    }, {}) || {}

    // 3. Volunteer activity
    const { data: volunteerActivity } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('volunteer_id, created_at')
      .gte('created_at', startDate || '1970-01-01')
      .lte('created_at', endDate || new Date().toISOString())

    const volunteerCounts = volunteerActivity?.reduce((acc: any, r: any) => {
      acc[r.volunteer_id] = (acc[r.volunteer_id] || 0) + 1
      return acc
    }, {}) || {}

    // Get volunteer names
    const volunteerIds = Object.keys(volunteerCounts)
    const { data: volunteers } = await supabaseAdmin
      .from('voice_profiles')
      .select('id, full_name')
      .in('id', volunteerIds.length > 0 ? volunteerIds : ['00000000-0000-0000-0000-000000000000'])

    const volunteerMap = volunteers?.reduce((acc: any, v: any) => {
      acc[v.id] = v.full_name
      return acc
    }, {}) || {}

    // 4. Progress tracking - total dialogue lines vs completed
    const { data: totalDialogueLines } = await supabaseAdmin
      .from('voice_dialogue_lines')
      .select('id, episode_id, episode:voice_episodes(production_id)')

    const { data: completedRecordings } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('dialogue_line_id, status')
      .in('status', ['approved', 'submitted', 'under_review'])

    const completedDialogueIds = new Set(completedRecordings?.map((r: any) => r.dialogue_line_id) || [])
    const progressByProduction = totalDialogueLines?.reduce((acc: any, line: any) => {
      const prodId = line.episode?.production_id
      if (prodId) {
        if (!acc[prodId]) {
          acc[prodId] = { total: 0, completed: 0 }
        }
        acc[prodId].total++
        if (completedDialogueIds.has(line.id)) {
          acc[prodId].completed++
        }
      }
      return acc
    }, {}) || {}

    // 5. Recording duration stats
    const { data: durationStats } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('recording_end_offset')
      .not('recording_end_offset', 'is', null)
      .gte('created_at', startDate || '1970-01-01')
      .lte('created_at', endDate || new Date().toISOString())

    const totalDuration = durationStats?.reduce((acc: number, r: any) => acc + (r.recording_end_offset || 0), 0) || 0

    return NextResponse.json({
      statusCounts,
      productionCounts: Object.entries(productionCounts).map(([id, count]) => ({
        id,
        name: productionMap[id] || 'Unknown',
        count
      })),
      volunteerActivity: Object.entries(volunteerCounts)
        .map(([id, count]) => ({
          id,
          name: volunteerMap[id] || 'Unknown',
          count
        }))
        .sort((a: any, b: any) => b.count - a.count)
        .slice(0, 10), // Top 10 volunteers
      progressByProduction: Object.entries(progressByProduction).map(([id, data]: any) => ({
        id,
        name: productionMap[id] || 'Unknown',
        total: data.total,
        completed: data.completed,
        percentage: data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0
      })),
      totalDuration: Math.round(totalDuration / 60), // Convert to minutes
      totalRecordings: recordingsByStatus?.length || 0
    })
  } catch (error) {
    console.error('Failed to fetch analytics:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}
