import type { Color, GameState } from '../game/logic'
import { Pad } from './Pad'

interface BoardProps {
  state: GameState
  lit: Color | null
  onPress: (color: Color) => void
  onStart: () => void
}

const LAYOUT: Color[] = ['green', 'red', 'yellow', 'blue']

export function Board({ state, lit, onPress, onStart }: BoardProps) {
  const { phase } = state
  const canStart = phase === 'idle' || phase === 'gameover'
  const level = state.sequence.length

  return (
    <div className={`relative aspect-square w-[min(88vw,30rem)] ${phase === 'gameover' ? 'motion-safe:animate-shake' : ''}`}>
      <div className="grid size-full grid-cols-2 gap-[3%] rounded-full bg-shell p-[3%] shadow-board transition-colors duration-300">
        {LAYOUT.map((color) => (
          <Pad
            key={color}
            color={color}
            lit={lit === color}
            disabled={phase !== 'input'}
            dimmed={canStart}
            onPress={onPress}
          />
        ))}
      </div>

      <div className="absolute inset-0 z-20 m-auto flex size-[42%] flex-col items-center justify-center gap-2 rounded-full bg-hub shadow-hub ring-[0.9rem] ring-shell transition-colors duration-300 sm:gap-3">
        <span className="font-pixel text-[0.55rem] tracking-widest text-hub-ink/60 sm:text-[0.65rem]">LEVEL</span>
        <span data-testid="level" className="font-pixel text-3xl text-hub-ink tabular-nums sm:text-4xl">
          {level}
        </span>
        {canStart ? (
          <button
            type="button"
            onClick={onStart}
            className="font-pixel cursor-pointer rounded-full bg-accent px-3 py-2 text-[0.55rem] text-accent-ink shadow-[0_4px_0_var(--color-accent-edge)] transition hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hub-ink active:translate-y-0.5 active:shadow-[0_2px_0_var(--color-accent-edge)] sm:px-4 sm:text-[0.65rem]"
          >
            {phase === 'idle' ? 'Start' : 'Play again'}
          </button>
        ) : (
          <span className="flex h-[1.9rem] items-center gap-1.5" aria-hidden>
            {state.sequence.map((_, i) => (
              <span
                key={i}
                className={`size-1.5 rounded-full ${phase === 'input' && i < state.inputIndex ? 'bg-hub-ink' : 'bg-hub-ink/20'} ${i >= 8 ? 'hidden' : ''}`}
              />
            ))}
          </span>
        )}
      </div>
    </div>
  )
}
