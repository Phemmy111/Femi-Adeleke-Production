import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { auth } from '@clerk/nextjs/server'

export const dynamic = 'force-dynamic'

// POST add item to slider
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is admin
    const { data: admin } = await supabase
      .from('admins')
      .select('*')
      .eq('clerk_user_id', userId)
      .single()

    // Temporary fallback for initial admin email
    if (!admin) {
      const { data: adminByEmail } = await supabase
        .from('admins')
        .select('*')
        .eq('email', 'femiadeleke2020@gmail.com')
        .single()
      
      if (adminByEmail) {
        // Update clerk_user_id for future requests
        await supabase
          .from('admins')
          .update({ clerk_user_id: userId })
          .eq('id', adminByEmail.id)
      } else {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const altText = formData.get('altText') as string

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File too large (max 50MB)' }, { status: 400 })
    }

    // Determine media type
    const mediaType = file.type.startsWith('video') ? 'video' : 'image'

    // Upload to Supabase Storage
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
    const filePath = `sliders/${fileName}`

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('homepage-media')
      .upload(filePath, file)

    if (uploadError) {
      console.error('Upload error:', uploadError)
      return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
    }

    // Get current max order index
    const { data: maxOrder } = await supabase
      .from('media_slider_items')
      .select('order_index')
      .eq('slider_id', params.id)
      .order('order_index', { ascending: false })
      .limit(1)
      .single()

    const nextOrderIndex = maxOrder ? maxOrder.order_index + 1 : 0

    // Save to database
    const { data: item, error: dbError } = await supabase
      .from('media_slider_items')
      .insert({
        slider_id: params.id,
        media_type: mediaType,
        file_path: filePath,
        file_name: file.name,
        order_index: nextOrderIndex,
        alt_text: altText || null,
      })
      .select()
      .single()

    if (dbError) {
      console.error('Database error:', dbError)
      return NextResponse.json({ error: 'Failed to save slider item' }, { status: 500 })
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('homepage-media')
      .getPublicUrl(filePath)

    return NextResponse.json({ 
      item: {
        ...item,
        url: urlData.publicUrl
      }
    })
  } catch (error) {
    console.error('Slider item POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
