import { useEffect, useState } from 'react'
import { Board } from './components/Board'
import { MuteButton } from './components/MuteButton'
import { ThemeButton } from './components/ThemeButton'
import { preloadSounds, setMuted } from './game/audio'
import type { Color, GameState } from './game/logic'
import { readFlag, write } from './game/storage'
import { useSimon } from './game/useSimon'
import { useTheme } from './theme'

const MUTED_KEY = 'simon:muted'
const COPYRIGHT_START_YEAR = 2020

const KEY_TO_COLOR: Record<string, Color> = {
  q: 'green',
  w: 'red',
  a: 'yellow',
  s: 'blue',
  '1': 'green',
  '2': 'red',
  '3': 'yellow',
  '4': 'blue',
}

function copyrightYears(): string {
  const year = new Date().getFullYear()
  return year > COPYRIGHT_START_YEAR ? `${COPYRIGHT_START_YEAR}–${year}` : String(COPYRIGHT_START_YEAR)
}

function statusText({ phase, score, sequence, inputIndex }: GameState): string {
  switch (phase) {
    case 'idle':
      return 'Press any key or tap Start'
    case 'showing':
      return 'Watch closely…'
    case 'input': {
      const left = sequence.length - inputIndex
      return `Your turn · ${left} to go`
    }
    case 'success':
      return 'Nice! Next round…'
    case 'gameover':
      return `Game over · ${score} ${score === 1 ? 'round' : 'rounds'} cleared`
  }
}

export default function App() {
  const { state, lit, start, press } = useSimon()
  const [muted, setMutedState] = useState(() => readFlag(MUTED_KEY))
  const { theme, toggle: toggleTheme } = useTheme()
  const { phase } = state
  const canStart = phase === 'idle' || phase === 'gameover'

  useEffect(() => {
    preloadSounds()
  }, [])

  useEffect(() => {
    setMuted(muted)
    write(MUTED_KEY, muted)
  }, [muted])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      if (canStart) {
        // Printable keys and Enter only, so F5, arrows, media keys, etc. keep working.
        if (event.key.length !== 1 && event.key !== 'Enter') return
        // Enter/Space on a focused button already fires that button's click.
        const onButton = event.target instanceof Element && event.target.closest('button')
        if (onButton && (event.key === 'Enter' || event.key === ' ')) return
        event.preventDefault()
        start()
        return
      }
      const color = KEY_TO_COLOR[event.key.toLowerCase()]
      if (color) {
        event.preventDefault()
        press(color)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [canStart, start, press])

  return (
    <div className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-page bg-[radial-gradient(ellipse_at_top,var(--color-glow)_0%,transparent_60%)] px-4 text-ink transition-colors duration-300">
      <div
        aria-hidden
        className={`pointer-events-none fixed inset-0 bg-red-600 opacity-0 ${phase === 'gameover' ? 'animate-flash' : ''}`}
      />

      <header className="flex w-full max-w-xl items-center justify-between pt-6">
        <span className="font-pixel text-xs tracking-widest text-ink/70">BEST {state.best}</span>
        <div className="flex items-center gap-1">
          <ThemeButton theme={theme} onToggle={toggleTheme} />
          <MuteButton muted={muted} onToggle={() => setMutedState((m) => !m)} />
        </div>
      </header>

      <main className="flex w-full flex-1 flex-col items-center justify-center gap-8 py-6">
        <div className="text-center">
          <h1 className="font-pixel text-3xl text-ink drop-shadow-[0_4px_0_var(--color-title-shadow)] sm:text-5xl">Simon</h1>
          <p
            aria-live="polite"
            className={`mt-4 min-h-6 text-sm font-medium tracking-wide sm:text-base ${phase === 'gameover' ? 'text-danger' : 'text-ink/80'}`}
          >
            {statusText(state)}
          </p>
        </div>

        <Board state={state} lit={lit} onPress={press} onStart={start} />
      </main>

      <footer className="flex flex-col items-center gap-2 pb-6 text-xs text-ink/60">
        <p className="hidden pointer-fine:block">
          Keys: <Kbd>Q</Kbd> <Kbd>W</Kbd> <Kbd>A</Kbd> <Kbd>S</Kbd> or <Kbd>1</Kbd>–<Kbd>4</Kbd>
        </p>
        <p>© {copyrightYears()} Tirth Shroff</p>
      </footer>
    </div>
  )
}

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="rounded border border-ink/20 bg-ink/5 px-1.5 py-0.5 font-mono text-[0.7rem] text-ink/70">
      {children}
    </kbd>
  )
}
