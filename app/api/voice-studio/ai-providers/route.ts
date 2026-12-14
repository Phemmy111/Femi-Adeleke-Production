import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

console.log('AI Providers API - Supabase URL:', supabaseUrl ? 'SET' : 'MISSING')
console.log('AI Providers API - Service Key:', supabaseServiceKey ? 'SET' : 'MISSING')

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('AI Providers API - Missing Supabase credentials')
}

const supabase = createClient(supabaseUrl!, supabaseServiceKey!)

// GET - List all providers
export async function GET() {
  try {
    console.log('GET /api/voice-studio/ai-providers - Loading providers')
    const { data, error } = await supabase
      .from('voice_ai_providers')
      .select('*')
      .order('priority', { ascending: true })

    if (error) {
      console.error('GET /api/voice-studio/ai-providers - Supabase error:', error)
      // Check if table doesn't exist
      if (error.code === '42P01') {
        return NextResponse.json(
          { error: 'Table voice_ai_providers does not exist. Please run the database migration.' },
          { status: 500 }
        )
      }
      throw error
    }

    console.log('GET /api/voice-studio/ai-providers - Success, loaded', data?.length || 0, 'providers')
    return NextResponse.json(data || [])
  } catch (error) {
    console.error('GET /api/voice-studio/ai-providers - Error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load providers' },
      { status: 500 }
    )
  }
}

// POST - Create new provider
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('POST /api/voice-studio/ai-providers - Creating provider:', body.display_name)

    const { data, error } = await supabase
      .from('voice_ai_providers')
      .insert(body)
      .select()
      .single()

    if (error) {
      console.error('POST /api/voice-studio/ai-providers - Supabase error:', error)
      throw error
    }

    console.log('POST /api/voice-studio/ai-providers - Success, created provider')
    return NextResponse.json(data)
  } catch (error) {
    console.error('POST /api/voice-studio/ai-providers - Error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create provider' },
      { status: 500 }
    )
  }
}
