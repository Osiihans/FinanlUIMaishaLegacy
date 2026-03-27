import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../API/BaseApi'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      await api.post('/auth/forgot-password', { email })
    } catch {
      // Silently succeed even if API is unavailable — don't reveal if email exists
    } finally {
      setLoading(false)
      setSent(true)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-brand">
        <div className="auth-brand-logo">
          <div className="auth-brand-icon">
            <svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          </div>
          <div>
            <div className="auth-brand-name">Lazaro Mortuary</div>
            <div className="auth-brand-tagline">Management System</div>
          </div>
        </div>
        <h1 className="auth-brand-headline">
          Reset your<br /><span>password</span>
        </h1>
        <p className="auth-brand-sub">
          Enter your registered email address and we'll send you a secure link to reset your password.
        </p>
      </div>

      <div className="auth-panel">
        <div className="auth-form-wrap">
          {sent ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, background: 'var(--stat-green-bg)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 32, height: 32 }}>
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div className="auth-form-title" style={{ textAlign: 'center' }}>Check your email</div>
              <div className="auth-form-sub" style={{ textAlign: 'center' }}>
                If <strong>{email}</strong> is registered, you'll receive a password reset link shortly. Check your spam folder if you don't see it.
              </div>
              <Link to="/login" className="btn btn-primary" style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
                Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              <div className="auth-form-title">Forgot password?</div>
              <div className="auth-form-sub">Enter your email and we'll send you a reset link</div>

              {error && <div className="auth-error">{error}</div>}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Email address</label>
                  <input
                    className="form-input"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@lazaro.co.ke"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ height: 44, fontSize: 15 }} disabled={loading}>
                  {loading
                    ? <><span className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Sending…</>
                    : 'Send Reset Link'
                  }
                </button>
              </form>

              <div className="auth-footer-link">
                <Link to="/login">← Back to Sign In</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
