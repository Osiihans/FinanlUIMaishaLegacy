import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CaseStatusBadge, PriorityBadge } from './Badge'
import Avatar from './Avatar'
import type { PersonalInfo } from '../../types'
import { getFullName } from '../../data/sampleData'

interface Props {
  case_: PersonalInfo | null
  onClose: () => void
}

export default function CaseDrawer({ case_: c, onClose }: Props) {
  const navigate = useNavigate()

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  if (!c) return null
  const name = getFullName(c)
  const kin = c.next_of_keen_info[0]
  const room = c.storage_assignment[0]

  return (
    <>
      {/* Overlay */}
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 400, animation: 'fadeIn 0.2s ease' }} />

      {/* Drawer */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: 380, maxWidth: '92vw',
        background: 'var(--card)', zIndex: 401, boxShadow: '-8px 0 40px rgba(0,0,0,0.18)',
        display: 'flex', flexDirection: 'column', overflowY: 'auto',
        animation: 'slideInRight 0.28s cubic-bezier(0.25,0.46,0.45,0.94)',
      }}>
        {/* Header */}
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 14, position: 'sticky', top: 0, background: 'var(--card)', zIndex: 1 }}>
          <Avatar name={name} size={48} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{c.case_number}</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
              <CaseStatusBadge status={c.status} />
              <PriorityBadge priority={c.priority} />
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 6, borderRadius: 'var(--radius-sm)', flexShrink: 0 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 20, height: 20 }}><line x1={18} y1={6} x2={6} y2={18}/><line x1={6} y1={6} x2={18} y2={18}/></svg>
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Key info */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              ['Gender', c.gender],
              ['Age', c.age_person ? c.age_person + ' yrs' : '—'],
              ['Date of Death', c.date_of_death],
              ['Days in Care', String(c.days_in_care ?? 0)],
              ['Cold Room', room?.cold_room_name ?? '—'],
              ['Slot', room?.slot_number ?? '—'],
            ].map(([l, v]) => (
              <div key={l} style={{ background: 'var(--light)', borderRadius: 'var(--radius-sm)', padding: '10px 12px' }}>
                <div style={{ fontSize: 10.5, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 3 }}>{l}</div>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{v}</div>
              </div>
            ))}
          </div>

          {/* Medical */}
          {c.medical_info[0] && (
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Medical</div>
              {[
                ['Cause of Death', c.medical_info[0].primary_cause_of_death],
                ['Manner', c.medical_info[0].manner_of_death],
                ['ICD-10', c.medical_info[0].icd_10_code ?? '—'],
                ['Certifying Doctor', c.medical_info[0].certifying_doctor ?? '—'],
              ].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                  <span style={{ color: 'var(--muted)' }}>{l}</span>
                  <span style={{ fontWeight: 500, textAlign: 'right', maxWidth: '55%' }}>{v}</span>
                </div>
              ))}
            </div>
          )}

          {/* Next of Kin */}
          {kin && (
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Next of Kin</div>
              <div style={{ background: 'var(--light)', borderRadius: 'var(--radius-sm)', padding: 14 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{kin.full_name}</div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 8 }}>{kin.relationship} · {kin.authority_level}</div>
                <a href={`tel:${kin.phone_number}`} className="btn btn-secondary btn-sm" style={{ marginRight: 8 }}>
                  📞 {kin.phone_number}
                </a>
                {kin.email && <a href={`mailto:${kin.email}`} className="btn btn-ghost btn-sm">✉ Email</a>}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Close</button>
          <button className="btn btn-primary" style={{ flex: 2 }} onClick={() => { onClose(); navigate('/case-tracker/' + c.id) }}>
            Full Case Details →
          </button>
        </div>
      </div>
    </>
  )
}
