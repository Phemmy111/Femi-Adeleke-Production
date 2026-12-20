import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { recordingId, audioUrl } = body

    console.log('Audio quality analysis request received')
    console.log('Recording ID:', recordingId)
    console.log('Audio URL:', audioUrl)
    console.log('Full body:', body)

    // If audioUrl is provided directly and it's a public URL, use it
    if (audioUrl && (audioUrl.startsWith('http://') || audioUrl.startsWith('https://'))) {
      console.log('Downloading from public URL')
      const response = await fetch(audioUrl)
      if (!response.ok) {
        console.error('Failed to fetch from public URL:', response.status)
        return NextResponse.json({ error: 'Failed to download audio from public URL' }, { status: 400 })
      }
      const audioData = await response.blob()
      const arrayBuffer = await audioData.arrayBuffer()
      const audioBuffer = Buffer.from(arrayBuffer)

      // Perform audio analysis
      const analysis = analyzeAudioQuality(audioBuffer, recordingId)

      // Update recording with quality metrics if recordingId is provided
      if (recordingId) {
        const { error: updateError } = await supabaseAdmin
          .from('voice_recording_takes')
          .update(analysis)
          .eq('id', recordingId)

        if (updateError) {
          console.error('Failed to update quality metrics:', updateError)
        }
      }

      return NextResponse.json({
        success: true,
        analysis
      })
    }

    // If no public URL, try to fetch from database
    if (!recordingId) {
      return NextResponse.json({ error: 'Recording ID required for storage URLs' }, { status: 400 })
    }

    // Fetch recording with audio URL
    const { data: recording, error } = await supabaseAdmin
      .from('voice_recording_takes')
      .select('original_file_path, extracted_file_path, created_at, file_name')
      .eq('id', recordingId)
      .single()

    console.log('Database query result:', { error, recording: recording ? 'found' : 'not found' })
    console.log('Recording ID type:', typeof recordingId)
    console.log('Recording ID length:', recordingId?.length)

    if (error || !recording) {
      console.error('Recording not found:', error)
      console.error('Recording ID that was searched:', recordingId)

      // Try to list all recordings to see what IDs exist
      const { data: allRecordings, error: listError } = await supabaseAdmin
        .from('voice_recording_takes')
        .select('id, file_name')
        .limit(5)

      console.log('Sample recordings in database:', allRecordings)
      console.log('List error:', listError)

      return NextResponse.json({ error: 'Recording not found' }, { status: 404 })
    }

    console.log('Recording found:', recordingId)
    console.log('Original path:', recording.original_file_path)
    console.log('Extracted path:', recording.extracted_file_path)
    console.log('File name:', recording.file_name)

    const audioUrlFromDb = recording.extracted_file_path || recording.original_file_path
    if (!audioUrlFromDb) {
      return NextResponse.json({ error: 'No audio file found' }, { status: 400 })
    }

    console.log('Audio URL from DB:', audioUrlFromDb)

    // Check if it's a full URL (public URL) or just a path
    if (audioUrlFromDb.startsWith('http://') || audioUrlFromDb.startsWith('https://')) {
      // It's a public URL, download it directly
      console.log('Downloading from public URL')
      const response = await fetch(audioUrlFromDb)
      if (!response.ok) {
        console.error('Failed to fetch from public URL:', response.status)
        return NextResponse.json({ error: 'Failed to download audio from public URL' }, { status: 400 })
      }
      const audioData = await response.blob()
      const arrayBuffer = await audioData.arrayBuffer()
      const audioBuffer = Buffer.from(arrayBuffer)

      // Perform audio analysis
      const analysis = analyzeAudioQuality(audioBuffer, recordingId)

      // Update recording with quality metrics
      const { error: updateError } = await supabaseAdmin
        .from('voice_recording_takes')
        .update(analysis)
        .eq('id', recordingId)

      if (updateError) {
        console.error('Failed to update quality metrics:', updateError)
      }

      return NextResponse.json({
        success: true,
        analysis
      })
    }

    // It's a storage path, download from Supabase
    const fileName = recording.file_name || (audioUrlFromDb.includes('/') ? audioUrlFromDb.split('/').pop() : audioUrlFromDb)
    console.log('File name:', fileName)

    let audioData, downloadError

    // Try from voice-recordings bucket first
    try {
      const result = await supabaseAdmin.storage
        .from('voice-recordings')
        .download(fileName)
      audioData = result.data
      downloadError = result.error
      console.log('Voice-recordings bucket result:', downloadError ? 'Error' : 'Success')
    } catch (e) {
      downloadError = e
      console.error('Voice-recordings bucket exception:', e)
    }

    // If that fails, try from voice-recording-takes bucket
    if (downloadError || !audioData) {
      try {
        const result = await supabaseAdmin.storage
          .from('voice-recording-takes')
          .download(fileName)
        audioData = result.data
        downloadError = result.error
        console.log('Voice-recording-takes bucket result:', downloadError ? 'Error' : 'Success')
      } catch (e) {
        downloadError = e
        console.error('Voice-recording-takes bucket exception:', e)
      }
    }

    if (downloadError || !audioData) {
      console.error('Download error:', downloadError)
      console.error('Audio URL:', audioUrlFromDb)
      console.error('File name:', fileName)
      return NextResponse.json({ error: 'Failed to download audio file' }, { status: 400 })
    }

    // Convert audio data to ArrayBuffer
    const arrayBuffer = await audioData.arrayBuffer()
    const audioBuffer = Buffer.from(arrayBuffer)

    // Perform audio analysis
    const analysis = analyzeAudioQuality(audioBuffer, recordingId)

    // Update recording with quality metrics
    const { error: updateError } = await supabaseAdmin
      .from('voice_recording_takes')
      .update(analysis)
      .eq('id', recordingId)

    if (updateError) {
      console.error('Failed to update quality metrics:', updateError)
    }

    return NextResponse.json({
      success: true,
      analysis
    })
  } catch (error) {
    console.error('Failed to analyze audio quality:', error)
    return NextResponse.json({ error: 'Failed to analyze audio quality' }, { status: 500 })
  }
}

function analyzeAudioQuality(audioBuffer: Buffer, recordingId?: string) {
  // Simple audio analysis based on PCM data
  // This is a basic implementation that calculates:
  // - Peak levels (for clipping detection)
  // - RMS levels (for signal strength)
  // - Noise floor estimation
  // - SNR calculation

  const samples = []
  const view = new DataView(audioBuffer.buffer)

  // Try to parse as 16-bit PCM (skip WAV header - 44 bytes)
  const headerSize = 44
  const bytesPerSample = 2 // 16-bit

  // Ensure buffer is large enough
  if (audioBuffer.length < headerSize + bytesPerSample) {
    console.error('Audio buffer too small for analysis')
    throw new Error('Audio buffer too small for analysis')
  }

  const numSamples = (audioBuffer.length - headerSize) / bytesPerSample

  let maxLevel = 0
  let sumSquares = 0
  let clippingCount = 0

  for (let i = 0; i < numSamples; i++) {
    const offset = headerSize + (i * bytesPerSample)
    if (offset + 1 >= audioBuffer.length) break

    // Read 16-bit sample (little-endian)
    const sample = view.getInt16(offset, true)
    const normalized = sample / 32768 // Normalize to -1 to 1

    samples.push(normalized)

    // Track max level
    const absSample = Math.abs(normalized)
    if (absSample > maxLevel) maxLevel = absSample

    // Detect clipping (near maximum value)
    if (absSample > 0.99) clippingCount++

    // Sum squares for RMS calculation
    sumSquares += normalized * normalized
  }

  if (samples.length === 0) {
    throw new Error('No samples extracted from audio')
  }

  // Calculate RMS (Root Mean Square)
  const rms = Math.sqrt(sumSquares / samples.length)

  // Calculate peak level in dB
  const peakDb = 20 * Math.log10(maxLevel || 0.0001)

  // Estimate noise floor (using samples below threshold)
  const threshold = 0.02
  const quietSamples = samples.filter(s => Math.abs(s) < threshold)
  const noiseLevel = quietSamples.length > 0
    ? Math.sqrt(quietSamples.reduce((sum, s) => sum + s * s, 0) / quietSamples.length)
    : 0.001

  // Calculate SNR (Signal-to-Noise Ratio) in dB
  const snrDb = 20 * Math.log10(rms / (noiseLevel || 0.0001))

  // Calculate quality score based on metrics
  let qualityScore = 0

  // SNR contribution (good SNR is > 20dB)
  const snrScore = Math.min(100, Math.max(0, (snrDb / 30) * 50))
  qualityScore += snrScore

  // Clipping penalty
  const clippingRatio = clippingCount / samples.length
  const clippingPenalty = clippingRatio > 0.001 ? Math.min(30, clippingRatio * 10000) : 0
  qualityScore -= clippingPenalty

  // Peak level contribution (good peak is around -3dB to -6dB)
  const optimalPeak = -6
  const peakScore = Math.max(0, 100 - Math.abs(peakDb - optimalPeak) * 5)
  qualityScore += peakScore * 0.2

  // Normalize to 0-100
  qualityScore = Math.max(0, Math.min(100, qualityScore))

  return {
    audio_quality_score: Math.round(qualityScore * 10) / 10,
    audio_snr_db: Math.round(snrDb * 10) / 10,
    audio_clipping_detected: clippingCount > 0,
    audio_clipping_count: clippingCount,
    audio_noise_level: Math.round(20 * Math.log10(noiseLevel || 0.0001) * 10) / 10,
    audio_peak_level_db: Math.round(peakDb * 10) / 10,
    audio_rms_level: Math.round(rms * 1000) / 1000,
    audio_quality_flags: {
      good_signal: rms > 0.1,
      low_noise: noiseLevel < 0.05,
      no_clipping: clippingCount === 0,
      good_peak_level: peakDb < -3 && peakDb > -12
    }
  }
}
