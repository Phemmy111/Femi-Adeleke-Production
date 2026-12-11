import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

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

    console.log('Profile created successfully:', data)
    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to create profile:', error)
    return NextResponse.json({ error: 'Failed to create profile' }, { status: 500 })
  }
}
