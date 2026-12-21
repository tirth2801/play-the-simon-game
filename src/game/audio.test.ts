import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

class FakeSource {
  buffer: unknown = null
  connect = vi.fn()
  start = vi.fn()
}

class FakeAudioContext {
  static instances: FakeAudioContext[] = []
  state = 'suspended'
  sampleRate = 44100
  destination = {}
  sources: FakeSource[] = []
  resume = vi.fn(async () => {
    this.state = 'running'
  })
  constructor() {
    FakeAudioContext.instances.push(this)
  }
  createBuffer() {
    return { silent: true }
  }
  createBufferSource() {
    const source = new FakeSource()
    this.sources.push(source)
    return source
  }
  decodeAudioData = vi.fn(async (data: ArrayBuffer) => ({ decodedBytes: data.byteLength }))
}

async function loadAudio() {
  vi.resetModules()
  return import('./audio')
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('audio', () => {
  beforeEach(() => {
    FakeAudioContext.instances = []
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(new ArrayBuffer(8))),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('stays silent until audio is unlocked by a gesture', async () => {
    const audio = await loadAudio()
    audio.preloadSounds()
    await flush()
    audio.playSound('red')
    expect(FakeAudioContext.instances).toHaveLength(0)
    expect(fetch).toHaveBeenCalledTimes(5)
  })

  it('creates and resumes the context inside the gesture, then plays decoded sounds', async () => {
    const audio = await loadAudio()
    audio.preloadSounds()
    audio.unlockAudio()

    const [ctx] = FakeAudioContext.instances
    expect(ctx.resume).toHaveBeenCalledTimes(1)
    // The silent unlock sound starts synchronously, within the gesture.
    expect(ctx.sources).toHaveLength(1)
    expect(ctx.sources[0].start).toHaveBeenCalled()

    await flush()
    expect(ctx.decodeAudioData).toHaveBeenCalledTimes(5)
    audio.playSound('red')
    expect(ctx.sources).toHaveLength(2)
    expect(ctx.sources[1].buffer).toEqual({ decodedBytes: 8 })
    expect(ctx.sources[1].start).toHaveBeenCalled()

    audio.unlockAudio()
    expect(FakeAudioContext.instances).toHaveLength(1)
    expect(ctx.decodeAudioData).toHaveBeenCalledTimes(5)
  })

  it('respects mute', async () => {
    const audio = await loadAudio()
    audio.unlockAudio()
    await flush()
    const [ctx] = FakeAudioContext.instances
    audio.setMuted(true)
    audio.playSound('blue')
    expect(ctx.sources).toHaveLength(1)
    audio.setMuted(false)
    audio.playSound('blue')
    expect(ctx.sources).toHaveLength(2)
  })
})
