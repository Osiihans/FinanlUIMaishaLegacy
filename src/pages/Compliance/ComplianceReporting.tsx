import { usePermissions } from '../../hooks/usePermissions'
import { useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import Tabs from '../../components/ui/Tabs'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../hooks/useToast'

// ── Data ──────────────────────────────────────────────────────────────────────

const monthlyReturns = [
  { id: 1, month: 'June 2025', type: 'Monthly Death Register', status: 'Submitted', submitted: '2025-07-02', by: 'Dr. Kamau' },
  { id: 2, month: 'June 2025', type: 'Cause of Death Statistics', status: 'Approved', submitted: '2025-07-02', by: 'Dr. Kamau' },
  { id: 3, month: 'June 2025', type: 'Autopsy Summary Report', status: 'Draft', submitted: '—', by: '—' },
  { id: 4, month: 'June 2025', type: 'Communicable Disease Notification', status: 'Overdue', submitted: '—', by: '—' },
  { id: 5, month: 'May 2025', type: 'Monthly Death Register', status: 'Approved', submitted: '2025-06-03', by: 'Dr. Wanjiku' },
  { id: 6, month: 'May 2025', type: 'Cause of Death Statistics', status: 'Approved', submitted: '2025-06-03', by: 'Dr. Wanjiku' },
  { id: 7, month: 'May 2025', type: 'Autopsy Summary Report', status: 'Approved', submitted: '2025-06-05', by: 'Dr. Omondi' },
  { id: 8, month: 'May 2025', type: 'Communicable Disease Notification', status: 'Submitted', submitted: '2025-06-04', by: 'Dr. Wanjiku' },
]

const deathNotifications = [
  { id: 1, caseNo: 'MRT-2025-0142', deceased: 'John Mwangi Kariuki', manner: 'Homicide', status: 'Pending', deadline: '2025-07-10' },
  { id: 2, caseNo: 'MRT-2025-0139', deceased: 'Mary Achieng Otieno', manner: 'Unnatural', status: 'Notified', deadline: '2025-07-08' },
  { id: 3, caseNo: 'MRT-2025-0135', deceased: 'Peter Njoroge Kamau', manner: 'Suicide', status: 'Overdue', deadline: '2025-07-05' },
  { id: 4, caseNo: 'MRT-2025-0130', deceased: 'Grace Wambui Ndung\'u', manner: 'Accident', status: 'Notified', deadline: '2025-07-03' },
  { id: 5, caseNo: 'MRT-2025-0128', deceased: 'Samuel Kipchoge Ruto', manner: 'Homicide', status: 'Pending', deadline: '2025-07-12' },
]

const burialPermits = [
  { id: 1, caseNo: 'MRT-2025-0142', deceased: 'John Mwangi Kariuki', applied: '2025-07-07', status: 'Pending', permitNo: '—', issued: '—' },
  { id: 2, caseNo: 'MRT-2025-0139', deceased: 'Mary Achieng Otieno', applied: '2025-07-06', status: 'Issued', permitNo: 'BP-2025-0891', issued: '2025-07-08' },
  { id: 3, caseNo: 'MRT-2025-0135', deceased: 'Peter Njoroge Kamau', applied: '2025-07-04', status: 'Issued', permitNo: 'BP-2025-0887', issued: '2025-07-05' },
  { id: 4, caseNo: 'MRT-2025-0130', deceased: 'Grace Wambui Ndung\'u', applied: '2025-07-02', status: 'Issued', permitNo: 'BP-2025-0882', issued: '2025-07-03' },
  { id: 5, caseNo: 'MRT-2025-0128', deceased: 'Samuel Kipchoge Ruto', applied: '—', status: 'Not Applied', permitNo: '—', issued: '—' },
]

const checklistItems = [
  { id: 1, category: 'Licensing', requirement: 'KMPDC Facility Registration', status: 'Valid', renewal: '2026-03-31', notes: 'Reg. No. KMPDC/MRT/0234' },
  { id: 2, category: 'Licensing', requirement: 'County Health Facility License', status: 'Valid', renewal: '2025-12-31', notes: 'Nairobi County' },
  { id: 3, category: 'Licensing', requirement: 'NEMA Environmental Compliance', status: 'Expiring Soon', renewal: '2025-08-15', notes: 'Renewal in progress' },
  { id: 4, category: 'Staff', requirement: 'Pathologist License (Dr. Kamau)', status: 'Valid', renewal: '2026-06-30', notes: 'KMPDC/PATH/1102' },
  { id: 5, category: 'Staff', requirement: 'Pathologist License (Dr. Wanjiku)', status: 'Valid', renewal: '2026-01-31', notes: 'KMPDC/PATH/1089' },
  { id: 6, category: 'Staff', requirement: 'Mortuary Technician Certifications', status: 'Valid', renewal: '2025-11-30', notes: '4 of 4 staff certified' },
  { id: 7, category: 'Staff', requirement: 'Infection Control Training', status: 'Expiring Soon', renewal: '2025-07-31', notes: 'Annual refresher due' },
  { id: 8, category: 'Equipment', requirement: 'Refrigeration Unit Calibration', status: 'Valid', renewal: '2025-10-01', notes: 'Last calibrated Apr 2025' },
  { id: 9, category: 'Equipment', requirement: 'Autopsy Suite Sterilisation Audit', status: 'Valid', renewal: '2025-09-15', notes: 'Quarterly audit passed' },
  { id: 10, category: 'Equipment', requirement: 'Weighing Scale Calibration', status: 'Overdue', renewal: '2025-06-01', notes: 'Overdue by 36 days' },
  { id: 11, category: 'Reporting', requirement: 'Death Certificate Issuance SOP', status: 'Valid', renewal: '2026-01-01', notes: 'SOP v3.2 approved' },
  { id: 12, category: 'Reporting', requirement: 'Burial Permit Workflow Compliance', status: 'Valid', renewal: '2026-01-01', notes: 'Last audit Jul 2024' },
]

// ── Helpers ───────────────────────────────────────────────────────────────────

const statusBadge: Record<string, string> = {
  Approved: 'badge-green',
  Submitted: 'badge-blue',
  Draft: 'badge-gray',
  Overdue: 'badge-red',
  Notified: 'badge-green',
  Pending: 'badge-amber',
  Issued: 'badge-green',
  'Not Applied': 'badge-gray',
  Valid: 'badge-green',
  'Expiring Soon': 'badge-amber',
}

function Badge({ status }: { status: string }) {
  return <span className={`badge ${statusBadge[status] ?? 'badge-gray'}`}>{status}</span>
}

// ── Tab Contents ──────────────────────────────────────────────────────────────

function MonthlyReturns({ canWrite }: { canWrite: boolean }) {
  const { showToast } = useToast()
  const [records, setRecords] = useState(monthlyReturns)
  const [viewReport, setViewReport] = useState<typeof monthlyReturns[0] | null>(null)

  const handleSubmit = (r: typeof monthlyReturns[0]) => {
    setRecords(prev => prev.map(x => x.id === r.id ? { ...x, status: 'Submitted', submitted: new Date().toISOString().slice(0, 10) } : x))
    showToast('Report submitted successfully', 'success')
  }

  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Month</th>
              <th>Report Type</th>
              <th>Status</th>
              <th>Submitted Date</th>
              <th>Submitted By</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id}>
                <td>{r.month}</td>
                <td>{r.type}</td>
                <td><Badge status={r.status} /></td>
                <td>{r.submitted}</td>
                <td>{r.by}</td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setViewReport(r)}>View</button>
                  {(r.status === 'Draft' || r.status === 'Overdue') && canWrite && (
                    <button className="btn btn-primary btn-sm" onClick={() => handleSubmit(r)}>Submit</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal isOpen={!!viewReport} onClose={() => setViewReport(null)} title="Report Details" size="sm">
        {viewReport && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[['Month', viewReport.month], ['Type', viewReport.type], ['Status', viewReport.status], ['Submitted Date', viewReport.submitted], ['Submitted By', viewReport.by]].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>{label}</span>
                <span style={{ fontWeight: 500 }}>{value}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </>
  )
}

function DeathNotifications({ canWrite }: { canWrite: boolean }) {
  const { showToast } = useToast()
  const [records, setRecords] = useState(deathNotifications)
  const [viewCase, setViewCase] = useState<typeof deathNotifications[0] | null>(null)

  const handleNotify = (n: typeof deathNotifications[0]) => {
    setRecords(prev => prev.map(x => x.id === n.id ? { ...x, status: 'Notified' } : x))
    showToast('Authority notified', 'success')
  }

  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Case No.</th>
              <th>Deceased</th>
              <th>Manner of Death</th>
              <th>Notification Status</th>
              <th>Deadline</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.map(n => (
              <tr key={n.id}>
                <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{n.caseNo}</td>
                <td>{n.deceased}</td>
                <td>{n.manner}</td>
                <td><Badge status={n.status} /></td>
                <td style={{ color: n.status === 'Overdue' ? 'var(--red)' : 'inherit' }}>{n.deadline}</td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setViewCase(n)}>View</button>
                  {n.status !== 'Notified' && canWrite && (
                    <button className="btn btn-primary btn-sm" onClick={() => handleNotify(n)}>Notify</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal isOpen={!!viewCase} onClose={() => setViewCase(null)} title="Case Details" size="sm">
        {viewCase && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[['Case No.', viewCase.caseNo], ['Deceased', viewCase.deceased], ['Manner of Death', viewCase.manner], ['Status', viewCase.status], ['Deadline', viewCase.deadline]].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>{label}</span>
                <span style={{ fontWeight: 500 }}>{value}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </>
  )
}

function BurialPermits({ canWrite }: { canWrite: boolean }) {
  const [trackPermit, setTrackPermit] = useState<typeof burialPermits[0] | null>(null)
  const [applyPermit, setApplyPermit] = useState<typeof burialPermits[0] | null>(null)
  const [applyName, setApplyName] = useState('')

  const handlePrint = (p: typeof burialPermits[0]) => {
    const w = window.open('', '_blank')!
    w.document.write(`<pre>Burial Permit\nCase: ${p.caseNo}\nDeceased: ${p.deceased}\nPermit No: ${p.permitNo}\nIssued: ${p.issued}</pre>`)
    w.document.close()
    w.print()
  }

  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Case No.</th>
              <th>Deceased</th>
              <th>Date Applied</th>
              <th>Status</th>
              <th>Permit No.</th>
              <th>Date Issued</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {burialPermits.map(p => (
              <tr key={p.id}>
                <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{p.caseNo}</td>
                <td>{p.deceased}</td>
                <td>{p.applied}</td>
                <td><Badge status={p.status} /></td>
                <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{p.permitNo}</td>
                <td>{p.issued}</td>
                <td style={{ display: 'flex', gap: 6 }}>
                  {p.status === 'Issued' && <button className="btn btn-ghost btn-sm" onClick={() => handlePrint(p)}>Print</button>}
                  {p.status === 'Not Applied' && canWrite && <button className="btn btn-primary btn-sm" onClick={() => { setApplyPermit(p); setApplyName('') }}>Apply</button>}
                  {p.status === 'Pending' && <button className="btn btn-ghost btn-sm" onClick={() => setTrackPermit(p)}>Track</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={!!trackPermit} onClose={() => setTrackPermit(null)} title="Permit Tracking" size="sm">
        {trackPermit && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[['Case No.', trackPermit.caseNo], ['Deceased', trackPermit.deceased], ['Date Applied', trackPermit.applied], ['Status', trackPermit.status]].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>{label}</span>
                <span style={{ fontWeight: 500 }}>{value}</span>
              </div>
            ))}
            <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 8 }}>Application is under review by the county health office.</p>
          </div>
        )}
      </Modal>

      <Modal isOpen={!!applyPermit} onClose={() => setApplyPermit(null)} title="Apply for Burial Permit" size="sm">
        {applyPermit && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, color: 'var(--muted)' }}>Case No.</label>
              <p style={{ fontWeight: 500 }}>{applyPermit.caseNo}</p>
            </div>
            <div>
              <label style={{ fontSize: 13, color: 'var(--muted)' }}>Deceased</label>
              <p style={{ fontWeight: 500 }}>{applyPermit.deceased}</p>
            </div>
            <div>
              <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Applicant Name</label>
              <input className="input" value={applyName} onChange={e => setApplyName(e.target.value)} placeholder="Enter applicant name" />
            </div>
            <button className="btn btn-primary" onClick={() => setApplyPermit(null)} disabled={!applyName.trim()}>Submit Application</button>
          </div>
        )}
      </Modal>
    </>
  )
}

function ComplianceChecklist() {
  const [checked, setChecked] = useState<Record<number, boolean>>({})
  const categories = [...new Set(checklistItems.map(i => i.category))]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {categories.map(cat => (
        <div key={cat} className="card">
          <div className="card-header">
            <h3 className="card-title">{cat}</h3>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 40 }}></th>
                    <th>Requirement</th>
                    <th>Status</th>
                    <th>Renewal Date</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {checklistItems.filter(i => i.category === cat).map(item => (
                    <tr key={item.id} style={{ opacity: checked[item.id] ? 0.55 : 1 }}>
                      <td>
                        <input
                          type="checkbox"
                          checked={!!checked[item.id]}
                          onChange={() => setChecked(p => ({ ...p, [item.id]: !p[item.id] }))}
                          style={{ accentColor: 'var(--accent)', width: 16, height: 16, cursor: 'pointer' }}
                        />
                      </td>
                      <td style={{ fontWeight: 500 }}>{item.requirement}</td>
                      <td><Badge status={item.status} /></td>
                      <td style={{ color: item.status === 'Overdue' ? 'var(--red)' : item.status === 'Expiring Soon' ? 'var(--amber)' : 'inherit' }}>
                        {item.renewal}
                      </td>
                      <td style={{ color: 'var(--muted)', fontSize: 13 }}>{item.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ComplianceReporting() {
  const { isFull } = usePermissions()
  const { showToast } = useToast()
  const overdue = monthlyReturns.filter(r => r.status === 'Overdue').length
  const submitted = monthlyReturns.filter(r => r.status === 'Submitted' || r.status === 'Approved').length
  const due = monthlyReturns.filter(r => r.status === 'Draft' || r.status === 'Overdue').length

  const handleExport = () => {
    const rows = [['Month','Report Type','Status','Submitted Date','Submitted By'],
      ...monthlyReturns.map(r => [r.month, r.type, r.status, r.submitted, r.by])]
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'compliance-report.csv'
    a.click()
    showToast('Compliance report exported', 'success')
  }

  const tabs = [
    { id: 'monthly', label: 'Monthly Returns', count: monthlyReturns.length, content: <MonthlyReturns canWrite={isFull('compliance')} /> },
    { id: 'notifications', label: 'Death Notifications', count: deathNotifications.length, content: <DeathNotifications canWrite={isFull('compliance')} /> },
    { id: 'permits', label: 'Burial Permits', count: burialPermits.length, content: <BurialPermits canWrite={isFull('compliance')} /> },
    { id: 'checklist', label: 'Compliance Checklist', count: checklistItems.length, content: <ComplianceChecklist /> },
  ]

  return (
    <div className="page-content">
      <PageHeader
        title="Compliance & Regulatory Reporting"
        subtitle="County Health compliance tracking, statutory returns, and regulatory requirements"
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Compliance' }]}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={handleExport}>Export Report</button>
            <button className="btn btn-primary btn-sm" onClick={() => showToast('New submission form — coming soon', 'info')}>New Submission</button>
          </div>
        }
      />

      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <StatCard label="Reports Due" value={due} color="amber" />
        <StatCard label="Submitted This Month" value={submitted} color="green" />
        <StatCard label="Overdue" value={overdue} color="red" />
        <StatCard label="Next Deadline" value="Apr 10" color="blue" />
      </div>

      <div className="card">
        <div className="card-body">
          <Tabs tabs={tabs} defaultTab="monthly" />
        </div>
      </div>
    </div>
  )
}
