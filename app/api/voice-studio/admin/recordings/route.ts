import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  try {
    // Fetch all recordings with dialogue, character, and volunteer info
    const { data, error } = await supabaseAdmin
      .from('voice_recording_takes')
      .select(`
        *,
        dialogue_line:voice_dialogue_lines(
          yoruba_dialogue,
          english_interpretation,
          character:voice_characters(name)
        ),
        volunteer:voice_profiles(
          full_name,
          email,
          whatsapp_number
        )
      `)
      .order('submitted_at', { ascending: false })

    if (error) throw error
    return NextResponse.json({ recordings: data || [] })
  } catch (error) {
    console.error('Failed to fetch recordings:', error)
    return NextResponse.json({ error: 'Failed to fetch recordings' }, { status: 500 })
  }
}
