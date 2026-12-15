import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

// GET published homepage media for public display
export async function GET(request: NextRequest) {
  try {
    const { data: sections, error } = await supabase
      .from('homepage_sections')
      .select(`
        section_key,
        section_name,
        media_type,
        display_settings,
        homepage_media_library (
          id,
          file_name,
          media_type,
          file_path,
          thumbnail_path,
          alt_text
        )
      `)
      .eq('is_published', true)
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
            section_key: section.section_key,
            section_name: section.section_name,
            media_type: section.media_type,
            display_settings: section.display_settings,
            media: {
              ...section.homepage_media_library,
              url: urlData.publicUrl
            }
          }
        }
        return {
          section_key: section.section_key,
          section_name: section.section_name,
          media_type: section.media_type,
          display_settings: section.display_settings,
          media: null
        }
      })
    )

    return NextResponse.json({ sections: sectionsWithUrls })
  } catch (error) {
    console.error('Homepage media GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
