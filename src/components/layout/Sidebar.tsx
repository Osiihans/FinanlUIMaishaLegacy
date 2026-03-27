import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../../store/AppContext'
import { useAuth } from '../../API/AuthContext'
import { canAccess, type ModulePermissions } from '../../API/permissions'
import type { UserRole } from '../../API/permissions'

interface NavItem {
  to: string
  label: string
  icon: React.ReactNode
  badge?: number
  module: keyof ModulePermissions
}

interface NavSection {
  label: string
  items: NavItem[]
}

const Icon = ({ d, d2 }: { d: string; d2?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
    {d2 && <path d={d2} />}
  </svg>
)

const navSections: NavSection[] = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', module: 'dashboard', icon: <Icon d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" /> },
      { to: '/schedule', label: 'Schedule', module: 'schedule', icon: <Icon d="M3 4h18v2H3zM3 10h18M8 2v4M16 2v4" d2="M3 4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H3z" /> },
    ],
  },
  {
    label: 'Case Management',
    items: [
      { to: '/deceased', label: 'Deceased', module: 'deceased', icon: <Icon d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /> },
      { to: '/case-tracker', label: 'Case Tracker', module: 'case-tracker', icon: <Icon d="M22 12h-4l-3 9L9 3l-3 9H2" />, badge: 3 },
      { to: '/deceased/intake', label: 'Quick Intake', module: 'deceased', icon: <Icon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M12 18v-6M9 15h6" /> },
    ],
  },
  {
    label: 'Clinical',
    items: [
      { to: '/autopsy', label: 'Autopsy', module: 'autopsy', icon: <Icon d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM9 9h.01M15 9h.01M9 15h6" /> },
      { to: '/embalming', label: 'Embalming', module: 'embalming', icon: <Icon d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18" /> },
      { to: '/preparation', label: 'Preparation', module: 'preparation', icon: <Icon d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /> },
      { to: '/viewing', label: 'Viewing', module: 'viewing', icon: <Icon d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" d2="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" /> },
      { to: '/release', label: 'Release Mgmt', module: 'release', icon: <Icon d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6v6l4 2" /> },
    ],
  },
  {
    label: 'Facilities',
    items: [
      { to: '/cold-room', label: 'Cold Room', module: 'cold-room', icon: <Icon d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /> },
      { to: '/transport', label: 'Transport', module: 'transport', icon: <Icon d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8zM5.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" /> },
    ],
  },
  {
    label: 'People',
    items: [
      { to: '/family', label: 'Family', module: 'family', icon: <Icon d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /> },
      { to: '/staff', label: 'Staff', module: 'staff', icon: <Icon d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20c0-4 3.6-7 8-7s8 3 8 7" /> },
    ],
  },
  {
    label: 'Finance & Ops',
    items: [
      { to: '/billing', label: 'Billing', module: 'billing', icon: <Icon d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /> },
      { to: '/inventory', label: 'Inventory', module: 'inventory', icon: <Icon d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /> },
      { to: '/documents', label: 'Documents', module: 'documents', icon: <Icon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6" /> },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/notifications', label: 'Communications', module: 'notifications', icon: <Icon d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /> },
      { to: '/compliance', label: 'Compliance', module: 'compliance', icon: <Icon d="M9 11l3 3L22 4" d2="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /> },
      { to: '/reports', label: 'Reports', module: 'reports', icon: <Icon d="M18 20V10M12 20V4M6 20v-6" /> },
      { to: '/audit-log', label: 'Audit Log', module: 'audit-log', icon: <Icon d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /> },
      { to: '/settings', label: 'Settings', module: 'settings', icon: <Icon d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /> },
    ],
  },
]

export default function Sidebar({ mobileOpen = false, onClose }: { mobileOpen?: boolean; onClose?: () => void }) {
  const { state } = useApp()
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const userRole = (user?.role ?? 'security') as UserRole

  return (
    <nav className={`sidebar ${state.sidebarCollapsed ? 'collapsed' : ''} ${mobileOpen ? 'open' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <svg viewBox="0 0 24 24"><path d="M12 2L3 7v7c0 4.97 3.6 9.63 9 11 5.4-1.37 9-6.03 9-11V7L12 2z" /></svg>
        </div>
        <div>
          <div className="logo-text">Lazaro</div>
          <span className="logo-sub">Mortuary System</span>
        </div>
        {/* Mobile close button */}
        {onClose && (
          <button onClick={onClose} className="sidebar-close-btn" aria-label="Close menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 20, height: 20 }}>
              <line x1={18} y1={6} x2={6} y2={18}/><line x1={6} y1={6} x2={18} y2={18}/>
            </svg>
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="sidebar-nav">
        {navSections.map(section => {
          const visibleItems = section.items.filter(item => canAccess(userRole, item.module))
          if (visibleItems.length === 0) return null
          return (
          <div key={section.label} className="nav-section">
            <div className="nav-section-label">{section.label}</div>
            {visibleItems.map(item => {
              const isActive = location.pathname === item.to ||
                (item.to !== '/dashboard' && location.pathname.startsWith(item.to))
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                  {item.badge && <span className="nav-badge">{item.badge}</span>}
                </NavLink>
              )
            })}
          </div>
          )
        })}
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <div
          className="user-card"
          onClick={() => navigate('/settings')}
          style={{ cursor: 'pointer', transition: 'background var(--transition)', borderRadius: 'var(--radius-sm)' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
          onMouseLeave={e => (e.currentTarget.style.background = '')}
          title="Go to Settings"
        >
          <div className="user-avatar">
            {(user?.initials ?? state.currentUser?.initials) ?? 'U'}
          </div>
          <div className="user-info">
            <div className="user-name">{user?.name ?? state.currentUser?.name}</div>
            <div className="user-role">{user?.role ?? state.currentUser?.role}</div>
          </div>
        </div>
        <button
          onClick={logout}
          style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 10px', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 12.5, borderRadius: 'var(--radius-sm)', transition: 'all var(--transition)', marginTop: 4 }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.1)'; (e.currentTarget as HTMLButtonElement).style.color = '#f87171' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'none'; (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.4)' }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16, flexShrink: 0 }}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1={21} y1={12} x2={9} y2={12}/>
          </svg>
          Sign Out
        </button>
      </div>
    </nav>
  )
}
