import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { AutopsyStatusBadge, PriorityBadge } from '../../components/ui/Badge'
import { FiltersBar, SearchInput, SelectFilter } from '../../components/ui/FiltersBar'
import Tabs from '../../components/ui/Tabs'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../hooks/useToast'
import { usePermissions } from '../../hooks/usePermissions'
import { sampleAutopsyCases } from '../../data/sampleData'

function ScheduleAutopsyForm({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  return (
    <div className="form-grid">
      <div className="form-group form-full">
        <label className="form-label">Select Case *</label>
        <select className="form-select"><option>ML2026/042 — Mary Wanjiku Mwangi</option><option>ML2026/046 — Fatuma Hassan Omar</option></select>
      </div>
      <div className="form-group"><label className="form-label">Scheduled Date *</label><input className="form-input" type="date" defaultValue="2026-03-28" /></div>
      <div className="form-group"><label className="form-label">Scheduled Time</label><input className="form-input" type="time" defaultValue="09:00" /></div>
      <div className="form-group form-full"><label className="form-label">Assign Pathologist</label>
        <select className="form-select"><option>Dr. M. Kariuki</option><option>Dr. S. Wanjiku</option><option>Dr. P. Ochieng</option></select>
      </div>
      <div className="form-group form-full"><label className="form-label">Type of Autopsy</label>
        <select className="form-select"><option>Forensic / Medicolegal</option><option>Clinical / Hospital</option><option>Academic</option></select>
      </div>
      <div className="form-group form-full"><label className="form-label">Notes</label><textarea className="form-textarea" placeholder="Special instructions…" /></div>
      <div className="form-footer form-full">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={onSave}>Schedule Autopsy</button>
      </div>
    </div>
  )
}

export default function AutopsyManagement() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { isFull } = usePermissions()
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [specimenOpen, setSpecimenOpen] = useState(false)
  const [viewCase, setViewCase] = useState<typeof sampleAutopsyCases[0] | null>(null)
  const [reportCase, setReportCase] = useState<typeof sampleAutopsyCases[0] | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [pathologistFilter, setPathologistFilter] = useState('')

  const filtered = sampleAutopsyCases.filter(a => {
    const q = search.toLowerCase()
    return (!q || a.deceased_name.toLowerCase().includes(q) || a.autopsy_number.toLowerCase().includes(q))
      && (!statusFilter || a.status === statusFilter)
      && (!pathologistFilter || a.pathologist_name === pathologistFilter)
  })

  const specimens = [
    { id: 's1', autopsy: 'A-2026-089', deceased: 'Fatuma Hassan Omar', type: 'Blood', collectedBy: 'Dr. M. Kariuki', date: '2026-03-27', lab: 'LAB-2026-041', status: 'Sent to Lab' },
    { id: 's2', autopsy: 'A-2026-088', deceased: 'Mary Wanjiku Mwangi', type: 'Tissue', collectedBy: 'Dr. S. Wanjiku', date: '2026-03-26', lab: 'LAB-2026-040', status: 'Results Pending' },
    { id: 's3', autopsy: 'A-2026-087', deceased: 'Otieno Odhiambo', type: 'Vitreous Humor', collectedBy: 'Dr. P. Ochieng', date: '2026-03-24', lab: 'LAB-2026-038', status: 'Results Received' },
  ]

  const CaseTable = ({ cases }: { cases: typeof sampleAutopsyCases }) => (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Autopsy ID</th><th>Case / Deceased</th><th>Requested</th><th>Scheduled</th><th>Pathologist</th><th>Status</th><th>Priority</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {cases.length === 0 ? (
            <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--muted)' }}>No cases found</td></tr>
          ) : cases.map(a => (
            <tr key={a.id}>
              <td><span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{a.autopsy_number}</span></td>
              <td>
                <div style={{ fontWeight: 500 }}>{a.deceased_name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{a.case_number}</div>
              </td>
              <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{a.requested_date}</td>
              <td style={{ fontSize: 12.5 }}>{a.scheduled_date} {a.scheduled_time}</td>
              <td>{a.pathologist_name ?? '—'}</td>
              <td><AutopsyStatusBadge status={a.status} /></td>
              <td><PriorityBadge priority={a.priority} /></td>
              <td>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn btn-sm btn-secondary" onClick={() => setViewCase(a)}>View</button>
                  {isFull('autopsy') && <button className="btn btn-sm btn-ghost" onClick={() => setReportCase(a)}>Report</button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const tabs = [
    { id: 'all', label: 'All Cases', count: sampleAutopsyCases.length, content: <><FiltersBar><SearchInput value={search} onChange={setSearch} placeholder="Search autopsy cases…" /><SelectFilter value={statusFilter} onChange={setStatusFilter} options={[{value:'Scheduled',label:'Scheduled'},{value:'In Progress',label:'In Progress'},{value:'Completed',label:'Completed'},{value:'Report Draft',label:'Report Draft'}]} placeholder="All Status" /><SelectFilter value={pathologistFilter} onChange={setPathologistFilter} options={[{value:'Dr. M. Kariuki',label:'Dr. M. Kariuki'},{value:'Dr. S. Wanjiku',label:'Dr. S. Wanjiku'},{value:'Dr. P. Ochieng',label:'Dr. P. Ochieng'}]} placeholder="All Pathologists" />{(statusFilter || pathologistFilter) && <button className="btn btn-ghost btn-sm" onClick={() => { setStatusFilter(''); setPathologistFilter('') }}>Clear</button>}</FiltersBar><CaseTable cases={filtered} /></> },
    { id: 'scheduled', label: 'Scheduled', count: sampleAutopsyCases.filter(a => a.status === 'Scheduled').length, content: <CaseTable cases={sampleAutopsyCases.filter(a => a.status === 'Scheduled')} /> },
    { id: 'inprogress', label: 'In Progress', count: sampleAutopsyCases.filter(a => a.status === 'In Progress').length, content: <CaseTable cases={sampleAutopsyCases.filter(a => a.status === 'In Progress')} /> },
    { id: 'report', label: 'Report Pending', count: sampleAutopsyCases.filter(a => a.status === 'Report Draft' || a.status === 'Under Review').length, content: <CaseTable cases={sampleAutopsyCases.filter(a => a.status === 'Report Draft' || a.status === 'Under Review')} /> },
    { id: 'specimens', label: 'Specimens', count: specimens.length, content: (
      <div>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
          {isFull('autopsy') && <button className="btn btn-primary btn-sm" onClick={() => setSpecimenOpen(true)}>Collect Specimen</button>}
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Autopsy</th><th>Deceased</th><th>Specimen Type</th><th>Collected By</th><th>Date</th><th>Lab Ref</th><th>Status</th></tr></thead>
            <tbody>
              {specimens.map(s => (
                <tr key={s.id}>
                  <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{s.autopsy}</span></td>
                  <td style={{ fontWeight: 500 }}>{s.deceased}</td>
                  <td><span className="badge badge-purple">{s.type}</span></td>
                  <td style={{ fontSize: 12.5 }}>{s.collectedBy}</td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{s.date}</td>
                  <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{s.lab}</span></td>
                  <td><span className={`badge ${s.status === 'Results Received' ? 'badge-green' : s.status === 'Results Pending' ? 'badge-amber' : 'badge-blue'}`}>{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )},
  ]

  return (
    <>
      <PageHeader
        title="Autopsy Management"
        subtitle="Comprehensive medical examination and pathology coordination"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Autopsy' }]}
        actions={
          <>
            {isFull('autopsy') && <button className="btn btn-secondary" onClick={() => setSpecimenOpen(true)}>Collect Specimen</button>}
            {isFull('autopsy') && (
              <button className="btn btn-primary" onClick={() => setScheduleOpen(true)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
                Schedule Autopsy
              </button>
            )}
          </>
        }
      />

      <div className="stats-grid mb-24" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        <StatCard label="Pending" value={3} color="amber" onClick={() => setStatusFilter('Scheduled')} />
        <StatCard label="In Progress" value={2} color="blue" onClick={() => setStatusFilter('In Progress')} />
        <StatCard label="Completed" value={47} color="green" onClick={() => setStatusFilter('Completed')} />
        <StatCard label="High Priority" value={2} color="red" onClick={() => navigate('/case-tracker')} />
      </div>

      <div className="card">
        <Tabs tabs={tabs} defaultTab="all" />
      </div>

      {isFull('autopsy') && (
        <Modal isOpen={scheduleOpen} onClose={() => setScheduleOpen(false)} title="Schedule Autopsy">
          <ScheduleAutopsyForm onClose={() => setScheduleOpen(false)} onSave={() => { setScheduleOpen(false); showToast('Autopsy scheduled successfully', 'success') }} />
        </Modal>
      )}

      <Modal isOpen={specimenOpen} onClose={() => setSpecimenOpen(false)} title="Collect Specimen" size="sm">
        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Autopsy Case</label><select className="form-select">{sampleAutopsyCases.map(a => <option key={a.id}>{a.autopsy_number} — {a.deceased_name}</option>)}</select></div>
          <div className="form-group"><label className="form-label">Specimen Type</label><select className="form-select"><option>Blood</option><option>Tissue</option><option>Vitreous Humor</option><option>Urine</option><option>Gastric Contents</option><option>Other</option></select></div>
          <div className="form-group"><label className="form-label">Collected By</label><select className="form-select"><option>Dr. M. Kariuki</option><option>Dr. S. Wanjiku</option></select></div>
          <div className="form-group form-full"><label className="form-label">Lab Reference #</label><input className="form-input" placeholder="LAB-XXXX" /></div>
          <div className="form-group form-full"><label className="form-label">Notes</label><textarea className="form-textarea" placeholder="Storage conditions, chain of custody notes…" /></div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setSpecimenOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setSpecimenOpen(false); showToast('Specimen collection recorded', 'success') }}>Record Collection</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!viewCase} onClose={() => setViewCase(null)} title={`Autopsy — ${viewCase?.autopsy_number ?? ''}`} size="md">
        {viewCase && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              {[
                ['Deceased', viewCase.deceased_name],
                ['Case #', viewCase.case_number],
                ['Requested', viewCase.requested_date],
                ['Scheduled', `${viewCase.scheduled_date} ${viewCase.scheduled_time ?? ''}`],
                ['Pathologist', viewCase.pathologist_name ?? '—'],
                ['Status', viewCase.status],
                ['Priority', viewCase.priority],
                ['Type', viewCase.autopsy_type ?? '—'],
              ].map(([l, v]) => (
                <div key={l} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 2 }}>{l}</div>
                  <div style={{ fontWeight: 500, fontSize: 13.5 }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn btn-ghost" onClick={() => setViewCase(null)}>Close</button>
              <button className="btn btn-secondary" onClick={() => { setViewCase(null); setReportCase(viewCase) }}>Write Report</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={!!reportCase} onClose={() => setReportCase(null)} title={`Autopsy Report — ${reportCase?.autopsy_number ?? ''}`} size="lg">
        {reportCase && (
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Findings Summary *</label><textarea className="form-textarea" style={{ minHeight: 100 }} placeholder="Describe external and internal examination findings…" /></div>
            <div className="form-group form-full"><label className="form-label">Cause of Death *</label><input className="form-input" placeholder="Primary cause of death" /></div>
            <div className="form-group"><label className="form-label">Manner of Death</label><select className="form-select"><option>Natural</option><option>Accident</option><option>Homicide</option><option>Suicide</option><option>Undetermined</option></select></div>
            <div className="form-group"><label className="form-label">ICD-10 Code</label><input className="form-input" placeholder="e.g. I46.9" /></div>
            <div className="form-group form-full"><label className="form-label">Toxicology Results</label><textarea className="form-textarea" placeholder="Pending / results…" /></div>
            <div className="form-group form-full"><label className="form-label">Pathologist Signature</label><select className="form-select"><option>Dr. M. Kariuki</option><option>Dr. S. Wanjiku</option></select></div>
            <div className="form-footer form-full">
              <button className="btn btn-ghost" onClick={() => setReportCase(null)}>Cancel</button>
              <button className="btn btn-secondary" onClick={() => { showToast('Report saved as draft', 'success') }}>Save Draft</button>
              <button className="btn btn-primary" onClick={() => { setReportCase(null); showToast('Autopsy report submitted', 'success') }}>Submit Report</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
