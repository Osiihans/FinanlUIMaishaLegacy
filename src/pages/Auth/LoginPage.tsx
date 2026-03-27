import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../../API/AuthContext'

const EyeOpen = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx={12} cy={12} r={3}/></svg>
const EyeOff = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1={1} y1={1} x2={23} y2={23}/></svg>

export default function LoginPage() {
  const { login, isLoading, error, clearError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [remember, setRemember] = useState(false)

  useEffect(() => { clearError() }, [email, password]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await login(email, password)
  }

  // Navigate after successful login (error will be null)
  useEffect(() => {
    if (!isLoading && !error && email) {
      // Check if login succeeded by seeing if user is now in localStorage
      const session = localStorage.getItem('lazaro_session')
      if (session) navigate(from, { replace: true })
    }
  }, [isLoading]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="auth-shell">
      {/* Brand */}
      <div className="auth-brand">
        <div className="auth-brand-logo">
          <div className="auth-brand-icon">
            <svg viewBox="0 0 24 24"><path d="M12 2L3 7v7c0 4.97 3.6 9.63 9 11 5.4-1.37 9-6.03 9-11V7L12 2z" fill="white"/></svg>
          </div>
          <div>
            <div className="auth-brand-name">Lazaro Mortuary</div>
            <div className="auth-brand-tagline">Management System</div>
          </div>
        </div>
        <h1 className="auth-brand-headline">Professional<br />Mortuary Care,<br /><span>Digitised.</span></h1>
        <p className="auth-brand-sub">A complete management platform for modern mortuaries — from intake to release, billing to compliance.</p>
        <div className="auth-features">
          {['Case & workflow tracking','Cold room management','Billing & insurance claims','Autopsy coordination','Staff & role management'].map(f => (
            <div key={f} className="auth-feature"><div className="auth-feature-dot" />{f}</div>
          ))}
        </div>
      </div>

      {/* Form */}
      <div className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-form-title">Welcome back</div>
          <div className="auth-form-sub">Sign in to your account to continue</div>

          {error && (
            <div className="auth-error">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 16, height: 16, flexShrink: 0 }}><circle cx={12} cy={12} r={10}/><line x1={12} y1={8} x2={12} y2={12}/><line x1={12} y1={16} x2={12.01} y2={16}/></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input className="form-input" type="email" required autoComplete="email" placeholder="you@yourfacility.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Password</label>
                <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 500 }}>Forgot password?</Link>
              </div>
              <div className="password-wrap">
                <input className="form-input" type={showPw ? 'text' : 'password'} required autoComplete="current-password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
                <button type="button" className="password-toggle" onClick={() => setShowPw(p => !p)}>
                  {showPw ? <EyeOff /> : <EyeOpen />}
                </button>
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.875rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} style={{ accentColor: 'var(--accent)' }} />
              Remember me for 30 days
            </label>

            <button type="submit" className="btn btn-primary" style={{ height: 48, fontSize: '1rem' }} disabled={isLoading}>
              {isLoading ? <><span className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Signing in…</> : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider">or</div>

          {/* Demo credentials */}
          <div style={{ background: 'var(--light)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '12px 14px', fontSize: '0.8rem', color: 'var(--muted)' }}>
            <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>Demo accounts</div>
            {[
              { role: 'Owner / Director',       email: 'admin@lazaro.co.ke',         pw: 'admin123' },
              { role: 'Senior Pathologist',      email: 'sr.path@lazaro.co.ke',       pw: 'demo123' },
              { role: 'Pathologist',             email: 'path@lazaro.co.ke',          pw: 'demo123' },
              { role: 'Mortuary Technician',     email: 'tech@lazaro.co.ke',          pw: 'demo123' },
              { role: 'Admin Officer',           email: 'admin.officer@lazaro.co.ke', pw: 'demo123' },
              { role: 'Finance Officer',         email: 'finance@lazaro.co.ke',       pw: 'demo123' },
              { role: 'Transport Officer',       email: 'transport@lazaro.co.ke',     pw: 'demo123' },
              { role: 'Security Officer',        email: 'security@lazaro.co.ke',      pw: 'demo123' },
            ].map(d => (
              <div key={d.email} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderBottom: '1px solid var(--border)', gap: 8 }}>
                <span style={{ fontWeight: 500, color: 'var(--text)', minWidth: 140 }}>{d.role}</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--muted)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.pw}</span>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', fontSize: '0.8rem', padding: 0, flexShrink: 0 }}
                  onClick={() => { setEmail(d.email); setPassword(d.pw) }}>
                  Use →
                </button>
              </div>
            ))}
          </div>

          <div className="auth-footer-link" style={{ marginTop: 20 }}>
            Own a mortuary? <Link to="/register">Register your facility</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
