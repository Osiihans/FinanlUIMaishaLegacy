import { useNavigate } from 'react-router-dom'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', gap: 16 }}>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 80, fontWeight: 700, color: 'var(--border)' }}>404</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>Page Not Found</div>
      <div style={{ fontSize: 14, color: 'var(--muted)' }}>The page you're looking for doesn't exist or has been moved.</div>
      <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Return to Dashboard</button>
    </div>
  )
}
