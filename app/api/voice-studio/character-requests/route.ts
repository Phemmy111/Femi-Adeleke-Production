import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { character_id, volunteer_id, request_message } = body

    console.log('Character request received:', { character_id, volunteer_id, request_message })
    console.log('Supabase Admin URL:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Set' : 'MISSING')

    const { data, error } = await supabaseAdmin
      .from('voice_character_requests')
      .insert({
        character_id,
        volunteer_id,
        status: 'pending',
        request_message,
      })
      .select()
      .single()

    console.log('Insert result:', { data, error })

    if (error) {
      console.error('Error creating character request:', error)
      return NextResponse.json(
        { message: 'Failed to submit request', error: error.message, details: error },
        { status: 500 }
      )
    }

    return NextResponse.json({ data, message: 'Request submitted successfully' })
  } catch (error) {
    console.error('Character request error:', error)
    return NextResponse.json(
      { message: 'Internal server error', error: String(error) },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const volunteer_id = searchParams.get('volunteer_id')

    console.log('Fetching character requests for volunteer:', volunteer_id)

    let query = supabaseAdmin
      .from('voice_character_requests')
      .select('*, character:voice_characters(*, production:voice_productions(*)), volunteer:voice_profiles(*)')

    if (volunteer_id) {
      query = query.eq('volunteer_id', volunteer_id)
    }

    const { data, error } = await query.order('requested_at', { ascending: false })

    console.log('Fetch result:', { data, error })

    if (error) {
      console.error('Error fetching character requests:', error)
      return NextResponse.json(
        { message: 'Failed to fetch requests', error: error.message, details: error },
        { status: 500 }
      )
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('Character requests fetch error:', error)
    return NextResponse.json(
      { message: 'Internal server error', error: String(error) },
      { status: 500 }
    )
  }
}
