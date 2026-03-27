import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

interface Shortcut {
  key: string
  meta?: boolean
  ctrl?: boolean
  action: () => void
}

export function useKeyboardShortcuts(shortcuts: Shortcut[]) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't fire when typing in inputs
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) return
      for (const s of shortcuts) {
        const metaMatch = s.meta ? e.metaKey : true
        const ctrlMatch = s.ctrl ? e.ctrlKey : true
        if (e.key.toLowerCase() === s.key.toLowerCase() && metaMatch && ctrlMatch) {
          e.preventDefault()
          s.action()
          return
        }
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [shortcuts])
}

// Global app shortcuts — used in Layout
export function useAppShortcuts(opts: {
  focusSearch: () => void
  toggleSidebar: () => void
}) {
  const navigate = useNavigate()
  useKeyboardShortcuts([
    { key: 'k', action: opts.focusSearch },
    { key: 'b', action: opts.toggleSidebar },
    { key: 'n', action: () => navigate('/deceased/intake') },
    { key: 'd', action: () => navigate('/dashboard') },
  ])
}
