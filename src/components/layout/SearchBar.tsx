import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { sampleCases, sampleStaff, sampleInvoices, sampleAutopsyCases, sampleVehicles, getFullName } from '../../data/sampleData'

interface Suggestion {
  id: string
  label: string
  sub: string
  icon: string
  path: string
}

function buildSuggestions(q: string): Suggestion[] {
  if (!q || q.length < 2) return []
  const lq = q.toLowerCase()
  const results: Suggestion[] = []

  sampleCases.forEach(c => {
    const name = getFullName(c)
    if (name.toLowerCase().includes(lq) || c.case_number.toLowerCase().includes(lq)) {
      results.push({ id: 'c' + c.id, label: name, sub: c.case_number + ' · ' + c.status, icon: '👤', path: '/case-tracker/' + c.id })
    }
  })

  sampleStaff.forEach(s => {
    const name = s.first_name + ' ' + s.last_name
    if (name.toLowerCase().includes(lq) || s.role.toLowerCase().includes(lq)) {
      results.push({ id: 's' + s.id, label: name, sub: s.role + ' · ' + s.department, icon: '🏥', path: '/staff' })
    }
  })

  sampleInvoices.forEach(inv => {
    if (inv.invoice_number.toLowerCase().includes(lq) || inv.family_name.toLowerCase().includes(lq)) {
      results.push({ id: 'i' + inv.id, label: inv.invoice_number, sub: inv.family_name + ' · KES ' + inv.total_amount.toLocaleString(), icon: '💳', path: '/billing' })
    }
  })

  sampleAutopsyCases.forEach(a => {
    if (a.autopsy_number.toLowerCase().includes(lq) || a.deceased_name.toLowerCase().includes(lq)) {
      results.push({ id: 'a' + a.id, label: a.autopsy_number, sub: a.deceased_name + ' · ' + a.status, icon: '🔬', path: '/autopsy' })
    }
  })

  sampleVehicles.forEach(v => {
    if (v.registration_number.toLowerCase().includes(lq) || v.type.toLowerCase().includes(lq)) {
      results.push({ id: 'v' + v.id, label: v.registration_number, sub: v.make + ' ' + v.model + ' · ' + v.status, icon: '🚐', path: '/transport' })
    }
  })

  return results.slice(0, 8)
}

export default function SearchBar() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [active, setActive] = useState(-1)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setSuggestions(buildSuggestions(query))
    setActive(-1)
    setOpen(query.length >= 2)
  }, [query])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Global K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'k' && !['INPUT','TEXTAREA','SELECT'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  const go = (path: string) => {
    navigate(path)
    setQuery('')
    setOpen(false)
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(a + 1, suggestions.length - 1)) }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setActive(a => Math.max(a - 1, -1)) }
    if (e.key === 'Enter') {
      if (active >= 0 && suggestions[active]) { go(suggestions[active].path); return }
      if (query.trim()) { go('/deceased?search=' + encodeURIComponent(query.trim())) }
      setOpen(false)
    }
    if (e.key === 'Escape') { setOpen(false); setQuery('') }
  }

  return (
    <div ref={ref} className="search-bar" style={{ position: 'relative' }}>
      <span className="search-icon">
        <svg viewBox="0 0 24 24"><circle cx={11} cy={11} r={8}/><line x1={21} y1={21} x2={16.65} y2={16.65}/></svg>
      </span>
      <input
        ref={inputRef}
        type="search"
        placeholder="Search cases, staff, invoices… (K)"
        value={query}
        onChange={e => setQuery(e.target.value)}
        onKeyDown={handleKey}
        onFocus={() => query.length >= 2 && setOpen(true)}
        autoComplete="off"
      />
      {query && (
        <button onClick={() => { setQuery(''); setOpen(false) }} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 14, height: 14 }}><line x1={18} y1={6} x2={6} y2={18}/><line x1={6} y1={6} x2={18} y2={18}/></svg>
        </button>
      )}

      {open && suggestions.length > 0 && (
        <div style={{ position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)', zIndex: 300, overflow: 'hidden', animation: 'fadeUp 0.15s ease' }}>
          {suggestions.map((s, i) => (
            <div
              key={s.id}
              onClick={() => go(s.path)}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', cursor: 'pointer', background: i === active ? 'var(--accent-dim)' : 'transparent', borderBottom: i < suggestions.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.1s' }}
              onMouseEnter={() => setActive(i)}
            >
              <span style={{ fontSize: 18, flexShrink: 0 }}>{s.icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 500, fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {highlightMatch(s.label, query)}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 1 }}>{s.sub}</div>
              </div>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 14, height: 14, color: 'var(--muted)', flexShrink: 0 }}><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </div>
          ))}
          <div style={{ padding: '8px 14px', fontSize: 11.5, color: 'var(--muted)', background: 'var(--light)', display: 'flex', justifyContent: 'space-between' }}>
            <span>↑↓ navigate · Enter to go · Esc to close</span>
            <span>{suggestions.length} result{suggestions.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      )}

      {open && query.length >= 2 && suggestions.length === 0 && (
        <div style={{ position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)', zIndex: 300, padding: '16px 14px', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
          No results for "<strong style={{ color: 'var(--text)' }}>{query}</strong>"
        </div>
      )}
    </div>
  )
}

function highlightMatch(text: string, query: string) {
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark style={{ background: 'rgba(15,201,184,0.25)', color: 'inherit', borderRadius: 2, padding: '0 1px' }}>{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  )
}
