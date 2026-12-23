import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('voice_auphonic_keys')
      .select('id, label, api_key, is_active, priority, last_error, last_used_at, created_at')
      .order('priority', { ascending: true })
      .order('created_at', { ascending: true })

    if (error) throw error

    const masked = (data || []).map((k) => ({
      ...k,
      api_key_masked:
        k.api_key.length > 8
          ? `${k.api_key.slice(0, 4)}...${k.api_key.slice(-4)}`
          : '****',
    }))

    return NextResponse.json({ keys: masked })
  } catch (error: any) {
    console.error('Failed to fetch Auphonic keys:', error)
    return NextResponse.json({ error: error?.message || 'Failed to fetch keys' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { label, api_key, priority } = await req.json()
    if (!label || !api_key) {
      return NextResponse.json({ error: 'label and api_key are required' }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from('voice_auphonic_keys')
      .insert({
        label: label.trim(),
        api_key: api_key.trim(),
        priority: Number(priority) || 1,
        is_active: true,
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ key: data })
  } catch (error: any) {
    console.error('Failed to add Auphonic key:', error)
    return NextResponse.json({ error: error?.message || 'Failed to add key' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, is_active, priority, label } = await req.json()
    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 })
    }

    const updates: Record<string, any> = {}
    if (typeof is_active === 'boolean') updates.is_active = is_active
    if (priority !== undefined) updates.priority = Number(priority)
    if (label !== undefined) updates.label = label.trim()

    const { data, error } = await supabaseAdmin
      .from('voice_auphonic_keys')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ key: data })
  } catch (error: any) {
    console.error('Failed to update Auphonic key:', error)
    return NextResponse.json({ error: error?.message || 'Failed to update key' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 })
    }

    const { error } = await supabaseAdmin
      .from('voice_auphonic_keys')
      .delete()
      .eq('id', id)

    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Failed to delete Auphonic key:', error)
    return NextResponse.json({ error: error?.message || 'Failed to delete key' }, { status: 500 })
  }
}
