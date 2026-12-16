import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'SET' : 'MISSING')
    console.log('Service Key:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SET' : 'MISSING')

    const { data, error } = await supabaseAdmin
      .from('admins')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to fetch admins:', error)
    return NextResponse.json({ error: 'Failed to fetch admins' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, currentAdminEmail } = body

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    // Check if current user is superadmin
    const { data: currentAdmin } = await supabaseAdmin
      .from('admins')
      .select('role')
      .eq('email', currentAdminEmail)
      .single()

    if (!currentAdmin || currentAdmin.role !== 'superadmin') {
      return NextResponse.json({ error: 'Only superadmins can add admins' }, { status: 403 })
    }

    const { data, error } = await supabaseAdmin
      .from('admins')
      .insert({ email, is_active: true, role: 'admin' })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to add admin:', error)
    return NextResponse.json({ error: 'Failed to add admin' }, { status: 500 })
  }
}
