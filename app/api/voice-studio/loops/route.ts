import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId')
    const search = searchParams.get('search')

    let query = supabase
      .from('voice_loop_library')
      .select(`
        *,
        category:voice_loop_categories(*)
      `)
      .order('created_at', { ascending: false })

    if (categoryId) {
      query = query.eq('category_id', categoryId)
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    const { data, error } = await query

    if (error) throw error

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Error fetching loops:', error)
    return NextResponse.json(
      { error: 'Failed to fetch loops' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const name = formData.get('name') as string
    const description = formData.get('description') as string
    const categoryId = formData.get('categoryId') as string
    const bpm = formData.get('bpm') as string
    const keySignature = formData.get('keySignature') as string
    const tags = formData.get('tags') as string

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    // Upload file to Supabase Storage
    const fileName = `${Date.now()}-${file.name}`
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('voice-loops')
      .upload(fileName, file)

    if (uploadError) throw uploadError

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('voice-loops')
      .getPublicUrl(fileName)

    // Get audio duration (would need audio processing library)
    // For now, we'll require it from the form or set a default
    const duration = parseFloat(formData.get('duration') as string) || 10

    // Parse tags
    const tagsArray = tags ? tags.split(',').map(t => t.trim()) : []

    // Insert loop record
    const { data: loop, error: insertError } = await supabase
      .from('voice_loop_library')
      .insert({
        category_id: categoryId || null,
        name,
        description,
        file_url: publicUrl,
        file_size_bytes: file.size,
        duration_seconds: duration,
        bpm: bpm ? parseInt(bpm) : null,
        key_signature: keySignature || null,
        tags: tagsArray,
      })
      .select()
      .single()

    if (insertError) throw insertError

    return NextResponse.json(loop)
  } catch (error) {
    console.error('Error creating loop:', error)
    return NextResponse.json(
      { error: 'Failed to create loop' },
      { status: 500 }
    )
  }
}
