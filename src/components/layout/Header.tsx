import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../store/AppContext'
import { useAuth } from '../../API/AuthContext'
import { ROLE_LABELS } from '../../API/permissions'
import Modal from '../ui/Modal'
import QuickIntakeForm from '../forms/QuickIntakeForm'
import SearchBar from './SearchBar'

export default function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const { state, toggleNotifPanel, unreadCount, toggleDarkMode } = useApp()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [intakeOpen, setIntakeOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [profileModalOpen, setProfileModalOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const displayInitials = user?.initials ?? state.currentUser?.initials ?? 'U'
  const displayName = user?.name ?? state.currentUser?.name ?? 'User'
  const displayRole = user?.role ?? state.currentUser?.role ?? ''
  const displayRoleLabel = ROLE_LABELS[displayRole as keyof typeof ROLE_LABELS] ?? displayRole
  const displayEmail = user?.email ?? 'admin@lazaro.co.ke'
  const displayDept = user?.department ?? state.currentUser?.department ?? ''

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') setMobileSearchOpen(false)
  }

  return (
    <>
      <header className="header">
        <button className="collapse-btn" onClick={onMenuClick} aria-label="Toggle sidebar">
          <svg fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <line x1={3} y1={12} x2={21} y2={12} />
            <line x1={3} y1={6} x2={21} y2={6} />
            <line x1={3} y1={18} x2={21} y2={18} />
          </svg>
        </button>

        <SearchBar />

        {mobileSearchOpen && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 'var(--header-height)', background: 'var(--card)', display: 'flex', alignItems: 'center', padding: '0 16px', gap: 10, zIndex: 10 }}>
            <input autoFocus type="search" className="form-input" placeholder="Search cases, records…" onKeyDown={handleSearch} style={{ flex: 1 }} />
            <button className="icon-btn" onClick={() => setMobileSearchOpen(false)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><line x1={18} y1={6} x2={6} y2={18}/><line x1={6} y1={6} x2={18} y2={18}/></svg>
            </button>
          </div>
        )}

        <div className="header-actions">
          <button className="icon-btn mobile-search-btn" title="Search" onClick={() => setMobileSearchOpen(true)}>
            <svg viewBox="0 0 24 24"><circle cx={11} cy={11} r={8}/><line x1={21} y1={21} x2={16.65} y2={16.65}/></svg>
          </button>

          <button className="icon-btn" title="New admission (N)" onClick={() => setIntakeOpen(true)}>
            <svg viewBox="0 0 24 24"><line x1={12} y1={5} x2={12} y2={19} /><line x1={5} y1={12} x2={19} y2={12} /></svg>
          </button>

          <button className="icon-btn" title={state.darkMode ? 'Light mode' : 'Dark mode'} onClick={toggleDarkMode}>
            {state.darkMode
              ? <svg viewBox="0 0 24 24"><circle cx={12} cy={12} r={5}/><line x1={12} y1={1} x2={12} y2={3}/><line x1={12} y1={21} x2={12} y2={23}/><line x1={4.22} y1={4.22} x2={5.64} y2={5.64}/><line x1={18.36} y1={18.36} x2={19.78} y2={19.78}/><line x1={1} y1={12} x2={3} y2={12}/><line x1={21} y1={12} x2={23} y2={12}/><line x1={4.22} y1={19.78} x2={5.64} y2={18.36}/><line x1={18.36} y1={5.64} x2={19.78} y2={4.22}/></svg>
              : <svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            }
          </button>

          <button className="icon-btn" title="Notifications" onClick={toggleNotifPanel}>
            <svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            {unreadCount > 0 && <span className="notif-dot" />}
          </button>

          {/* Avatar + dropdown */}
          <div ref={dropdownRef} style={{ position: 'relative' }}>
            <button
              className="header-avatar"
              title="My profile"
              onClick={() => setProfileOpen(o => !o)}
              style={{ cursor: 'pointer', border: 'none', fontFamily: 'inherit', fontSize: 13, fontWeight: 600 }}
            >
              {displayInitials}
            </button>

            {profileOpen && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 10px)', right: 0,
                background: 'var(--card)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)',
                minWidth: 220, zIndex: 200, animation: 'fadeUp 0.18s ease',
                overflow: 'hidden',
              }}>
                {/* User info header */}
                <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, color: 'white', flexShrink: 0 }}>
                    {displayInitials}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayEmail}</div>
                    <div style={{ fontSize: 11, color: 'var(--accent)', marginTop: 2 }}>{displayRoleLabel}</div>
                  </div>
                </div>

                {/* Menu items */}
                {[
                  { icon: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', label: 'View Profile', action: () => { setProfileOpen(false); setProfileModalOpen(true) } },
                  { icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z', label: 'Settings', action: () => { setProfileOpen(false); navigate('/settings') } },
                  { icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', label: 'Change Password', action: () => { setProfileOpen(false); navigate('/change-password') } },
                ].map(item => (
                  <button key={item.label} onClick={item.action} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13.5, color: 'var(--text)', textAlign: 'left', transition: 'background var(--transition)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--light)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16, flexShrink: 0, color: 'var(--muted)' }}><path d={item.icon}/></svg>
                    {item.label}
                  </button>
                ))}

                <div style={{ borderTop: '1px solid var(--border)', margin: '4px 0' }} />

                <button onClick={() => { setProfileOpen(false); logout() }} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13.5, color: 'var(--red)', textAlign: 'left', transition: 'background var(--transition)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#fef2f2')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16, flexShrink: 0 }}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1={21} y1={12} x2={9} y2={12}/></svg>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Quick Intake Modal */}
      <Modal isOpen={intakeOpen} onClose={() => setIntakeOpen(false)} title="Quick Intake — New Admission" size="lg">
        <QuickIntakeForm onSuccess={() => setIntakeOpen(false)} />
      </Modal>

      {/* Profile Modal */}
      <Modal isOpen={profileModalOpen} onClose={() => setProfileModalOpen(false)} title="My Profile" size="md">
        <div>
          {/* Avatar + name */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24, padding: '20px', background: 'var(--light)', borderRadius: 'var(--radius)' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: 'white', flexShrink: 0, boxShadow: '0 4px 16px rgba(15,201,184,0.3)' }}>
              {displayInitials}
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>{displayName}</div>
              <div style={{ color: 'var(--muted)', fontSize: 13.5, marginTop: 2 }}>{displayEmail}</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <span className="badge badge-teal">{displayRole}</span>
                <span className="badge badge-blue">{displayDept}</span>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="form-grid">
            {[
              ['Full Name', displayName],
              ['Email', displayEmail],
              ['Role', displayRole],
              ['Department', displayDept],
            ].map(([label, value]) => (
              <div key={label} className="form-group">
                <label className="form-label">{label}</label>
                <input className="form-input" defaultValue={value} />
              </div>
            ))}
            <div className="form-group form-full">
              <label className="form-label">Change Password</label>
              <input className="form-input" type="password" placeholder="New password (leave blank to keep current)" />
            </div>
            <div className="form-group form-full">
              <label className="form-label">Confirm New Password</label>
              <input className="form-input" type="password" placeholder="Confirm new password" />
            </div>
          </div>

          <div className="form-footer">
            <button className="btn btn-ghost" onClick={() => setProfileModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => setProfileModalOpen(false)}>Save Changes</button>
          </div>
        </div>
      </Modal>
    </>
  )
}
