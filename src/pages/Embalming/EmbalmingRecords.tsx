import { useState, useEffect } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import Tabs from '../../components/ui/Tabs'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../hooks/useToast'
import { usePermissions } from '../../hooks/usePermissions'

// ── Types ──────────────────────────────────────────────────────────────────────
type Method = 'Arterial' | 'Cavity' | 'Surface'
type EmbalmStatus = 'Completed' | 'In Progress'
type QualityCheck = 'Pass' | 'Fail' | 'Pending'

interface EmbalmRecord {
  id: string
  caseNo: string
  deceased: string
  technician: string
  date: string
  startTime: string
  endTime: string
  duration: string
  chemicals: string[]
  method: Method
  status: EmbalmStatus
  quality: QualityCheck
}

interface ChemicalEntry {
  id: string
  date: string
  chemical: string
  quantity: number
  unit: string
  batch: string
  technician: string
  caseRef: string
}

// ── Sample Data ────────────────────────────────────────────────────────────────
const records: EmbalmRecord[] = [
  { id: '1', caseNo: 'ML2026/041', deceased: 'James Ngugi Kariuki', technician: 'Amos Odhiambo', date: '2026-03-20', startTime: '08:30', endTime: '10:45', duration: '2h 15m', chemicals: ['Formaldehyde 37%', 'Cavity Fluid', 'Co-Injection'], method: 'Arterial', status: 'Completed', quality: 'Pass' },
  { id: '2', caseNo: 'ML2026/042', deceased: 'Mary Wanjiku Mwangi', technician: 'Faith Njeri', date: '2026-03-21', startTime: '09:00', endTime: '11:30', duration: '2h 30m', chemicals: ['Formaldehyde 37%', 'Humectant', 'Cavity Fluid'], method: 'Arterial', status: 'Completed', quality: 'Pass' },
  { id: '3', caseNo: 'ML2026/044', deceased: 'Agnes Auma Ochieng', technician: 'Amos Odhiambo', date: '2026-03-23', startTime: '14:00', endTime: '15:20', duration: '1h 20m', chemicals: ['Surface Disinfectant', 'Topical Gel'], method: 'Surface', status: 'Completed', quality: 'Fail' },
  { id: '4', caseNo: 'ML2026/045', deceased: 'Samuel Kipchoge Bett', technician: 'Peter Kamau', date: '2026-03-24', startTime: '10:15', endTime: '12:45', duration: '2h 30m', chemicals: ['Formaldehyde 37%', 'Cavity Fluid', 'Arterial Fluid'], method: 'Cavity', status: 'Completed', quality: 'Pass' },
  { id: '5', caseNo: 'ML2026/046', deceased: 'Fatuma Hassan Omar', technician: 'Amos Odhiambo', date: '2026-03-27', startTime: '08:00', endTime: '', duration: '—', chemicals: ['Formaldehyde 37%'], method: 'Arterial', status: 'In Progress', quality: 'Pending' },
]

const chemLog: ChemicalEntry[] = [
  { id: '1', date: '2026-03-20', chemical: 'Formaldehyde 37%', quantity: 2.5, unit: 'L', batch: 'BT-2026-441', technician: 'Amos Odhiambo', caseRef: 'ML2026/041' },
  { id: '2', date: '2026-03-20', chemical: 'Cavity Fluid', quantity: 1.0, unit: 'L', batch: 'BT-2026-398', technician: 'Amos Odhiambo', caseRef: 'ML2026/041' },
  { id: '3', date: '2026-03-20', chemical: 'Co-Injection', quantity: 0.5, unit: 'L', batch: 'BT-2026-412', technician: 'Amos Odhiambo', caseRef: 'ML2026/041' },
  { id: '4', date: '2026-03-21', chemical: 'Formaldehyde 37%', quantity: 3.0, unit: 'L', batch: 'BT-2026-441', technician: 'Faith Njeri', caseRef: 'ML2026/042' },
  { id: '5', date: '2026-03-21', chemical: 'Humectant', quantity: 0.75, unit: 'L', batch: 'BT-2026-455', technician: 'Faith Njeri', caseRef: 'ML2026/042' },
  { id: '6', date: '2026-03-23', chemical: 'Surface Disinfectant', quantity: 1.2, unit: 'L', batch: 'BT-2026-460', technician: 'Amos Odhiambo', caseRef: 'ML2026/044' },
  { id: '7', date: '2026-03-24', chemical: 'Formaldehyde 37%', quantity: 2.8, unit: 'L', batch: 'BT-2026-441', technician: 'Peter Kamau', caseRef: 'ML2026/045' },
  { id: '8', date: '2026-03-24', chemical: 'Arterial Fluid', quantity: 1.5, unit: 'L', batch: 'BT-2026-470', technician: 'Peter Kamau', caseRef: 'ML2026/045' },
]

const technicians = [
  { name: 'Amos Odhiambo', procedures: 18, avgDuration: '2h 08m', passRate: 94, chemicalsUsed: 42.3 },
  { name: 'Faith Njeri', procedures: 15, avgDuration: '2h 22m', passRate: 100, chemicalsUsed: 38.7 },
  { name: 'Peter Kamau', procedures: 11, avgDuration: '2h 35m', passRate: 91, chemicalsUsed: 29.1 },
]

// ── Helpers ────────────────────────────────────────────────────────────────────
const methodBadge: Record<Method, string> = { Arterial: 'badge-blue', Cavity: 'badge-purple', Surface: 'badge-teal' }
const statusBadge: Record<EmbalmStatus, string> = { Completed: 'badge-green', 'In Progress': 'badge-amber' }
const qualityBadge: Record<QualityCheck, string> = { Pass: 'badge-green', Fail: 'badge-red', Pending: 'badge-gray' }

// ── Sub-components ─────────────────────────────────────────────────────────────
function RecordsTab({ canWrite, onView, onEdit }: { canWrite: boolean; onView: (r: EmbalmRecord) => void; onEdit: (r: EmbalmRecord) => void }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Case No.</th><th>Deceased</th><th>Technician</th><th>Date</th>
            <th>Start</th><th>End</th><th>Duration</th><th>Chemicals</th>
            <th>Method</th><th>Status</th><th>Quality</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {records.map(r => (
            <tr key={r.id}>
              <td><code style={{ fontSize: 12 }}>{r.caseNo}</code></td>
              <td>{r.deceased}</td>
              <td>{r.technician}</td>
              <td>{r.date}</td>
              <td>{r.startTime}</td>
              <td>{r.endTime || '—'}</td>
              <td>{r.duration}</td>
              <td>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {r.chemicals.map(c => (
                    <span key={c} className="badge badge-gray" style={{ fontSize: 11 }}>{c}</span>
                  ))}
                </div>
              </td>
              <td><span className={`badge ${methodBadge[r.method]}`}>{r.method}</span></td>
              <td><span className={`badge ${statusBadge[r.status]}`}>{r.status}</span></td>
              <td><span className={`badge ${qualityBadge[r.quality]}`}>{r.quality}</span></td>
              <td>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => onView(r)}>View</button>
                  {canWrite && <button className="btn btn-ghost btn-sm" onClick={() => onEdit(r)}>Edit</button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ChemicalLogTab() {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Date</th><th>Chemical</th><th>Quantity</th><th>Batch No.</th>
            <th>Technician</th><th>Case Ref.</th>
          </tr>
        </thead>
        <tbody>
          {chemLog.map(e => (
            <tr key={e.id}>
              <td>{e.date}</td>
              <td>{e.chemical}</td>
              <td><strong>{e.quantity} {e.unit}</strong></td>
              <td><code style={{ fontSize: 12 }}>{e.batch}</code></td>
              <td>{e.technician}</td>
              <td><code style={{ fontSize: 12 }}>{e.caseRef}</code></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function TechnicianTab() {
  return (
    <div className="stats-grid">
      {technicians.map(t => (
        <div key={t.name} className="card">
          <div className="card-header">
            <div>
              <div className="card-title">{t.name}</div>
              <div className="card-sub">Embalming Technician</div>
            </div>
          </div>
          <div className="card-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 20px' }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 2 }}>Total Procedures</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent)' }}>{t.procedures}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 2 }}>Avg Duration</div>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{t.avgDuration}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 2 }}>Quality Pass Rate</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: t.passRate >= 95 ? 'var(--green)' : t.passRate >= 85 ? 'var(--amber)' : 'var(--red)' }}>
                    {t.passRate}%
                  </div>
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 2 }}>Chemicals Used (L)</div>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{t.chemicalsUsed}</div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── View Record Modal ──────────────────────────────────────────────────────────
function ViewRecordModal({ record, onClose }: { record: EmbalmRecord | null; onClose: () => void }) {
  if (!record) return null
  const row = (label: string, value: React.ReactNode) => (
    <div style={{ display: 'flex', gap: 12, padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ width: 130, flexShrink: 0, color: 'var(--muted)', fontSize: 13 }}>{label}</span>
      <span style={{ fontSize: 13 }}>{value}</span>
    </div>
  )
  return (
    <Modal isOpen={!!record} onClose={onClose} title="Embalming Record" size="lg">
      {row('Case No.', <code style={{ fontSize: 12 }}>{record.caseNo}</code>)}
      {row('Deceased', record.deceased)}
      {row('Technician', record.technician)}
      {row('Date', record.date)}
      {row('Start Time', record.startTime)}
      {row('End Time', record.endTime || '—')}
      {row('Duration', record.duration)}
      {row('Chemicals', <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>{record.chemicals.map(c => <span key={c} className="badge badge-gray" style={{ fontSize: 11 }}>{c}</span>)}</div>)}
      {row('Method', <span className={`badge ${methodBadge[record.method]}`}>{record.method}</span>)}
      {row('Status', <span className={`badge ${statusBadge[record.status]}`}>{record.status}</span>)}
      {row('Quality', <span className={`badge ${qualityBadge[record.quality]}`}>{record.quality}</span>)}
      <div className="form-footer" style={{ marginTop: 16 }}>
        <button className="btn btn-secondary" onClick={onClose}>Close</button>
      </div>
    </Modal>
  )
}

// ── Edit Record Modal ──────────────────────────────────────────────────────────
function EditRecordModal({ record, onClose }: { record: EmbalmRecord | null; onClose: () => void }) {
  const { showToast } = useToast()
  const [form, setForm] = useState<EmbalmRecord | null>(record ? { ...record } : null)

  useEffect(() => { setForm(record ? { ...record } : null) }, [record])

  if (!record || !form) return null

  const set = (field: keyof EmbalmRecord, value: string) => setForm(prev => prev ? { ...prev, [field]: value } : prev)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    showToast('Embalming record updated successfully', 'success')
    onClose()
  }

  return (
    <Modal isOpen={!!record} onClose={onClose} title="Edit Embalming Record" size="lg">
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Case Number</label>
            <input className="form-input" value={form.caseNo} onChange={e => set('caseNo', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Deceased Name</label>
            <input className="form-input" value={form.deceased} onChange={e => set('deceased', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Technician</label>
            <select className="form-select" value={form.technician} onChange={e => set('technician', e.target.value)} required>
              {technicians.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="form-input" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Start Time</label>
            <input className="form-input" type="time" value={form.startTime} onChange={e => set('startTime', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">End Time</label>
            <input className="form-input" type="time" value={form.endTime} onChange={e => set('endTime', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Method</label>
            <select className="form-select" value={form.method} onChange={e => set('method', e.target.value as Method)} required>
              <option>Arterial</option><option>Cavity</option><option>Surface</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status} onChange={e => set('status', e.target.value as EmbalmStatus)} required>
              <option>In Progress</option><option>Completed</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Quality Check</label>
            <select className="form-select" value={form.quality} onChange={e => set('quality', e.target.value as QualityCheck)}>
              <option>Pending</option><option>Pass</option><option>Fail</option>
            </select>
          </div>
          <div className="form-group form-full">
            <label className="form-label">Chemicals Used</label>
            <input className="form-input" value={form.chemicals.join(', ')} onChange={e => setForm(prev => prev ? { ...prev, chemicals: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } : prev)} />
          </div>
        </div>
        <div className="form-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save Changes</button>
        </div>
      </form>
    </Modal>
  )
}

// ── Log Embalming Modal ────────────────────────────────────────────────────────
function LogEmbalmingModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { showToast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    showToast('Embalming record logged successfully', 'success')
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Log Embalming Procedure" size="lg">
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Case Number</label>
            <select className="form-select" required>
              <option value="">Select case…</option>
              {records.map(r => <option key={r.id} value={r.caseNo}>{r.caseNo} — {r.deceased}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Deceased Name</label>
            <input className="form-input" placeholder="Full name" required />
          </div>
          <div className="form-group">
            <label className="form-label">Technician</label>
            <select className="form-select" required>
              <option value="">Select technician</option>
              {technicians.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="form-input" type="date" required />
          </div>
          <div className="form-group">
            <label className="form-label">Start Time</label>
            <input className="form-input" type="time" required />
          </div>
          <div className="form-group">
            <label className="form-label">End Time</label>
            <input className="form-input" type="time" />
          </div>
          <div className="form-group">
            <label className="form-label">Method</label>
            <select className="form-select" required>
              <option value="">Select method</option>
              <option>Arterial</option>
              <option>Cavity</option>
              <option>Surface</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-select" required>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Quality Check</label>
            <select className="form-select">
              <option>Pending</option>
              <option>Pass</option>
              <option>Fail</option>
            </select>
          </div>
          <div className="form-group form-full">
            <label className="form-label">Chemicals Used</label>
            <input className="form-input" placeholder="e.g. Formaldehyde 37%, Cavity Fluid (comma-separated)" />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" rows={3} placeholder="Additional observations or notes..." />
          </div>
        </div>
        <div className="form-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Log Procedure</button>
        </div>
      </form>
    </Modal>
  )
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function EmbalmingRecords() {
  const [modalOpen, setModalOpen] = useState(false)
  const [viewRecord, setViewRecord] = useState<EmbalmRecord | null>(null)
  const [editRecord, setEditRecord] = useState<EmbalmRecord | null>(null)
  const { isFull } = usePermissions()

  const totalChemicals = chemLog.reduce((s, e) => s + e.quantity, 0).toFixed(1)

  const tabs = [
    { id: 'records', label: 'Embalming Records', count: records.length, content: <RecordsTab canWrite={isFull('embalming')} onView={setViewRecord} onEdit={setEditRecord} /> },
    { id: 'chemicals', label: 'Chemical Log', count: chemLog.length, content: <ChemicalLogTab /> },
    { id: 'technicians', label: 'Technician Performance', content: <TechnicianTab /> },
  ]

  return (
    <div className="page">
      <PageHeader
        title="Embalming Records"
        subtitle="Chemical usage tracking and procedure management"
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Embalming Records' }]}
        actions={
          isFull('embalming') && (
            <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
              + Log Embalming
            </button>
          )
        }
      />

      <div className="stats-grid">
        <StatCard label="Total Embalmed (YTD)" value={44} delta="+6 vs last year" deltaType="up" color="blue" />
        <StatCard label="This Month" value={5} delta="+2 vs last month" deltaType="up" color="green" />
        <StatCard label="Avg Duration" value="2h 14m" delta="−8m vs last month" deltaType="up" color="purple" />
        <StatCard label="Chemical Usage (L)" value={totalChemicals} delta="YTD total" deltaType="neutral" color="amber" />
      </div>

      <Tabs tabs={tabs} />

      <LogEmbalmingModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
      <ViewRecordModal record={viewRecord} onClose={() => setViewRecord(null)} />
      <EditRecordModal record={editRecord} onClose={() => setEditRecord(null)} />
    </div>
  )
}
