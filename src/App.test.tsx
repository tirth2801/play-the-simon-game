import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { playSound } from './game/audio'

vi.mock('./game/audio', () => ({
  playSound: vi.fn(),
  preloadSounds: vi.fn(),
  setMuted: vi.fn(),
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

  it('starts on any key press but ignores Tab', async () => {
    render(<App />)
    fireEvent.keyDown(window, { key: 'Tab' })
    expect(screen.getByText('Press any key or tap Start')).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'x' })
    expect(screen.getByText('Watch closely…')).toBeInTheDocument()
  })

  it('restores the best score from a previous session', () => {
    localStorage.setItem('simon:best', '12')
    render(<App />)
    expect(screen.getByText('BEST 12')).toBeInTheDocument()
  })
})
