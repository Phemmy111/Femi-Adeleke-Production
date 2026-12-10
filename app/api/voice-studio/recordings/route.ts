import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const audio = formData.get('audio') as File
    const dialogueLineId = formData.get('dialogue_line_id') as string
    const volunteerId = formData.get('volunteer_id') as string
    const duration = parseFloat(formData.get('duration') as string)

    // Get current max version for this dialogue line
    const { data: existingTakes } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('version_number')
      .eq('dialogue_line_id', dialogueLineId)
      .order('version_number', { ascending: false })
      .limit(1)

    const nextVersion = (existingTakes?.[0]?.version_number || 0) + 1

    // In a real implementation, you would upload the audio to Supabase Storage here
    // For now, we'll just store metadata
    const { data, error } = await supabaseAdmin
      .from('voice_recording_takes')
      .insert({
        dialogue_line_id: dialogueLineId,
        volunteer_id: volunteerId,
        version_number: nextVersion,
        status: 'draft',
        recording_start_offset: 0,
        recording_end_offset: duration,
        submitted_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to save recording:', error)
    return NextResponse.json({ error: 'Failed to save recording' }, { status: 500 })
  }
}
