import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { userId, email } = await req.json()

    if (!userId || !email) {
      return NextResponse.json({ isAdmin: false }, { status: 401 })
    }

    // Temporary fallback for initial admin
    if (email === 'femiadeleke2020@gmail.com') {
      return NextResponse.json({ isAdmin: true })
    }

    // Check if user is admin by email or clerk_user_id
    const { data: adminData } = await supabase
      .from('admins')
      .select('*')
      .or(`email.eq.${email},clerk_user_id.eq.${userId}`)
      .eq('is_active', true)
      .single()

    // If admin found by email but no clerk_user_id, update it
    if (adminData && !adminData.clerk_user_id) {
      await supabase
        .from('admins')
        .update({ clerk_user_id: userId })
        .eq('id', adminData.id)
    }

    return NextResponse.json({ isAdmin: !!adminData })
  } catch (error) {
    console.error('Auth check error:', error)
    return NextResponse.json({ isAdmin: false }, { status: 500 })
  }
}
