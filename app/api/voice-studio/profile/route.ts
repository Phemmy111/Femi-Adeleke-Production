import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { auth } from '@clerk/nextjs/server'

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ hasProfile: false })
    }

    const { data } = await supabaseAdmin
      .from('voice_profiles')
      .select('*')
      .eq('clerk_user_id', userId)
      .single()

    return NextResponse.json({ hasProfile: !!data, profile: data })
  } catch (error) {
    return NextResponse.json({ hasProfile: false })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { data, error } = await supabaseAdmin
      .from('voice_profiles')
      .insert({
        ...body,
        status: 'pending',
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to create profile:', error)
    return NextResponse.json({ error: 'Failed to create profile' }, { status: 500 })
  }
}
