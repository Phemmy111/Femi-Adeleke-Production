import { NextRequest, NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email'
import { generateSubmissionRejectedEmail } from '@/lib/email-templates'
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

    if (!submission.admin_review_comments) {
      return NextResponse.json({ error: 'Admin comments are required for rejection email' }, { status: 400 })
    }

    // Generate email HTML
    const html = generateSubmissionRejectedEmail({
      volunteerName: volunteer.full_name,
      characterName: character?.name || 'Unknown',
      productionTitle: production?.title || 'Unknown',
      episodeTitle: episode?.title || 'Unknown',
      yorubaDialogue: dialogueLine?.yoruba_dialogue || '',
      adminComments: submission.admin_review_comments,
      voiceFeedbackUrl: submission.admin_voice_feedback_url || undefined,
    })

    // Send email
    const result = await sendEmail({
      to: volunteer.email,
      subject: `📝 Recording Feedback - ${character?.name} - ${production?.title}`,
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
