import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { playSound } from './game/audio'

vi.mock('./game/audio', () => ({
  playSound: vi.fn(),
  preloadSounds: vi.fn(),
  setMuted: vi.fn(),
  unlockAudio: vi.fn(),
}))

// Small steps let React run the effects that schedule the next phase's timers.
async function advance(ms: number) {
  for (let elapsed = 0; elapsed < ms; elapsed += 100) {
    await act(() => vi.advanceTimersByTimeAsync(100))
  }
}

describe('App', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // Every generated color is red.
    vi.spyOn(Math, 'random').mockReturnValue(0.3)
    vi.mocked(playSound).mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('plays the sequence, advances a level, and ends on a wrong press', async () => {
    render(<App />)
    const red = screen.getByRole('button', { name: 'Red pad' })
    expect(red).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByText('Watch closely…')).toBeInTheDocument()
    expect(screen.getByTestId('level')).toHaveTextContent('1')

    await advance(2000)
    expect(playSound).toHaveBeenCalledWith('red')
    expect(red).toBeEnabled()

    fireEvent.click(red)
    expect(screen.getByText('Nice! Next round…')).toBeInTheDocument()

    await advance(5000)
    expect(screen.getByTestId('level')).toHaveTextContent('2')
    expect(screen.getByText('Your turn · 2 to go')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'w' })
    expect(screen.getByText('Your turn · 1 to go')).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'q' })

    expect(screen.getByText('Game over · 1 round cleared')).toBeInTheDocument()
    expect(playSound).toHaveBeenLastCalledWith('wrong')
    expect(screen.getByRole('button', { name: 'Play again' })).toBeInTheDocument()
    expect(localStorage.getItem('simon:best')).toBe('1')

    fireEvent.keyDown(window, { key: 'w' })
    expect(screen.getByText('Game over · 1 round cleared')).toBeInTheDocument()
    await advance(1000)
    fireEvent.keyDown(window, { key: 'w' })
    expect(screen.getByText('Watch closely…')).toBeInTheDocument()
    expect(screen.getByTestId('level')).toHaveTextContent('1')
  })

  it('starts on printable keys but leaves browser keys alone', () => {
    render(<App />)
    for (const key of ['Tab', 'F5', 'F11', 'ArrowDown', 'PageDown', 'MediaPlayPause', 'Escape']) {
      // fireEvent returns false when the handler called preventDefault().
      expect(fireEvent.keyDown(window, { key }), key).toBe(true)
      expect(screen.getByText('Press any key or tap Start')).toBeInTheDocument()
    }
    expect(fireEvent.keyDown(window, { key: 'x' })).toBe(false)
    expect(screen.getByText('Watch closely…')).toBeInTheDocument()
  })

  it('starts on Enter', () => {
    render(<App />)
    fireEvent.keyDown(window, { key: 'Enter' })
    expect(screen.getByText('Watch closely…')).toBeInTheDocument()
  })

  it('does not block unhandled keys during play', async () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    await advance(2000)
    expect(fireEvent.keyDown(window, { key: 'F5' })).toBe(true)
    expect(fireEvent.keyDown(window, { key: 'x' })).toBe(true)
    expect(screen.getByText('Your turn · 1 to go')).toBeInTheDocument()
  })

  it('restores the best score from a previous session', () => {
    localStorage.setItem('simon:best', '12')
    render(<App />)
    expect(screen.getByText('BEST 12')).toBeInTheDocument()
  })

  it('shows the copyright range through the current year', () => {
    vi.setSystemTime(new Date('2031-03-01T12:00:00Z'))
    render(<App />)
    expect(screen.getByText('© 2020–2031 Tirth Shroff')).toBeInTheDocument()
  })
})

describe('theme', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function stubSystemTheme(dark: boolean) {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: dark && query === '(prefers-color-scheme: dark)',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
  }

  it('follows the OS theme by default', () => {
    stubSystemTheme(true)
    render(<App />)
    expect(document.documentElement).toHaveClass('dark')
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument()
  })

  it('saves a chosen theme and goes back to following the OS when toggled back', () => {
    stubSystemTheme(false)
    render(<App />)
    expect(document.documentElement).not.toHaveClass('dark')

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }))
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('simon:theme')).toBe('dark')

    fireEvent.click(screen.getByRole('button', { name: 'Switch to light theme' }))
    expect(document.documentElement).not.toHaveClass('dark')
    expect(localStorage.getItem('simon:theme')).toBeNull()
  })

  it('restores a saved theme over the OS theme', () => {
    stubSystemTheme(true)
    localStorage.setItem('simon:theme', 'light')
    render(<App />)
    expect(document.documentElement).not.toHaveClass('dark')
  })
})
