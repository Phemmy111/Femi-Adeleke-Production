import { NextResponse } from 'next/server'
import { supabase, supabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Test anon client
    const { data: anonData, error: anonError } = await supabase
      .from('media_sliders')
      .select('count')
      .limit(1)

    // Test admin client
    const { data: adminData, error: adminError } = await supabaseAdmin
      .from('media_sliders')
      .select('count')
      .limit(1)

    return NextResponse.json({
      status: 'ok',
      anonClient: {
        success: !anonError,
        error: anonError?.message || null,
        count: anonData?.[0]?.count || null
      },
      adminClient: {
        success: !adminError,
        error: adminError?.message || null,
        count: adminData?.[0]?.count || null
      },
      environment: {
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'SET' : 'MISSING',
        supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'SET' : 'MISSING',
        serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SET' : 'MISSING'
      }
    })
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      error: (error as Error).message
    }, { status: 500 })
  }
}
