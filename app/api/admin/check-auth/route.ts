import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { userId, email } = await req.json()

    console.log('Check-auth received:', { userId, email })

    if (!userId || !email) {
      console.log('Missing userId or email')
      return NextResponse.json({ isAdmin: false }, { status: 401 })
    }

    // Temporary fallback for initial admin
    if (email === 'femiadeleke2020@gmail.com') {
      console.log('Admin fallback triggered for:', email)
      return NextResponse.json({ isAdmin: true })
    }

    // Check if user is admin by email or clerk_user_id
    const { data: adminData, error } = await supabase
      .from('admins')
      .select('*')
      .or(`email.eq.${email},clerk_user_id.eq.${userId}`)
      .eq('is_active', true)
      .single()

    console.log('Supabase admin check result:', { adminData, error })

    // If admin found by email but no clerk_user_id, update it
    if (adminData && !adminData.clerk_user_id) {
      await supabase
        .from('admins')
        .update({ clerk_user_id: userId })
        .eq('id', adminData.id)
    }

    const isAdmin = !!adminData
    console.log('Final isAdmin decision:', isAdmin)

    return NextResponse.json({ isAdmin })
  } catch (error) {
    console.error('Auth check error:', error)
    return NextResponse.json({ isAdmin: false }, { status: 500 })
  }
}
