import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { sendEmail } from '@/lib/email'
import { generateNewVolunteerEmail } from '@/lib/email-templates'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')
    console.log('Profile check - userId:', userId)

    if (!userId) {
      return NextResponse.json({ hasProfile: false })
    }

    const { data, error } = await supabaseAdmin
      .from('voice_profiles')
      .select('*')
      .eq('clerk_user_id', userId)
      .single()

    console.log('Profile check result:', { hasProfile: !!data, data, error })
    return NextResponse.json({ hasProfile: !!data, profile: data })
  } catch (error) {
    console.error('Profile check error:', error)
    return NextResponse.json({ hasProfile: false })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    console.log('Creating profile with data:', body)

    const { data, error } = await supabaseAdmin
      .from('voice_profiles')
      .insert({
        ...body,
        status: 'pending',
      })
      .select()
      .single()

    if (error) {
      console.error('Profile creation error:', error)
      throw error
    }

    // Notify all active admins about the new volunteer registration
    try {
      const { data: admins } = await supabaseAdmin
        .from('admins')
        .select('email')
        .eq('is_active', true)

      if (admins && admins.length > 0) {
        const html = generateNewVolunteerEmail({
          volunteerName: data.full_name || body.full_name || 'New Volunteer',
          email: data.email || body.email,
          whatsappNumber: data.whatsapp_number || body.whatsapp_number,
          gender: data.gender || body.gender,
          voiceType: data.voice_type || body.voice_type,
          experience: data.experience || body.experience,
          registeredAt: data.created_at || new Date().toISOString(),
          baseUrl: req.nextUrl.origin,
        })

        await Promise.allSettled(
          admins.map((admin) =>
            sendEmail({
              to: admin.email,
              subject: `🎭 New Volunteer Application - ${data.full_name || 'New Applicant'}`,
              html,
            })
          )
        )
      }
    } catch (emailErr) {
      console.error('Failed to send new volunteer notification:', emailErr)
    }

    console.log('Profile created successfully:', data)
    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to create profile:', error)
    return NextResponse.json({ error: 'Failed to create profile' }, { status: 500 })
  }
}
