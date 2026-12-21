import type { Color } from './logic'

export type SoundName = Color | 'wrong'

const SOUND_NAMES: SoundName[] = ['green', 'red', 'yellow', 'blue', 'wrong']

const encoded = new Map<SoundName, Promise<ArrayBuffer>>()
const buffers = new Map<SoundName, AudioBuffer>()
let context: AudioContext | null = null
let muted = false

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } }

function fetchSound(name: SoundName): Promise<ArrayBuffer> {
  let request = encoded.get(name)
  if (!request) {
    request = fetch(`${import.meta.env.BASE_URL}sounds/${name}.mp3`).then((response) => {
      if (!response.ok) throw new Error(`Failed to load ${name} sound`)
      return response.arrayBuffer()
    })
    request.catch(() => encoded.delete(name))
    encoded.set(name, request)
  }
  return request
}

function decodeAll(ctx: AudioContext): void {
  for (const name of SOUND_NAMES) {
    if (buffers.has(name)) continue
    fetchSound(name)
      // decodeAudioData detaches its input, so decode a copy in case this runs again.
      .then((data) => ctx.decodeAudioData(data.slice(0)))
      .then((buffer) => buffers.set(name, buffer))
      .catch(() => {})
  }
}

/** Downloads the sound files. Decoding waits for {@link unlockAudio}. */
export function preloadSounds(): void {
  SOUND_NAMES.forEach((name) => void fetchSound(name).catch(() => {}))
}

/**
 * Must be called from a user gesture (click, tap, keydown). Browsers, iOS Safari in
 * particular, keep audio blocked until playback starts inside a gesture, and the
 * game's sequence sounds play later from timers.
 */
export function unlockAudio(): void {
  if (typeof AudioContext === 'undefined') return
  if (!context) {
    // Plays through the iOS silent switch, as the original <audio> elements did.
    const session = (navigator as AudioSessionNavigator).audioSession
    if (session) session.type = 'playback'
    context = new AudioContext()
    // Older iOS versions only unlock once a sound actually starts within the gesture.
    const silence = context.createBufferSource()
    silence.buffer = context.createBuffer(1, 1, context.sampleRate)
    silence.connect(context.destination)
    silence.start()
  }
  if (context.state !== 'running') context.resume().catch(() => {})
  decodeAll(context)
}

export function setMuted(value: boolean): void {
  muted = value
}

export function playSound(name: SoundName): void {
  if (muted || !context) return
  const buffer = buffers.get(name)
  if (!buffer) return
  const source = context.createBufferSource()
  source.buffer = buffer
  source.connect(context.destination)
  source.start()
}
