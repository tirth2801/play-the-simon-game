import { useCallback, useEffect, useState } from 'react'
import { readString, remove, write } from './game/storage'

export type Theme = 'light' | 'dark'

// The inline script in index.html reads the same key to set the theme before first paint.
const THEME_KEY = 'simon:theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function systemTheme(): Theme {
  return window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light'
}

function storedTheme(): Theme | null {
  const value = readString(THEME_KEY)
  return value === 'light' || value === 'dark' ? value : null
}

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  const page = getComputedStyle(root).getPropertyValue('--page').trim()
  if (page) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', page)
}

/** Follows the OS color scheme until the player picks a theme. */
export function useTheme() {
  const [chosen, setChosen] = useState<Theme | null>(storedTheme)
  const [system, setSystem] = useState<Theme>(systemTheme)
  const theme = chosen ?? system

  useEffect(() => {
    const query = window.matchMedia?.(DARK_QUERY)
    if (!query) return
    const onChange = () => setSystem(query.matches ? 'dark' : 'light')
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const toggle = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    // Picking the OS theme goes back to following the OS.
    if (next === system) {
      remove(THEME_KEY)
      setChosen(null)
    } else {
      write(THEME_KEY, next)
      setChosen(next)
    }
  }, [theme, system])

  return { theme, toggle }
}
