import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { daysOld = 30 } = body

    // Find old recordings to delete
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysOld)

    const { data: oldRecordings } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('id, status, created_at')
      .eq('status', 'deleted')
      .lt('created_at', cutoffDate.toISOString())

    if (!oldRecordings || oldRecordings.length === 0) {
      return NextResponse.json({ message: 'No old recordings to delete', deleted: 0 })
    }

    // Delete files from storage
    let deletedFiles = 0
    for (const recording of oldRecordings) {
      const { data: assets } = await supabaseAdmin
        .from('voice_recording_assets')
        .select('file_path')
        .eq('recording_take_id', recording.id)

      if (assets) {
        for (const asset of assets) {
          if (asset.file_path) {
            try {
              const filePath = asset.file_path.split('/').pop()
              if (filePath) {
                await supabaseAdmin.storage.from('recordings').remove([filePath])
                deletedFiles++
              }
            } catch (error) {
              console.error('Failed to delete file:', error)
            }
          }
        }
      }
    }

    // Delete database records
    const { error } = await supabaseAdmin
      .from('voice_recording_takes')
      .delete()
      .eq('status', 'deleted')
      .lt('created_at', cutoffDate.toISOString())

    if (error) throw error

    return NextResponse.json({
      message: 'Storage cleanup completed',
      deletedRecordings: oldRecordings.length,
      deletedFiles
    })
  } catch (error) {
    console.error('Storage cleanup error:', error)
    return NextResponse.json({ error: 'Failed to cleanup storage' }, { status: 500 })
  }
}
