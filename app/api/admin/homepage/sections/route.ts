import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { auth } from '@clerk/nextjs/server'

export const dynamic = 'force-dynamic'

// GET all section configurations
export async function GET(request: NextRequest) {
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

    if (!admin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { data: sections, error } = await supabase
      .from('homepage_sections')
      .select(`
        *,
        homepage_media_library (
          id,
          file_name,
          media_type,
          file_path,
          thumbnail_path,
          alt_text
        )
      `)
      .order('section_key')

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Get public URLs for media
    const sectionsWithUrls = await Promise.all(
      sections.map(async (section: any) => {
        if (section.homepage_media_library) {
          const { data: urlData } = supabase.storage
            .from('homepage-media')
            .getPublicUrl(section.homepage_media_library.file_path)
          
          return {
            ...section,
            homepage_media_library: {
              ...section.homepage_media_library,
              url: urlData.publicUrl
            }
          }
        }
        return section
      })
    )

    return NextResponse.json({ sections: sectionsWithUrls })
  } catch (error) {
    console.error('Sections GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH update section configuration
export async function PATCH(request: NextRequest) {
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

    if (!admin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { section_key, media_type, media_library_id, display_settings, is_published } = body

    if (!section_key) {
      return NextResponse.json({ error: 'section_key is required' }, { status: 400 })
    }

    const updateData: any = {
      media_type,
      display_settings,
      is_published,
    }

    if (media_library_id) {
      updateData.media_library_id = media_library_id
    } else {
      updateData.media_library_id = null
    }

    const { data: section, error } = await supabase
      .from('homepage_sections')
      .update(updateData)
      .eq('section_key', section_key)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Get media URL if available
    if (section.media_library_id) {
      const { data: sectionWithMedia } = await supabase
        .from('homepage_sections')
        .select(`
          *,
          homepage_media_library (
            id,
            file_name,
            media_type,
            file_path,
            thumbnail_path,
            alt_text
          )
        `)
        .eq('section_key', section_key)
        .single()

      if (sectionWithMedia?.homepage_media_library) {
        const { data: urlData } = supabase.storage
          .from('homepage-media')
          .getPublicUrl(sectionWithMedia.homepage_media_library.file_path)
        
        return NextResponse.json({ 
          section: {
            ...sectionWithMedia,
            homepage_media_library: {
              ...sectionWithMedia.homepage_media_library,
              url: urlData.publicUrl
            }
          }
        })
      }
    }

    return NextResponse.json({ section })
  } catch (error) {
    console.error('Sections PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
