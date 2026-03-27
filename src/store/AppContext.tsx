import { createContext, useContext, useReducer, type ReactNode } from 'react'
import type { AppState, Notification } from '../types'
import { sampleNotifications } from '../data/sampleData'

// ─── STATE & ACTIONS ──────────────────────────────
type Action =
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_SIDEBAR'; payload: boolean }
  | { type: 'TOGGLE_NOTIF_PANEL' }
  | { type: 'CLOSE_NOTIF_PANEL' }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'MARK_ALL_READ' }
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'TOGGLE_DARK_MODE' }

const initialState: AppState = {
  sidebarCollapsed: typeof window !== 'undefined' && window.innerWidth < 768,
  notifPanelOpen: false,
  darkMode: (() => {
    const saved = localStorage.getItem('lazaro_dark_mode')
    const dark = saved === 'true'
    if (dark) document.documentElement.setAttribute('data-theme', 'dark')
    return dark
  })(),
  currentUser: null,
  notifications: sampleNotifications,
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed }
    case 'SET_SIDEBAR':
      return { ...state, sidebarCollapsed: action.payload }
    case 'TOGGLE_NOTIF_PANEL':
      return { ...state, notifPanelOpen: !state.notifPanelOpen }
    case 'CLOSE_NOTIF_PANEL':
      return { ...state, notifPanelOpen: false }
    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(n =>
          n.id === action.payload ? { ...n, is_read: true } : n
        ),
      }
    case 'MARK_ALL_READ':
      return {
        ...state,
        notifications: state.notifications.map(n => ({ ...n, is_read: true })),
      }
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
      }
    case 'TOGGLE_DARK_MODE': {
      const dark = !state.darkMode
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : '')
      localStorage.setItem('lazaro_dark_mode', String(dark))
      return { ...state, darkMode: dark }
    }
    default:
      return state
  }
}

// ─── CONTEXT ──────────────────────────────────────
interface AppContextValue {
  state: AppState
  toggleSidebar: () => void
  toggleNotifPanel: () => void
  closeNotifPanel: () => void
  markRead: (id: string) => void
  markAllRead: () => void
  toggleDarkMode: () => void
  unreadCount: number
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const unreadCount = state.notifications.filter(n => !n.is_read).length

  return (
    <AppContext.Provider
      value={{
        state,
        toggleSidebar: () => dispatch({ type: 'TOGGLE_SIDEBAR' }),
        toggleNotifPanel: () => dispatch({ type: 'TOGGLE_NOTIF_PANEL' }),
        closeNotifPanel: () => dispatch({ type: 'CLOSE_NOTIF_PANEL' }),
        markRead: (id) => dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id }),
        markAllRead: () => dispatch({ type: 'MARK_ALL_READ' }),
        toggleDarkMode: () => dispatch({ type: 'TOGGLE_DARK_MODE' }),
        unreadCount,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
