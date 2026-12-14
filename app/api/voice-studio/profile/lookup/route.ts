import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, whatsapp_number } = body

    if (!email && !whatsapp_number) {
      return NextResponse.json({ error: 'Please provide email or phone number' }, { status: 400 })
    }

    let query = supabaseAdmin.from('voice_profiles').select('*')

    if (email) {
      query = query.ilike('email', email)
    } else if (whatsapp_number) {
      query = query.ilike('whatsapp_number', whatsapp_number)
    }

    const { data, error } = await query.single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'No registration found with this information' }, { status: 404 })
      }
      throw error
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to lookup profile:', error)
    return NextResponse.json({ error: 'Failed to lookup registration' }, { status: 500 })
  }
}
