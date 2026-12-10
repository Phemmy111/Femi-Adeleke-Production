import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    console.log('Fetching productions...')
    console.log('Supabase URL exists:', !!process.env.NEXT_PUBLIC_SUPABASE_URL)
    console.log('Service key exists:', !!process.env.SUPABASE_SERVICE_ROLE_KEY)

    const { data, error } = await supabaseAdmin
      .from('voice_productions')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error:', error)
      throw error
    }
    console.log('Productions fetched:', data?.length || 0)
    console.log('Production data:', JSON.stringify(data, null, 2))
    return NextResponse.json(data || [])
  } catch (error: any) {
    console.error('Failed to fetch productions:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Failed to fetch productions' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { data, error } = await supabaseAdmin
      .from('voice_productions')
      .insert(body)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to create production:', error)
    return NextResponse.json({ error: 'Failed to create production' }, { status: 500 })
  }
}
