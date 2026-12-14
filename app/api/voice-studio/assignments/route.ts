import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  try {
    const { data, error } = await supabaseAdmin
      .from('voice_character_assignments')
      .select(`
        *,
        character:voice_characters(name, description),
        volunteer:voice_profiles(full_name, email)
      `)
      .order('created_at', { ascending: false })

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to fetch assignments:', error)
    return NextResponse.json({ error: 'Failed to fetch assignments' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    console.log('Creating assignment with data:', body)

    const { data, error } = await supabaseAdmin
      .from('voice_character_assignments')
      .insert(body)
      .select()
      .single()

    if (error) {
      console.error('Assignment creation error:', error)
      throw error
    }

    console.log('Assignment created successfully:', data)
    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to create assignment:', error)
    return NextResponse.json({ error: 'Failed to create assignment' }, { status: 500 })
  }
}
