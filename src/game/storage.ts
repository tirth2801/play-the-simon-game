// localStorage can throw (Safari private mode, blocked storage), so every access is guarded.
export function readNumber(key: string): number {
  try {
    const value = Number(localStorage.getItem(key))
    return Number.isFinite(value) ? value : 0
  } catch {
    return 0
  }
}

export function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

export function readString(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function write(key: string, value: number | boolean | string): void {
  try {
    localStorage.setItem(key, typeof value === 'boolean' ? (value ? '1' : '0') : String(value))
  } catch {
    // Persistence is best effort.
  }
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // Persistence is best effort.
  }
}
