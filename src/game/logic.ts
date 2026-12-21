export const COLORS = ['green', 'red', 'yellow', 'blue'] as const

export type Color = (typeof COLORS)[number]

export type Phase = 'idle' | 'showing' | 'input' | 'success' | 'gameover'

export interface GameState {
  phase: Phase
  sequence: Color[]
  /** Index of the next color the player must enter. */
  inputIndex: number
  /** Rounds completed in the current (or most recent) game. */
  score: number
  best: number
}

export type GameAction =
  | { type: 'start'; next: Color }
  | { type: 'showDone' }
  | { type: 'press'; color: Color }
  | { type: 'nextRound'; next: Color }

export function createInitialState(best = 0): GameState {
  return { phase: 'idle', sequence: [], inputIndex: 0, score: 0, best }
}

export function randomColor(random: () => number = Math.random): Color {
  return COLORS[Math.floor(random() * COLORS.length)]
}

export function isExpected(state: GameState, color: Color): boolean {
  return state.sequence[state.inputIndex] === color
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'start': {
      if (state.phase !== 'idle' && state.phase !== 'gameover') return state
      return { ...state, phase: 'showing', sequence: [action.next], inputIndex: 0, score: 0 }
    }
    case 'showDone': {
      if (state.phase !== 'showing') return state
      return { ...state, phase: 'input', inputIndex: 0 }
    }
    case 'press': {
      if (state.phase !== 'input') return state
      if (!isExpected(state, action.color)) {
        return { ...state, phase: 'gameover' }
      }
      const inputIndex = state.inputIndex + 1
      if (inputIndex < state.sequence.length) return { ...state, inputIndex }
      const score = state.sequence.length
      return { ...state, phase: 'success', inputIndex, score, best: Math.max(state.best, score) }
    }
    case 'nextRound': {
      if (state.phase !== 'success') return state
      return {
        ...state,
        phase: 'showing',
        sequence: [...state.sequence, action.next],
        inputIndex: 0,
      }
    }
  }
}

/** Playback gets faster as the sequence grows, like the original handheld. */
export function stepTiming(level: number): { on: number; gap: number } {
  if (level >= 14) return { on: 220, gap: 90 }
  if (level >= 10) return { on: 290, gap: 110 }
  if (level >= 6) return { on: 360, gap: 140 }
  return { on: 440, gap: 180 }
}
