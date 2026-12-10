import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    console.log('Fetching production:', resolvedParams.id)
    const { data, error } = await supabaseAdmin
      .from('voice_productions')
      .select('*')
      .eq('id', resolvedParams.id)
      .single()

    if (error) {
      console.error('Supabase error:', error)
      throw error
    }
    console.log('Production fetched:', data?.title)
    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Failed to fetch production:', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Failed to fetch production' }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    const body = await req.json()
    const { data, error } = await supabaseAdmin
      .from('voice_productions')
      .update(body)
      .eq('id', resolvedParams.id)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to update production:', error)
    return NextResponse.json({ error: 'Failed to update production' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    const { error } = await supabaseAdmin
      .from('voice_productions')
      .delete()
      .eq('id', resolvedParams.id)

    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete production:', error)
    return NextResponse.json({ error: 'Failed to delete production' }, { status: 500 })
  }
}
