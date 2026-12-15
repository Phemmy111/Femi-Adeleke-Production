import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('voice_live_rehearsals')
      .select('*')
      .order('scheduled_at', { ascending: true })

    if (error) throw error
    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Error fetching rehearsals:', error)
    return NextResponse.json({ error: 'Failed to fetch rehearsals' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // Get admin email from header or use a default
    const adminEmail = req.headers.get('x-admin-email') || 'admin@femiadeleke.com'

    const { data, error } = await supabaseAdmin
      .from('voice_live_rehearsals')
      .insert({
        ...body,
        created_by: adminEmail,
        status: 'scheduled',
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      throw error
    }
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error creating rehearsal:', error)
    return NextResponse.json({ error: 'Failed to create rehearsal' }, { status: 500 })
  }
}
