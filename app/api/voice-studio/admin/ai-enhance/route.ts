import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

interface AuphonicOptions {
  denoise?: boolean
  denoiseMethod?: 'speech_isolation' | 'dynamic' | 'classic'
  denoiseAmount?: number // 0 = auto, or dB value like 6, 12, 18, 24, 30
  deverb?: boolean
  dehum?: boolean
  filtering?: boolean // auto-eq + high-pass filter
  hipfilter?: boolean
  leveler?: boolean
  normloudness?: boolean
  loudnessTarget?: number // e.g. -14, -16, -18, -23
  cutSilence?: boolean
}

async function runAuphonicWithKey(
  apiKey: string,
  audioBlob: Blob,
  fileName: string,
  options: AuphonicOptions = {}
) {
  const formData = new FormData()
  formData.append('input_file', audioBlob, fileName)
  formData.append('title', `Voice Studio Clean - ${Date.now()}`)

  if (options.denoise !== false) {
    formData.append('denoise', 'true')
    formData.append('denoisemethod', options.denoiseMethod || 'speech_isolation')
    formData.append('denoiseamount', String(options.denoiseAmount ?? 0))
  } else {
    formData.append('denoise', 'false')
  }

  // deverbamount: 0 = full AI de-reverb, -1 = off (requires static/dynamic/speech_isolation)
  formData.append('deverbamount', options.deverb ? '0' : '-1')

  // dehum: base frequency (0 = auto, 50 or 60 Hz); dehumamount: 0 = auto, -1 = off
  if (options.dehum) {
    formData.append('dehum', '0')
    formData.append('dehumamount', '0')
  } else {
    formData.append('dehumamount', '-1')
  }

  if (options.filtering) {
    formData.append('filtering', 'true')
    formData.append('filtermethod', 'autoeq')
  } else if (options.hipfilter) {
    formData.append('filtering', 'true')
    formData.append('filtermethod', 'hipfilter')
  } else {
    formData.append('filtering', 'false')
  }

  formData.append('leveler', options.leveler ? 'true' : 'false')

  if (options.normloudness) {
    formData.append('normloudness', 'true')
    formData.append('loudnesstarget', String(options.loudnessTarget ?? -16))
  } else {
    formData.append('normloudness', 'false')
  }

  if (options.cutSilence) {
    formData.append('silence_cutter', 'true')
    formData.append('cut_mode', 'apply_cuts')
  }

  formData.append('output_basename', 'cleaned')
  formData.append('action', 'start')

  // Create & start production in one call
  const createRes = await fetch('https://auphonic.com/api/simple/productions.json', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: formData,
  })

  if (!createRes.ok) {
    const errText = await createRes.text()
    throw new Error(`Auphonic HTTP ${createRes.status}: ${errText}`)
  }

  const createJson = await createRes.json()
  const uuid = createJson?.data?.uuid
  if (!uuid) {
    throw new Error('Auphonic did not return a production UUID')
  }

  // Poll until Done (status === 3) or Error (status === 9 / 11 / 12 / 13)
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 1500))
    const statusRes = await fetch(`https://auphonic.com/api/production/${uuid}.json`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    })
    if (!statusRes.ok) continue
    const statusJson = await statusRes.json()
    const prod = statusJson?.data
    if (!prod) continue

    if (prod.status === 3) {
      const outputUrl = prod.output_files?.[0]?.download_url
      if (!outputUrl) throw new Error('Auphonic finished without an output file')

      const audioRes = await fetch(outputUrl, {
        headers: { Authorization: `Bearer ${apiKey}` },
      })
      if (!audioRes.ok) throw new Error(`Failed to download cleaned audio: ${audioRes.status}`)
      return await audioRes.arrayBuffer()
    }

    if ([9, 11, 12, 13].includes(prod.status)) {
      throw new Error(`Auphonic processing failed: ${prod.error_message || prod.status_string}`)
    }
  }

  throw new Error('Auphonic processing timed out')
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const audio = formData.get('audio') as File | null
    if (!audio || audio.size === 0) {
      return NextResponse.json({ error: 'Audio file is required' }, { status: 400 })
    }

    let options: AuphonicOptions = {
      denoise: true,
      denoiseMethod: 'speech_isolation',
      denoiseAmount: 0,
      deverb: true,
      dehum: true,
      filtering: true,
      hipfilter: true,
      leveler: false,
      normloudness: false,
      loudnessTarget: -16,
      cutSilence: false,
    }
    const rawOptions = formData.get('options')
    if (typeof rawOptions === 'string' && rawOptions.trim()) {
      try {
        options = { ...options, ...JSON.parse(rawOptions) }
      } catch {
        // Fallback to defaults if malformed JSON
      }
    }

    // Load active keys ordered by priority, plus optional env fallback
    const { data: dbKeys } = await supabaseAdmin
      .from('voice_auphonic_keys')
      .select('id, label, api_key')
      .eq('is_active', true)
      .order('priority', { ascending: true })
      .order('created_at', { ascending: true })

    const candidates: Array<{ id: string | null; label: string; api_key: string }> = [
      ...(dbKeys || []),
    ]
    if (process.env.AUPHONIC_API_KEY) {
      candidates.push({
        id: null,
        label: 'ENV AUPHONIC_API_KEY',
        api_key: process.env.AUPHONIC_API_KEY,
      })
    }

    if (candidates.length === 0) {
      return NextResponse.json(
        { error: 'No active Auphonic API keys configured. Add one in Admin → Auphonic Keys.' },
        { status: 400 }
      )
    }

    const errors: string[] = []
    for (const candidate of candidates) {
      try {
        const cleanedBuffer = await runAuphonicWithKey(
          candidate.api_key,
          audio,
          audio.name || 'recording.wav',
          options
        )

        if (candidate.id) {
          await supabaseAdmin
            .from('voice_auphonic_keys')
            .update({ last_used_at: new Date().toISOString(), last_error: null })
            .eq('id', candidate.id)
        }

        return new NextResponse(cleanedBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'audio/wav',
            'X-Auphonic-Key-Label': candidate.label,
          },
        })
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        errors.push(`${candidate.label}: ${msg}`)
        if (candidate.id) {
          await supabaseAdmin
            .from('voice_auphonic_keys')
            .update({ last_error: msg })
            .eq('id', candidate.id)
        }
      }
    }

    return NextResponse.json(
      { error: `All Auphonic keys failed:\n${errors.join('\n')}` },
      { status: 502 }
    )
  } catch (error) {
    console.error('AI enhance error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
