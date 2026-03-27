import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useApp } from '../../store/AppContext'
import { useAppShortcuts } from '../../hooks/useKeyboardShortcuts'
import Sidebar from './Sidebar'
import Header from './Header'
import NotificationPanel from './NotificationPanel'
import PageTransition from './PageTransition'

function OfflineBanner() {
  const [offline, setOffline] = useState(!navigator.onLine)
  useEffect(() => {
    const on = () => setOffline(false)
    const off = () => setOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])
  if (!offline) return null
  return (
    <div style={{ background: '#b45309', color: 'white', padding: '8px 20px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, position: 'sticky', top: 'var(--header-height)', zIndex: 49 }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 16, height: 16, flexShrink: 0 }}><line x1={1} y1={1} x2={23} y2={23}/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55M5 12.55a10.94 10.94 0 0 1 5.17-2.39M10.71 5.05A16 16 0 0 1 22.56 9M1.42 9a15.91 15.91 0 0 1 4.7-2.88M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/></svg>
      <strong>You're offline.</strong> The app is still usable — changes will sync when you reconnect.
    </div>
  )
}

function isMobile() {
  return typeof window !== 'undefined' && window.innerWidth <= 768
}

export default function Layout() {
  const { state, closeNotifPanel, toggleSidebar } = useApp()
  const location = useLocation()
  // On mobile: sidebarOpen tracks drawer state separately
  const [mobileOpen, setMobileOpen] = useState(false)

  const openSidebar = () => setMobileOpen(true)
  const closeSidebar = () => setMobileOpen(false)
  const handleToggle = () => {
    if (isMobile()) {
      setMobileOpen(o => !o)
    } else {
      toggleSidebar()
    }
  }

  // Close mobile drawer on navigation
  useEffect(() => {
    closeSidebar()
    closeNotifPanel()
  }, [location.pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  // Close on resize to desktop
  useEffect(() => {
    const handler = () => { if (!isMobile()) closeSidebar() }
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  useAppShortcuts({
    focusSearch: () => document.querySelector<HTMLInputElement>('.search-bar input')?.focus(),
    toggleSidebar: handleToggle,
  })

  return (
    <div className="app">
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay${mobileOpen ? ' active' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* Sidebar — gets .open on mobile when drawer is open */}
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={closeSidebar}
      />

      <div className={`main ${state.sidebarCollapsed ? 'collapsed' : ''}`}>
        <Header onMenuClick={handleToggle} />
        <OfflineBanner />
        <PageTransition />
      </div>

      <NotificationPanel />
    </div>
  )
}
