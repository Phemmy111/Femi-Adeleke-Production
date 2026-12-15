import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

// GET active featured production
export async function GET(request: NextRequest) {
  try {
    const { data: production, error } = await supabaseAdmin
      .from('featured_productions')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (error || !production) {
      return NextResponse.json({ production: null })
    }

    return NextResponse.json({ production })
  } catch (error) {
    console.error('Featured production GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
