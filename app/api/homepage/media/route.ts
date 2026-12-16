import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Fetch homepage media sections
    const { data: mediaData, error } = await supabaseAdmin
      .from('homepage_media')
      .select('*')
      .order('order_index', { ascending: true })

    if (error) {
      console.error('Error fetching homepage media:', error)
      // Return empty sections if table doesn't exist or error occurs
      return NextResponse.json({ sections: [] })
    }

    return NextResponse.json({ sections: mediaData || [] })
  } catch (error) {
    console.error('Homepage media API error:', error)
    // Return empty sections on error to prevent page crash
    return NextResponse.json({ sections: [] })
  }
}
