import type { Color } from '../game/logic'

interface PadStyle {
  label: string
  hotkey: string
  shape: string
  base: string
  lit: string
  hint: string
}

// Full class strings so Tailwind can detect them at build time.
const PAD_STYLES: Record<Color, PadStyle> = {
  green: {
    label: 'Green',
    hotkey: 'Q',
    shape: 'rounded-tl-full',
    base: 'bg-emerald-600',
    lit: 'bg-emerald-300 shadow-[0_0_60px_12px_rgba(52,211,153,0.75)]',
    hint: 'right-[42%] bottom-[42%]',
  },
  red: {
    label: 'Red',
    hotkey: 'W',
    shape: 'rounded-tr-full',
    base: 'bg-rose-600',
    lit: 'bg-rose-300 shadow-[0_0_60px_12px_rgba(251,113,133,0.75)]',
    hint: 'left-[42%] bottom-[42%]',
  },
  yellow: {
    label: 'Yellow',
    hotkey: 'A',
    shape: 'rounded-bl-full',
    base: 'bg-amber-400',
    lit: 'bg-amber-200 shadow-[0_0_60px_12px_rgba(252,211,77,0.75)]',
    hint: 'right-[42%] top-[42%]',
  },
  blue: {
    label: 'Blue',
    hotkey: 'S',
    shape: 'rounded-br-full',
    base: 'bg-sky-600',
    lit: 'bg-sky-300 shadow-[0_0_60px_12px_rgba(56,189,248,0.75)]',
    hint: 'left-[42%] top-[42%]',
  },
}

interface PadProps {
  color: Color
  lit: boolean
  disabled: boolean
  dimmed: boolean
  onPress: (color: Color) => void
}

export function Pad({ color, lit, disabled, dimmed, onPress }: PadProps) {
  const style = PAD_STYLES[color]
  return (
    <button
      type="button"
      aria-label={`${style.label} pad`}
      aria-keyshortcuts={style.hotkey}
      disabled={disabled}
      onClick={() => onPress(color)}
      className={[
        'relative transition-[background-color,box-shadow,filter,opacity] duration-100',
        'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink',
        style.shape,
        lit ? `z-10 ${style.lit}` : `${style.base} shadow-[inset_0_-14px_30px_rgba(0,0,0,0.35)]`,
        disabled ? 'cursor-default' : 'cursor-pointer hover:brightness-110 active:brightness-125',
        dimmed && !lit ? 'brightness-75 saturate-90' : '',
      ].join(' ')}
    >
      <span
        aria-hidden
        className={`font-pixel absolute hidden text-[0.6rem] text-black/40 pointer-fine:block ${style.hint}`}
      >
        {style.hotkey}
      </span>
    </button>
  )
}
