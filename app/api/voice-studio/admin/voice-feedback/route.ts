import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const audio = formData.get('audio') as File | null
    const submissionId = formData.get('submission_id') as string | null

    if (!audio || audio.size === 0) {
      return NextResponse.json({ error: 'Audio file is required' }, { status: 400 })
    }

    if (!submissionId) {
      return NextResponse.json({ error: 'submission_id is required' }, { status: 400 })
    }

    const fileName = `admin-feedback/feedback_${submissionId}_${Date.now()}.webm`

    const { error: uploadError } = await supabaseAdmin.storage
      .from('voice-recordings')
      .upload(fileName, audio, {
        contentType: audio.type || 'audio/webm',
        upsert: true,
      })

    if (uploadError) {
      console.error('Failed to upload voice feedback:', uploadError)
      return NextResponse.json(
        { error: `Failed to upload voice feedback: ${uploadError.message}` },
        { status: 500 }
      )
    }

    const { data: urlData } = supabaseAdmin.storage
      .from('voice-recordings')
      .getPublicUrl(fileName)

    const publicUrl = urlData.publicUrl

    const { error: updateError } = await supabaseAdmin
      .from('voice_recording_takes')
      .update({ admin_voice_feedback_url: publicUrl })
      .eq('id', submissionId)

    if (updateError) {
      console.error('Failed to save voice feedback URL:', updateError)
      return NextResponse.json(
        { error: `Failed to save voice feedback: ${updateError.message}` },
        { status: 500 }
      )
    }

    return NextResponse.json({ admin_voice_feedback_url: publicUrl })
  } catch (error) {
    console.error('Error uploading voice feedback:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
