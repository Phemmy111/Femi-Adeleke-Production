import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const clerkUserId = searchParams.get('userId')

    if (!clerkUserId) {
      return NextResponse.json({ error: 'userId required' }, { status: 400 })
    }

    // Look up volunteer profile by Clerk user ID
    const { data: volunteerProfile, error: profileError } = await supabaseAdmin
      .from('voice_profiles')
      .select('id')
      .eq('clerk_user_id', clerkUserId)
      .single()

    if (profileError || !volunteerProfile) {
      return NextResponse.json({ recordings: [] })
    }

    const volunteerId = volunteerProfile.id

    // Fetch recordings with dialogue and character info
    const { data, error } = await supabaseAdmin
      .from('voice_recording_takes')
      .select(`
        *,
        dialogue_line:voice_dialogue_lines(
          yoruba_dialogue,
          english_interpretation,
          character:voice_characters(name)
        )
      `)
      .eq('volunteer_id', volunteerId)
      .order('submitted_at', { ascending: false })

    if (error) throw error
    return NextResponse.json({ recordings: data || [] })
  } catch (error) {
    console.error('Failed to fetch recordings:', error)
    return NextResponse.json({ error: 'Failed to fetch recordings' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const audio = formData.get('audio') as File
    const dialogueLineId = formData.get('dialogue_line_id') as string
    const clerkUserId = formData.get('volunteer_id') as string
    const duration = parseFloat(formData.get('duration') as string)
    const referenceVideoClipId = formData.get('reference_video_clip_id') as string | null

    if (!audio) {
      return NextResponse.json({ error: 'Audio file required' }, { status: 400 })
    }

    // Look up volunteer profile by Clerk user ID to get the actual UUID
    const { data: volunteerProfile, error: profileError } = await supabaseAdmin
      .from('voice_profiles')
      .select('id')
      .eq('clerk_user_id', clerkUserId)
      .single()

    if (profileError || !volunteerProfile) {
      console.error('Volunteer profile not found for clerk_user_id:', clerkUserId)
      return NextResponse.json({ error: 'Volunteer profile not found' }, { status: 404 })
    }

    const volunteerId = volunteerProfile.id

    // Get current max version for this dialogue line
    const { data: existingTakes } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('version_number')
      .eq('dialogue_line_id', dialogueLineId)
      .order('version_number', { ascending: false })
      .limit(1)

    const nextVersion = (existingTakes?.[0]?.version_number || 0) + 1

    // Upload audio to Supabase Storage
    const fileName = `${dialogueLineId}/${volunteerId}_v${nextVersion}_${Date.now()}.webm`
    const { data: uploadData, error: uploadError } = await supabaseAdmin
      .storage
      .from('voice-recordings')
      .upload(fileName, audio, {
        contentType: audio.type || 'audio/webm',
        upsert: true,
      })

    if (uploadError) {
      console.error('Failed to upload audio:', uploadError)
      return NextResponse.json({ error: 'Failed to upload audio' }, { status: 500 })
    }

    // Get public URL for the uploaded file
    const { data: urlData } = supabaseAdmin
      .storage
      .from('voice-recordings')
      .getPublicUrl(fileName)

    const audioUrl = urlData.publicUrl

    // Save recording metadata with audio URL and reference video
    const { data, error } = await supabaseAdmin
      .from('voice_recording_takes')
      .insert({
        dialogue_line_id: dialogueLineId,
        volunteer_id: volunteerId,
        version_number: nextVersion,
        status: 'draft',
        recording_start_offset: 0,
        recording_end_offset: duration,
        original_file_path: audioUrl,
        reference_video_clip_id: referenceVideoClipId || null,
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
