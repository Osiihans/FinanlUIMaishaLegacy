import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../API/AuthContext'

export default function ChangePasswordPage() {
  const { user, changePassword, isLoading, error, clearError } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ current: '', newPw: '', confirm: '' })
  const [localError, setLocalError] = useState('')
  const [success, setSuccess] = useState(false)

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    clearError(); setLocalError('')
    setForm(p => ({ ...p, [k]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.newPw !== form.confirm) { setLocalError('New passwords do not match'); return }
    if (form.newPw.length < 8) { setLocalError('Password must be at least 8 characters'); return }
    try {
      await changePassword(form.current, form.newPw)
      setSuccess(true)
      setTimeout(() => navigate('/dashboard', { replace: true }), 1500)
    } catch { /* error shown via context */ }
  }

  const displayError = localError || error

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 420, background: 'var(--card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', padding: '36px 32px', animation: 'fadeUp 0.3s ease' }}>
        {/* Icon */}
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={1.8} style={{ width: 28, height: 28 }}>
            <rect x={3} y={11} width={18} height={11} rx={2} ry={2}/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>

        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, marginBottom: 6 }}>
            {user?.mustChangePassword ? 'Set Your Password' : 'Change Password'}
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.5 }}>
            {user?.mustChangePassword
              ? 'You were given a temporary password. Please set a new one before continuing.'
              : 'Update your account password below.'}
          </div>
        </div>

        {success ? (
          <div className="auth-success" style={{ textAlign: 'center' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth={2} style={{ width: 32, height: 32, margin: '0 auto 8px', display: 'block' }}><polyline points="20 6 9 17 4 12"/></svg>
            Password changed! Redirecting…
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {displayError && (
              <div className="auth-error">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 16, height: 16, flexShrink: 0 }}><circle cx={12} cy={12} r={10}/><line x1={12} y1={8} x2={12} y2={12}/><line x1={12} y1={16} x2={12.01} y2={16}/></svg>
                {displayError}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">{user?.mustChangePassword ? 'Temporary Password' : 'Current Password'}</label>
              <input className="form-input" type="password" required autoComplete="current-password" placeholder="••••••••" value={form.current} onChange={set('current')} />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input className="form-input" type="password" required autoComplete="new-password" placeholder="Min. 8 characters" value={form.newPw} onChange={set('newPw')} />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input className="form-input" type="password" required autoComplete="new-password" placeholder="Repeat new password" value={form.confirm} onChange={set('confirm')}
                style={{ borderColor: form.confirm && form.confirm !== form.newPw ? 'var(--red)' : '' }} />
            </div>

            <button type="submit" className="btn btn-primary" style={{ height: 48, fontSize: '1rem' }} disabled={isLoading}>
              {isLoading ? <><span className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Saving…</> : 'Set New Password'}
            </button>

            {!user?.mustChangePassword && (
              <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
            )}
          </form>
        )}
      </div>
    </div>
  )
}
