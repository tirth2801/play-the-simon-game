import type { ComponentProps } from 'react'

export function IconButton({ className = '', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={`grid size-10 cursor-pointer place-items-center rounded-full text-ink/70 transition hover:bg-ink/10 hover:text-ink focus-visible:outline-2 focus-visible:outline-ink ${className}`}
      {...props}
    />
  )
}
