import type { Color } from './logic'

export type SoundName = Color | 'wrong'

const SOUND_NAMES: SoundName[] = ['green', 'red', 'yellow', 'blue', 'wrong']
const cache = new Map<SoundName, HTMLAudioElement>()
let muted = false

function getAudio(name: SoundName): HTMLAudioElement {
  let audio = cache.get(name)
  if (!audio) {
    audio = new Audio(`${import.meta.env.BASE_URL}sounds/${name}.mp3`)
    audio.preload = 'auto'
    cache.set(name, audio)
  }
  return audio
}

export function preloadSounds(): void {
  SOUND_NAMES.forEach(getAudio)
}

export function setMuted(value: boolean): void {
  muted = value
}

export function playSound(name: SoundName): void {
  if (muted) return
  const audio = getAudio(name)
  audio.currentTime = 0
  // Browsers reject play() before the first user gesture; a missed beep is harmless.
  audio.play().catch(() => {})
}
