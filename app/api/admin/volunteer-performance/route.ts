import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const volunteerId = searchParams.get('volunteerId')

    if (volunteerId) {
      // Get single volunteer stats
      const { data: stats, error } = await supabaseAdmin
        .from('voice_volunteer_stats')
        .select('*')
        .eq('volunteer_id', volunteerId)
        .single()

      if (error && error.code !== 'PGRST116') throw error

      return NextResponse.json({ stats: stats || null })
    }

    // Get leaderboard (top 20 volunteers by approval rate)
    const { data: leaderboard, error: leaderboardError } = await supabaseAdmin
      .from('voice_volunteer_stats')
      .select(`
        *,
        volunteer:voice_profiles(full_name, email, avatar_url)
      `)
      .order('approval_rate', { ascending: false })
      .limit(20)

    if (leaderboardError) throw leaderboardError

    // Get volunteer achievements
    const { data: achievements, error: achievementsError } = await supabaseAdmin
      .from('voice_volunteer_achievements')
      .select(`
        *,
        volunteer:voice_profiles(full_name)
      `)
      .order('earned_at', { ascending: false })
      .limit(50)

    if (achievementsError) throw achievementsError

    return NextResponse.json({
      leaderboard: leaderboard || [],
      achievements: achievements || []
    })
  } catch (error) {
    console.error('Failed to fetch volunteer performance:', error)
    return NextResponse.json({ error: 'Failed to fetch volunteer performance' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { volunteerId } = await req.json()

    if (!volunteerId) {
      return NextResponse.json({ error: 'Volunteer ID required' }, { status: 400 })
    }

    // Calculate stats from recordings
    const { data: recordings, error: recordingsError } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('status, recording_end_offset, audio_quality_score')
      .eq('volunteer_id', volunteerId)

    if (recordingsError) throw recordingsError

    const totalRecordings = recordings?.length || 0
    const approvedRecordings = recordings?.filter(r => r.status === 'approved').length || 0
    const rejectedRecordings = recordings?.filter(r => r.status === 'rejected').length || 0
    const approvalRate = totalRecordings > 0 ? (approvedRecordings / totalRecordings) * 100 : 0
    const totalDuration = recordings?.reduce((sum, r) => sum + (r.recording_end_offset || 0), 0) || 0
    const avgQuality = recordings?.length > 0
      ? recordings.reduce((sum, r) => sum + (r.audio_quality_score || 0), 0) / recordings.length
      : null

    // Check for achievements
    const achievementsToGrant = []
    if (totalRecordings >= 10) achievementsToGrant.push({ type: 'recordings', name: 'First Steps', description: 'Completed 10 recordings' })
    if (totalRecordings >= 50) achievementsToGrant.push({ type: 'recordings', name: 'Voice Artist', description: 'Completed 50 recordings' })
    if (totalRecordings >= 100) achievementsToGrant.push({ type: 'recordings', name: 'Veteran Voice', description: 'Completed 100 recordings' })
    if (approvalRate >= 90) achievementsToGrant.push({ type: 'quality', name: 'Perfect Pitch', description: '90%+ approval rate' })
    if (approvalRate >= 95) achievementsToGrant.push({ type: 'quality', name: 'Voice Master', description: '95%+ approval rate' })

    // Grant new achievements
    for (const achievement of achievementsToGrant) {
      const { data: existing } = await supabaseAdmin
        .from('voice_volunteer_achievements')
        .select('id')
        .eq('volunteer_id', volunteerId)
        .eq('achievement_name', achievement.name)
        .single()

      if (!existing) {
        await supabaseAdmin
          .from('voice_volunteer_achievements')
          .insert({
            volunteer_id: volunteerId,
            achievement_type: achievement.type,
            achievement_name: achievement.name,
            achievement_description: achievement.description
          })
      }
    }

    // Update or insert stats
    const { data: existingStats } = await supabaseAdmin
      .from('voice_volunteer_stats')
      .select('id')
      .eq('volunteer_id', volunteerId)
      .single()

    const statsData = {
      volunteer_id: volunteerId,
      total_recordings: totalRecordings,
      approved_recordings: approvedRecordings,
      rejected_recordings: rejectedRecordings,
      approval_rate: approvalRate,
      total_recording_duration: totalDuration,
      average_quality_score: avgQuality,
      last_activity: new Date().toISOString()
    }

    let result
    if (existingStats) {
      result = await supabaseAdmin
        .from('voice_volunteer_stats')
        .update(statsData)
        .eq('id', existingStats.id)
    } else {
      result = await supabaseAdmin
        .from('voice_volunteer_stats')
        .insert(statsData)
    }

    return NextResponse.json({
      success: true,
      stats: statsData,
      newAchievements: achievementsToGrant
    })
  } catch (error) {
    console.error('Failed to update volunteer stats:', error)
    return NextResponse.json({ error: 'Failed to update volunteer stats' }, { status: 500 })
  }
}
