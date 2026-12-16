import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    // Get productions count
    const { count: productionsCount } = await supabaseAdmin
      .from('voice_productions')
      .select('*', { count: 'exact', head: true })

    // Get volunteers count
    const { count: volunteersCount } = await supabaseAdmin
      .from('voice_profiles')
      .select('*', { count: 'exact', head: true })

    // Get recordings this month
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const { count: recordingsCount } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', firstDayOfMonth.toISOString())

    // Get pending submissions (status = 'submitted')
    const { count: submissionsCount } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'submitted')

    return NextResponse.json({
      productions: productionsCount || 0,
      volunteers: volunteersCount || 0,
      recordings: recordingsCount || 0,
      submissions: submissionsCount || 0,
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    )
  }
}
