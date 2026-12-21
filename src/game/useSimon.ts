import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { playSound, unlockAudio } from './audio'
import { type Color, createInitialState, gameReducer, isExpected, randomColor, stepTiming } from './logic'
import { readNumber, write } from './storage'

const BEST_KEY = 'simon:best'
const LEAD_IN_MS = 600
const NEXT_ROUND_DELAY_MS = 800
const PRESS_FLASH_MS = 180
// Keeps a keypress that was meant for the board from instantly restarting after a mistake.
const RESTART_LOCK_MS = 700

export function useSimon() {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => createInitialState(readNumber(BEST_KEY)))
  const [lit, setLit] = useState<Color | null>(null)
  const flashTimer = useRef<number | undefined>(undefined)
  const restartLockedUntil = useRef(0)

  useEffect(() => {
    write(BEST_KEY, state.best)
  }, [state.best])

  useEffect(() => {
    if (state.phase !== 'showing') return
    const { on, gap } = stepTiming(state.sequence.length)
    const timers: number[] = []
    let at = LEAD_IN_MS
    for (const color of state.sequence) {
      timers.push(
        window.setTimeout(() => {
          setLit(color)
          playSound(color)
        }, at),
      )
      at += on
      timers.push(window.setTimeout(() => setLit(null), at))
      at += gap
    }
    timers.push(window.setTimeout(() => dispatch({ type: 'showDone' }), at))
    return () => {
      timers.forEach(window.clearTimeout)
      setLit(null)
    }
  }, [state.phase, state.sequence])

  useEffect(() => {
    if (state.phase !== 'success') return
    const timer = window.setTimeout(() => dispatch({ type: 'nextRound', next: randomColor() }), NEXT_ROUND_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [state.phase])

  useEffect(() => {
    if (state.phase === 'gameover') restartLockedUntil.current = Date.now() + RESTART_LOCK_MS
  }, [state.phase])

  useEffect(() => () => window.clearTimeout(flashTimer.current), [])

  const start = useCallback(() => {
    unlockAudio()
    if (Date.now() < restartLockedUntil.current) return
    dispatch({ type: 'start', next: randomColor() })
  }, [])

  const press = useCallback(
    (color: Color) => {
      if (state.phase !== 'input') return
      unlockAudio()
      playSound(isExpected(state, color) ? color : 'wrong')
      setLit(color)
      window.clearTimeout(flashTimer.current)
      flashTimer.current = window.setTimeout(() => setLit(null), PRESS_FLASH_MS)
      dispatch({ type: 'press', color })
    },
    [state],
  )

  return { state, lit, start, press }
}
