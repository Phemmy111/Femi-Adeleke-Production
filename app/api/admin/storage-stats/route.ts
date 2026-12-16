import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// Cache for 10 minutes
export const revalidate = 600

export async function GET() {
  try {
    // Get storage usage from recordings bucket
    const { data: files, error } = await supabaseAdmin
      .storage
      .from('recordings')
      .list('', { limit: 1000 })

    if (error) throw error

    const totalSize = files.reduce((sum, file) => sum + (file.metadata?.size || 0), 0)
    const fileSizeMB = totalSize / (1024 * 1024)

    // Get count of recordings in database
    const { count: recordingCount } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('*', { count: 'exact', head: true })

    // Get count of deleted recordings (files that can be cleaned up)
    const { count: deletedCount } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'deleted')

    return NextResponse.json({
      totalSizeBytes: totalSize,
      totalSizeMB: fileSizeMB.toFixed(2),
      fileCount: files.length,
      recordingCount: recordingCount || 0,
      deletedRecordings: deletedCount || 0,
      estimatedCleanupSize: ((deletedCount || 0) * 5).toFixed(2), // Estimate 5MB per recording
    })
  } catch (error) {
    console.error('Storage stats error:', error)
    return NextResponse.json({ error: 'Failed to get storage stats' }, { status: 500 })
  }
}
