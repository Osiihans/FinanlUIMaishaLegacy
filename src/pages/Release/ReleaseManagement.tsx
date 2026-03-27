import { useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useToast } from '../../hooks/useToast'
import { usePermissions } from '../../hooks/usePermissions'
import { QRCodeSVG } from 'qrcode.react'
import { sampleReleaseRecords } from '../../data/sampleData'
import type { ReleaseRecord } from '../../types'

export default function ReleaseManagement() {
  const { showToast } = useToast()
  const { isFull } = usePermissions()
  const [initiateOpen, setInitiateOpen] = useState(false)
  const [stageFilter, setStageFilter] = useState('')
  const [reviewRecord, setReviewRecord] = useState<ReleaseRecord | null>(null)
  const [timelineRecord, setTimelineRecord] = useState<ReleaseRecord | null>(null)
  const [confirmRelease, setConfirmRelease] = useState<ReleaseRecord | null>(null)
  const [qrRecord, setQrRecord] = useState<ReleaseRecord | null>(null)
  const [docChecks, setDocChecks] = useState<Record<string, boolean>>({})

  const toggleDoc = (id: string) => setDocChecks(p => ({ ...p, [id]: !p[id] }))

  const filteredRecords = stageFilter
    ? sampleReleaseRecords.filter(r => r.stage === stageFilter)
    : sampleReleaseRecords

  return (
    <>
      <PageHeader
        title="Release Management"
        subtitle="Manage body release processes, documentation and handover"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Release Management' }]}
        actions={
          isFull('release') && (
          <button className="btn btn-primary" onClick={() => setInitiateOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
            Initiate Release
          </button>
          )
        }
      />
      <div className="stats-grid mb-24" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        <StatCard label="Awaiting Release" value={4} delta="Documentation ready" deltaType="neutral" color="amber" onClick={() => setStageFilter('Docs Pending')} />
        <StatCard label="In Process" value={2} delta="Authorization pending" deltaType="neutral" color="blue" onClick={() => setStageFilter('')} />
        <StatCard label="Released Today" value={2} delta="On schedule" deltaType="up" color="green" onClick={() => setStageFilter('Ready for Release')} />
        <StatCard label="Released This Month" value={18} color="purple" onClick={() => setStageFilter('')} />
      </div>
      <div className="card mb-20">
        <div className="card-header">
          <div><div className="card-title">Release Queue</div><div className="card-sub">Cases ready or pending release authorization</div></div>
          {stageFilter && <button className="btn btn-ghost btn-sm" onClick={() => setStageFilter('')}>Clear filter ×</button>}
        </div>
        <div className="card-body" style={{ paddingTop: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredRecords.map(r => {
              const docsOk = r.document_checklist.every(d => !d.is_required || d.is_provided)
              const stageColor = r.stage === 'Ready for Release' ? 'var(--green)' : r.stage === 'Docs Pending' ? 'var(--red)' : 'var(--amber)'
              return (
                <div key={r.id} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#10b981,#0ea5e9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 600, flexShrink: 0 }}>
                    {r.deceased_name.split(' ').map(n => n[0]).join('').slice(0,2)}
                  </div>
                  <div style={{ flex: 1, minWidth: 160 }}>
                    <div style={{ fontWeight: 600, fontSize: 14.5 }}>{r.deceased_name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{r.case_number} · In care {r.days_in_care} days · Next of kin: {r.released_to} ({r.relationship})</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 140 }}>
                    <span className={`badge ${docsOk ? 'badge-green' : 'badge-amber'}`}>Docs: {docsOk ? 'Complete' : 'Pending'}</span>
                    <span className="badge badge-gray" style={{ color: stageColor }}>{r.stage}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {r.stage === 'Ready for Release'
                      ? isFull('release') && <button className="btn btn-primary btn-sm" onClick={() => setConfirmRelease(r)}>Release Now</button>
                      : isFull('release') && <button className="btn btn-secondary btn-sm" onClick={() => setReviewRecord(r)}>Review Docs</button>}
                    <button className="btn btn-ghost btn-sm" onClick={() => setTimelineRecord(r)}>Timeline</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setQrRecord(r)}>QR</button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-header"><div className="card-title">Document Checklist</div><div className="card-sub">Required for release</div></div>
          <div className="card-body" style={{ paddingTop: 12 }}>
            {[
              { doc: 'Death Certificate', req: true, done: true },
              { doc: 'Medical Cause of Death Certificate', req: true, done: true },
              { doc: 'Burial / Cremation Permit', req: true, done: false },
              { doc: 'Next of Kin Identity Verification', req: true, done: true },
              { doc: 'Release Authorization Form', req: true, done: false },
              { doc: 'Postmortem Report (if applicable)', req: false, done: true },
              { doc: 'Property Release Form', req: false, done: true },
            ].map(d => (
              <div key={d.doc} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: d.done ? 'var(--stat-green-bg)' : d.req ? 'var(--stat-amber-bg)' : 'var(--light)', flexShrink: 0 }}>
                  {d.done
                    ? <svg style={{width:11,height:11,fill:'none',stroke:'var(--green)',strokeWidth:2.5}} viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                    : d.req
                      ? <svg style={{width:11,height:11,fill:'none',stroke:'var(--amber)',strokeWidth:2}} viewBox="0 0 24 24"><circle cx={12} cy={12} r={10}/><polyline points="12 6 12 12 16 14"/></svg>
                      : <svg style={{width:11,height:11,fill:'none',stroke:'var(--muted)',strokeWidth:2}} viewBox="0 0 24 24"><line x1={5} y1={12} x2={19} y2={12}/></svg>}
                </div>
                <span style={{ flex: 1, fontSize: 13 }}>{d.doc}{!d.req && <span style={{ fontSize: 11, color: 'var(--muted)' }}> (optional)</span>}</span>
                <span className={`badge ${d.done ? 'badge-green' : d.req ? 'badge-amber' : 'badge-gray'}`} style={{ fontSize: 10.5 }}>{d.done ? 'Complete' : d.req ? 'Pending' : 'N/A'}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">Recent Releases</div><div className="card-sub">Last 7 days</div></div>
          <div className="card-body" style={{ paddingTop: 0 }}>
            <div className="activity-list">
              {[
                { name: 'John Kamau Njoroge', kin: 'Alice Kamau', date: 'Today 14:22', officer: 'Dr. M. Kariuki' },
                { name: 'Peris Akinyi Ouma', kin: 'Robert Ouma', date: 'Yesterday 11:40', officer: 'Faith Njeri' },
                { name: 'Benjamin Mwangangi', kin: 'Agnes Mwangangi', date: '23 Mar 10:15', officer: 'Dr. S. Wanjiku' },
              ].map((r, i) => (
                <div key={i} className="activity-item">
                  <div className="activity-dot" style={{ background: 'var(--green)' }} />
                  <div>
                    <div className="activity-text"><strong>{r.name}</strong> released to {r.kin}</div>
                    <div className="activity-time">{r.date} · Authorized by {r.officer}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Initiate Release Modal */}
      <Modal isOpen={initiateOpen} onClose={() => setInitiateOpen(false)} title="Initiate Release" size="md">
        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Select Case *</label><select className="form-select"><option>ML2026/041 — James Kariuki</option><option>ML2026/042 — Mary Mwangi</option></select></div>
          <div className="form-group"><label className="form-label">Released To *</label><input className="form-input" placeholder="Full name of recipient" /></div>
          <div className="form-group"><label className="form-label">Relationship</label><select className="form-select"><option>Spouse</option><option>Parent</option><option>Child</option><option>Sibling</option><option>Other</option></select></div>
          <div className="form-group"><label className="form-label">ID Number</label><input className="form-input" placeholder="National ID / Passport" /></div>
          <div className="form-group"><label className="form-label">Phone</label><input className="form-input" type="tel" /></div>
          <div className="form-group"><label className="form-label">Release Date *</label><input className="form-input" type="date" /></div>
          <div className="form-group"><label className="form-label">Release Time</label><input className="form-input" type="time" /></div>
          <div className="form-group"><label className="form-label">Funeral Home / Destination</label><input className="form-input" placeholder="Destination" /></div>
          <div className="form-group form-full"><label className="form-label">Authorized By</label><select className="form-select"><option>Dr. M. Kariuki</option><option>Dr. S. Wanjiku</option></select></div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setInitiateOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setInitiateOpen(false); showToast('Release process initiated', 'success') }}>Initiate Release</button>
          </div>
        </div>
      </Modal>

      {/* Review Docs Modal */}
      <Modal isOpen={!!reviewRecord} onClose={() => setReviewRecord(null)} title={`Review Documents — ${reviewRecord?.deceased_name ?? ''}`} size="md">
        {reviewRecord && (
          <div>
            <div style={{ marginBottom: 16, fontSize: 13, color: 'var(--muted)' }}>
              Case: {reviewRecord.case_number} · Next of Kin: {reviewRecord.released_to}
            </div>
            {reviewRecord.document_checklist.map(d => {
              const checked = docChecks[d.id] ?? d.is_provided
              return (
              <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <input type="checkbox" checked={checked} onChange={() => toggleDoc(d.id)} style={{ accentColor: 'var(--accent)', width: 16, height: 16 }} />
                <span style={{ flex: 1, fontSize: 13, textDecoration: checked ? 'line-through' : 'none', color: checked ? 'var(--muted)' : 'var(--text)' }}>{d.document_type}{!d.is_required && <span style={{ fontSize: 11, color: 'var(--muted)' }}> (optional)</span>}</span>
                <span className={`badge ${checked ? 'badge-green' : d.is_required ? 'badge-amber' : 'badge-gray'}`} style={{ fontSize: 10.5 }}>
                  {checked ? 'Provided' : d.is_required ? 'Required' : 'Optional'}
                </span>
              </div>
            )})}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button className="btn btn-ghost" onClick={() => setReviewRecord(null)}>Close</button>
              {isFull('release') && <button className="btn btn-primary" onClick={() => { setReviewRecord(null); showToast('Documents updated — case marked ready', 'success') }}>Save & Mark Ready</button>}
            </div>
          </div>
        )}
      </Modal>

      {/* Timeline Modal */}
      <Modal isOpen={!!timelineRecord} onClose={() => setTimelineRecord(null)} title={`Timeline — ${timelineRecord?.deceased_name ?? ''}`} size="sm">
        {timelineRecord && (
          <div className="activity-list">
            {[
              { label: 'Admitted', date: timelineRecord.case_number, done: true },
              { label: 'Documentation started', date: 'Day 1', done: true },
              { label: 'Preparation completed', date: 'Day 2', done: timelineRecord.stage !== 'Docs Pending' },
              { label: 'Documents verified', date: 'Day 3', done: timelineRecord.stage === 'Ready for Release' },
              { label: 'Release authorized', date: '—', done: false },
            ].map((step, i) => (
              <div key={i} className="activity-item">
                <div className="activity-dot" style={{ background: step.done ? 'var(--green)' : 'var(--border)', marginTop: 6 }} />
                <div>
                  <div className="activity-text" style={{ color: step.done ? 'var(--text)' : 'var(--muted)' }}>{step.label}</div>
                  <div className="activity-time">{step.date}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* QR Code Modal */}
      <Modal isOpen={!!qrRecord} onClose={() => setQrRecord(null)} title={`Release QR — ${qrRecord?.deceased_name ?? ''}`} size="sm">
        {qrRecord && (
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <QRCodeSVG
              value={JSON.stringify({ case: qrRecord.case_number, deceased: qrRecord.deceased_name, released_to: qrRecord.released_to, authorized: qrRecord.authorized_by, date: new Date().toISOString().split('T')[0] })}
              size={220}
              level="H"
              style={{ margin: '0 auto 16px', display: 'block' }}
            />
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{qrRecord.deceased_name}</div>
            <div style={{ fontSize: 13.5, color: 'var(--muted)', marginBottom: 2 }}>Released to: <strong style={{ color: 'var(--text)' }}>{qrRecord.released_to}</strong></div>
            <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 16 }}>Case: {qrRecord.case_number} · Auth: {qrRecord.authorized_by}</div>
            <div className="alert-row alert-info" style={{ fontSize: 12, textAlign: 'left', marginBottom: 16 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 16, height: 16, flexShrink: 0 }}><circle cx={12} cy={12} r={10}/><line x1={12} y1={16} x2={12} y2={12}/><line x1={12} y1={8} x2={12.01} y2={8}/></svg>
              Show this QR at the gate. Staff scan to verify identity before releasing the body.
            </div>
            <button className="btn btn-secondary" onClick={() => window.print()}>Print QR</button>
          </div>
        )}
      </Modal>

      {/* Confirm Release */}
      <ConfirmDialog
        isOpen={!!confirmRelease}
        onClose={() => setConfirmRelease(null)}
        onConfirm={() => { setConfirmRelease(null); showToast(`${confirmRelease?.deceased_name ?? 'Body'} released successfully`, 'success') }}
        title="Confirm Release"
        message={`You are about to release ${confirmRelease?.deceased_name ?? ''} to ${confirmRelease?.released_to ?? ''}. This action will be logged in the audit trail.`}
        confirmLabel="Confirm Release"
      />
    </>
  )
}