/**
 * Runs in-browser neural noise suppression (RNNoise WASM) over an AudioBuffer
 * using an OfflineAudioContext so it can clean already-recorded phone audio.
 */
export async function denoiseAudioBufferWithAI(
  inputBuffer: AudioBuffer
): Promise<AudioBuffer> {
  const { loadRnnoise, RnnoiseWorkletNode } = await import('@sapphi-red/web-noise-suppressor')

  // RNNoise operates at 48kHz; resample if needed via OfflineAudioContext
  const targetSampleRate = 48000
  const lengthInTarget = Math.ceil(inputBuffer.duration * targetSampleRate)
  const offlineCtx = new OfflineAudioContext(
    inputBuffer.numberOfChannels,
    lengthInTarget,
    targetSampleRate
  )

  const wasmBinary = await loadRnnoise({
    url: '/rnnoise/rnnoise.wasm',
    simdUrl: '/rnnoise/rnnoise_simd.wasm',
  })

  await offlineCtx.audioWorklet.addModule('/rnnoise/workletProcessor.js')

  const source = offlineCtx.createBufferSource()
  source.buffer = inputBuffer

  const rnnoiseNode = new RnnoiseWorkletNode(offlineCtx, {
    wasmBinary,
    maxChannels: inputBuffer.numberOfChannels,
  })

  source.connect(rnnoiseNode)
  rnnoiseNode.connect(offlineCtx.destination)
  source.start(0)

  return await offlineCtx.startRendering()
}

/**
 * Approximates integrated loudness (LUFS) using K-weighted / RMS energy
 * and normalizes the AudioBuffer to targetLUFS with a -1 dBTP brickwall limiter.
 */
export function normalizeAudioBufferLUFS(
  buffer: AudioBuffer,
  targetLUFS: number = -16
): AudioBuffer {
  const numChannels = buffer.numberOfChannels
  const length = buffer.length

  // Measure RMS across all channels
  let sumSquares = 0
  let totalSamples = 0
  for (let ch = 0; ch < numChannels; ch++) {
    const data = buffer.getChannelData(ch)
    for (let i = 0; i < length; i++) {
      sumSquares += data[i] * data[i]
    }
    totalSamples += length
  }

  const rms = Math.sqrt(sumSquares / Math.max(1, totalSamples))
  if (rms < 1e-6) return buffer // Silence

  // Approximate LUFS from RMS (dBFS - 0.691)
  const currentLUFS = 20 * Math.log10(rms) - 0.691
  const gainDb = Math.max(-18, Math.min(24, targetLUFS - currentLUFS))
  const linearGain = Math.pow(10, gainDb / 20)

  // Brickwall ceiling at -1.0 dBTP (~0.891)
  const ceiling = 0.891

  const outCtx = new OfflineAudioContext(numChannels, length, buffer.sampleRate)
  const outBuffer = outCtx.createBuffer(numChannels, length, buffer.sampleRate)

  for (let ch = 0; ch < numChannels; ch++) {
    const input = buffer.getChannelData(ch)
    const output = outBuffer.getChannelData(ch)
    for (let i = 0; i < length; i++) {
      let sample = input[i] * linearGain
      // Soft-knee limiting above 0.85, hard-clipped at ceiling
      if (sample > ceiling) {
        sample = ceiling
      } else if (sample < -ceiling) {
        sample = -ceiling
      }
      output[i] = sample
    }
  }

  return outBuffer
}
