import { describe, expect, it } from 'vitest'
import {
  type Color,
  type GameState,
  createInitialState,
  gameReducer,
  isExpected,
  randomColor,
  stepTiming,
} from './logic'

function inputState(sequence: Color[], best = 0): GameState {
  return { ...createInitialState(best), phase: 'input', sequence }
}

describe('gameReducer', () => {
  it('starts a new game with a one-color sequence', () => {
    const state = gameReducer(createInitialState(), { type: 'start', next: 'red' })
    expect(state).toMatchObject({ phase: 'showing', sequence: ['red'], inputIndex: 0, score: 0 })
  })

  it('restarts after game over but keeps the best score', () => {
    const over: GameState = { ...createInitialState(7), phase: 'gameover', sequence: ['red', 'blue'], score: 1 }
    const state = gameReducer(over, { type: 'start', next: 'green' })
    expect(state).toMatchObject({ phase: 'showing', sequence: ['green'], score: 0, best: 7 })
  })

  it('ignores start while a game is running', () => {
    for (const phase of ['showing', 'input', 'success'] as const) {
      const running: GameState = { ...createInitialState(), phase, sequence: ['red'] }
      expect(gameReducer(running, { type: 'start', next: 'blue' })).toBe(running)
    }
  })

  it('hands control to the player after the sequence is shown', () => {
    const showing: GameState = { ...createInitialState(), phase: 'showing', sequence: ['red'] }
    expect(gameReducer(showing, { type: 'showDone' }).phase).toBe('input')
  })

  it('ignores presses while the sequence is playing', () => {
    const showing: GameState = { ...createInitialState(), phase: 'showing', sequence: ['red'] }
    expect(gameReducer(showing, { type: 'press', color: 'red' })).toBe(showing)
  })

  it('advances through the sequence on correct presses', () => {
    let state = inputState(['red', 'blue', 'green'])
    state = gameReducer(state, { type: 'press', color: 'red' })
    expect(state).toMatchObject({ phase: 'input', inputIndex: 1 })
    state = gameReducer(state, { type: 'press', color: 'blue' })
    expect(state).toMatchObject({ phase: 'input', inputIndex: 2 })
    state = gameReducer(state, { type: 'press', color: 'green' })
    expect(state).toMatchObject({ phase: 'success', score: 3, best: 3 })
  })

  it('does not lower an existing best score', () => {
    const state = gameReducer(inputState(['red'], 10), { type: 'press', color: 'red' })
    expect(state).toMatchObject({ phase: 'success', score: 1, best: 10 })
  })

  it('ends the game on a wrong press and keeps completed rounds as the score', () => {
    let state = inputState(['red'])
    state = gameReducer(state, { type: 'press', color: 'red' })
    state = gameReducer(state, { type: 'nextRound', next: 'yellow' })
    state = gameReducer(state, { type: 'showDone' })
    state = gameReducer(state, { type: 'press', color: 'red' })
    state = gameReducer(state, { type: 'press', color: 'blue' })
    expect(state).toMatchObject({ phase: 'gameover', score: 1, best: 1 })
  })

  it('appends one color per round', () => {
    const success: GameState = { ...createInitialState(), phase: 'success', sequence: ['red', 'blue'], inputIndex: 2 }
    const state = gameReducer(success, { type: 'nextRound', next: 'green' })
    expect(state).toMatchObject({ phase: 'showing', sequence: ['red', 'blue', 'green'], inputIndex: 0 })
  })
})

describe('helpers', () => {
  it('maps random numbers onto all four colors', () => {
    expect([0, 0.25, 0.5, 0.99].map((n) => randomColor(() => n))).toEqual(['green', 'red', 'yellow', 'blue'])
  })

  it('checks the expected next color', () => {
    const state = { ...inputState(['red', 'blue']), inputIndex: 1 }
    expect(isExpected(state, 'blue')).toBe(true)
    expect(isExpected(state, 'red')).toBe(false)
  })

  it('speeds up playback at higher levels', () => {
    const levels = [1, 6, 10, 14].map((level) => stepTiming(level).on)
    expect(levels).toEqual([...levels].sort((a, b) => b - a))
    expect(new Set(levels).size).toBe(levels.length)
  })
})
