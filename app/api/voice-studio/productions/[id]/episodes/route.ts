import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    console.log('Fetching episodes for production:', resolvedParams.id)
    const { data, error } = await supabaseAdmin
      .from('voice_episodes')
      .select('*')
      .eq('production_id', resolvedParams.id)
      .order('episode_number', { ascending: true })

    if (error) {
      console.error('Supabase error:', error)
      throw error
    }
    console.log('Episodes fetched:', data?.length || 0)
    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Failed to fetch episodes:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Failed to fetch episodes' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    console.log('Creating episode for production:', resolvedParams.id)
    const body = await req.json()
    console.log('Episode data:', body)

    const { data, error } = await supabaseAdmin
      .from('voice_episodes')
      .insert({ ...body, production_id: resolvedParams.id })
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      throw error
    }
    console.log('Episode created successfully:', data)
    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Failed to create episode:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Failed to create episode' }, { status: 500 })
  }
}
