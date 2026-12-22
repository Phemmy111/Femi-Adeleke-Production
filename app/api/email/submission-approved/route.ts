import { NextRequest, NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email'
import { generateSubmissionApprovedEmail } from '@/lib/email-templates'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { submissionId } = body

    if (!submissionId) {
      return NextResponse.json({ error: 'submissionId is required' }, { status: 400 })
    }

    // Fetch submission with related data
    const { data: submission, error } = await supabase
      .from('voice_recording_takes')
      .select(`
        *,
        dialogue_line:voice_dialogue_lines(
          *,
          character:voice_characters(*),
          episode:voice_episodes(
            *,
            production:voice_productions(*)
          )
        ),
        volunteer:voice_profiles(*)
      `)
      .eq('id', submissionId)
      .single()

    if (error || !submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
    }

    const volunteer = submission.volunteer
    const dialogueLine = submission.dialogue_line
    const character = dialogueLine?.character
    const episode = dialogueLine?.episode
    const production = episode?.production

    if (!volunteer?.email) {
      return NextResponse.json({ error: 'Volunteer email not found' }, { status: 400 })
    }

    // Generate email HTML
    const html = generateSubmissionApprovedEmail({
      volunteerName: volunteer.full_name,
      characterName: character?.name || 'Unknown',
      productionTitle: production?.title || 'Unknown',
      episodeTitle: episode?.title || 'Unknown',
      yorubaDialogue: dialogueLine?.yoruba_dialogue || '',
      englishInterpretation: dialogueLine?.english_interpretation || '',
      adminComments: submission.admin_review_comments || undefined,
    })

    // Send email
    const result = await sendEmail({
      to: volunteer.email,
      subject: `🎉 Recording Approved - ${character?.name} - ${production?.title}`,
      html,
    })

    if (!result.success) {
      return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
    }

    return NextResponse.json({ success: true, messageId: result.messageId })
  } catch (error) {
    console.error('Email error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
