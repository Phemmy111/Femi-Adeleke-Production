import { NextRequest, NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email'
import { generateNewSubmissionEmail } from '@/lib/email-templates'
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

    // Fetch all admins to notify
    const { data: admins } = await supabase
      .from('admins')
      .select('email')
      .eq('is_active', true)

    if (!admins || admins.length === 0) {
      return NextResponse.json({ error: 'No active admins found' }, { status: 400 })
    }

    // Generate email HTML
    const html = generateNewSubmissionEmail({
      adminName: 'Admin',
      volunteerName: volunteer.full_name,
      characterName: character?.name || 'Unknown',
      productionTitle: production?.title || 'Unknown',
      episodeTitle: episode?.title || 'Unknown',
      yorubaDialogue: dialogueLine?.yoruba_dialogue || '',
      submittedAt: submission.submitted_at || submission.created_at,
    })

    // Send email to all admins
    const results = await Promise.all(
      admins.map((admin) =>
        sendEmail({
          to: admin.email,
          subject: `🎤 New Submission - ${volunteer.full_name} - ${character?.name}`,
          html,
        })
      )
    )

    const failures = results.filter((r) => !r.success)
    if (failures.length > 0) {
      console.error('Failed to send some emails:', failures)
      return NextResponse.json(
        { error: `Failed to send ${failures.length} of ${results.length} emails` },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, sentCount: results.length })
  } catch (error) {
    console.error('Email error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
