/**
 * Cleans phone-recorded dialogue using a reliable multi-stage DSP chain
 * (DC/rumble high-pass, boxy-reverb cut, vocal presence boost, and adaptive
 * noise-floor gating) in OfflineAudioContext — works in all browsers without
 * AudioWorklet silence issues.
 */
export async function denoiseAudioBufferWithAI(
  inputBuffer: AudioBuffer
): Promise<AudioBuffer> {
  const numChannels = inputBuffer.numberOfChannels
  const sampleRate = inputBuffer.sampleRate
  const length = inputBuffer.length

  // Stage 1: OfflineAudioContext EQ + Dynamics shaping
  const offlineCtx = new OfflineAudioContext(numChannels, length, sampleRate)
  const source = offlineCtx.createBufferSource()
  source.buffer = inputBuffer

  // Remove phone handling rumble & wind (< 85 Hz)
  const highPass = offlineCtx.createBiquadFilter()
  highPass.type = 'highpass'
  highPass.frequency.value = 85
  highPass.Q.value = 0.707

  // Reduce boxy room reverb (350 Hz)
  const roomCut = offlineCtx.createBiquadFilter()
  roomCut.type = 'peaking'
  roomCut.frequency.value = 350
  roomCut.Q.value = 1.2
  roomCut.gain.value = -2.5

  // Boost vocal clarity & presence (3.2 kHz)
  const presence = offlineCtx.createBiquadFilter()
  presence.type = 'peaking'
  presence.frequency.value = 3200
  presence.Q.value = 1.0
  presence.gain.value = 2.5

  // Gentle de-esser / harshness tame (6.5 kHz)
  const deEss = offlineCtx.createBiquadFilter()
  deEss.type = 'peaking'
  deEss.frequency.value = 6500
  deEss.Q.value = 1.5
  deEss.gain.value = -2.0

  // Even out phone mic distance variations
  const comp = offlineCtx.createDynamicsCompressor()
  comp.threshold.value = -22
  comp.knee.value = 12
  comp.ratio.value = 3.5
  comp.attack.value = 0.005
  comp.release.value = 0.15

  source.connect(highPass)
  highPass.connect(roomCut)
  roomCut.connect(presence)
  presence.connect(deEss)
  deEss.connect(comp)
  comp.connect(offlineCtx.destination)

  source.start(0)
  const shapedBuffer = await offlineCtx.startRendering()

  // Stage 2: Adaptive noise-floor attenuator (smoothly reduces steady background noise in pauses)
  const blockSize = Math.max(1, Math.floor(sampleRate * 0.02)) // 20ms frames
  for (let ch = 0; ch < numChannels; ch++) {
    const data = shapedBuffer.getChannelData(ch)
    const frameRms: number[] = []

    for (let i = 0; i < data.length; i += blockSize) {
      let sum = 0
      const end = Math.min(i + blockSize, data.length)
      for (let j = i; j < end; j++) {
        sum += data[j] * data[j]
      }
      frameRms.push(Math.sqrt(sum / (end - i)))
    }

    const sorted = [...frameRms].sort((a, b) => a - b)
    const noiseFloor = sorted[Math.floor(sorted.length * 0.15)] || 0.001
    const gateThreshold = Math.min(0.03, noiseFloor * 2.2)

    let gain = 1.0
    for (let f = 0; f < frameRms.length; f++) {
      const targetGain = frameRms[f] < gateThreshold ? 0.25 : 1.0
      const start = f * blockSize
      const end = Math.min(start + blockSize, data.length)
      for (let j = start; j < end; j++) {
        gain = gain * 0.995 + targetGain * 0.005
        data[j] *= gain
      }
    }
  }

  return shapedBuffer
}

/**
 * Approximates integrated loudness (LUFS) using RMS energy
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
