import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { recordingIds, format } = await req.json()

    if (!recordingIds || !Array.isArray(recordingIds) || recordingIds.length === 0) {
      return NextResponse.json({ error: 'Recording IDs required' }, { status: 400 })
    }

    // Fetch recordings with metadata
    const { data: recordings, error } = await supabaseAdmin
      .from('voice_recording_takes')
      .select(`
        *,
        dialogue_line:voice_dialogue_lines(
          yoruba_dialogue,
          english_interpretation,
          character:voice_characters(name),
          scene:voice_scenes(name, scene_number),
          episode:voice_episodes(title, episode_number),
          production:voice_productions(title)
        ),
        volunteer:voice_profiles(full_name)
      `)
      .in('id', recordingIds)

    if (error) throw error

    if (!recordings || recordings.length === 0) {
      return NextResponse.json({ error: 'No recordings found' }, { status: 404 })
    }

    // Generate export data
    const exportData = recordings.map((rec: any) => ({
      production: rec.dialogue_line?.production?.title || 'Unknown',
      episode: `${rec.dialogue_line?.episode?.episode_number || '?'} - ${rec.dialogue_line?.episode?.title || 'Unknown'}`,
      scene: `Scene ${rec.dialogue_line?.scene?.scene_number || '?'} - ${rec.dialogue_line?.scene?.name || 'Unknown'}`,
      character: rec.dialogue_line?.character?.name || 'Unknown',
      dialogue: rec.dialogue_line?.yoruba_dialogue || '',
      english: rec.dialogue_line?.english_interpretation || '',
      volunteer: rec.volunteer?.full_name || 'Unknown',
      status: rec.status,
      audio_url: rec.original_file_path || rec.extracted_file_path,
      duration: rec.recording_end_offset || 0,
      submitted_at: rec.submitted_at || rec.created_at,
    }))

    return NextResponse.json({
      success: true,
      exportData,
      count: exportData.length
    })
  } catch (error) {
    console.error('Failed to export recordings:', error)
    return NextResponse.json({ error: 'Failed to export recordings' }, { status: 500 })
  }
}
