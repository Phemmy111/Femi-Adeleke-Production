import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json()
    
    if (!userId) {
      return NextResponse.json({ isAdmin: false }, { status: 401 })
    }

    const { data: adminData } = await supabase
      .from('admins')
      .select('*')
      .eq('clerk_user_id', userId)
      .eq('is_active', true)
      .single()

    return NextResponse.json({ isAdmin: !!adminData })
  } catch (error) {
    console.error('Auth check error:', error)
    return NextResponse.json({ isAdmin: false }, { status: 500 })
  }
}
