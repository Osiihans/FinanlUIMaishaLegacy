import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { samplePreparation } from '../../data/sampleData'
import type { PreparationRecord } from '../../types'
import { usePermissions } from '../../hooks/usePermissions'

const statusColors: Record<string, string> = {
  Completed: 'badge-green',
  'In Progress': 'badge-blue',
  Awaiting: 'badge-amber',
  'On Hold': 'badge-gray',
}

const defaultChecklist = [
  'Body received and identified',
  'Embalming completed',
  'Cosmetic preparation done',
  'Dressing / clothing applied',
  'Casket / container prepared',
  'Final inspection passed',
  'Family viewing ready',
]

export default function PreparationManagement() {
  const navigate = useNavigate()
  const { isFull } = usePermissions()
  const [records, setRecords] = useState<PreparationRecord[]>(samplePreparation)
  const [statusFilter, setStatusFilter] = useState('')
  const [selected, setSelected] = useState<PreparationRecord | null>(null)
  const [checklistOpen, setChecklistOpen] = useState(false)
  const [logOpen, setLogOpen] = useState(false)
  const [confirmHold, setConfirmHold] = useState<string | null>(null)
  const [checks, setChecks] = useState<Record<string, boolean>>({})

  const openChecklist = (r: PreparationRecord) => {
    setSelected(r)
    const init: Record<string, boolean> = {}
    defaultChecklist.forEach((t, i) => {
      const item = r.checklist?.[i]
      init[t] = item?.is_completed ?? false
    })
    setChecks(init)
    setChecklistOpen(true)
  }

  const toggleCheck = (task: string) =>
    setChecks(prev => ({ ...prev, [task]: !prev[task] }))

  const completedCount = Object.values(checks).filter(Boolean).length
  const pct = Math.round((completedCount / defaultChecklist.length) * 100)

  const putOnHold = (id: string) => {
    setRecords(prev => prev.map(r => r.id === id ? { ...r, status: 'On Hold' as const } : r))
  }

  return (
    <>
      <PageHeader
        title="Body Preparation"
        subtitle="Track embalming, dressing and preparation status for all cases"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Preparation' }]}
        actions={
          isFull('preparation') && (
            <button className="btn btn-primary" onClick={() => setLogOpen(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
              Log Preparation
            </button>
          )
        }
      />

      <div className="stats-grid mb-24" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        <StatCard label="Awaiting Preparation" value={records.filter(r => r.status === 'Awaiting').length} color="amber" onClick={() => setStatusFilter('Awaiting')} />
        <StatCard label="In Progress" value={records.filter(r => r.status === 'In Progress').length} color="blue" onClick={() => setStatusFilter('In Progress')} />
        <StatCard label="Completed" value={records.filter(r => r.status === 'Completed').length} color="green" onClick={() => setStatusFilter('Completed')} />
        <StatCard label="On Hold" value={records.filter(r => r.status === 'On Hold').length} color="purple" onClick={() => setStatusFilter('On Hold')} />
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Preparation Queue</div>
          {statusFilter && <button className="btn btn-ghost btn-sm" onClick={() => setStatusFilter('')}>Clear filter ×</button>}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Case</th><th>Deceased</th><th>Services Required</th>
                <th>Assigned To</th><th>Status</th><th>Target Date</th><th>Progress</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.filter(r => !statusFilter || r.status === statusFilter).map(p => {
                const done = p.checklist?.filter(c => c.is_completed).length ?? 0
                const total = p.checklist?.length || defaultChecklist.length
                const progress = Math.round((done / total) * 100)
                return (
                  <tr key={p.id}>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{p.case_number}</span></td>
                    <td style={{ fontWeight: 500 }}>{p.deceased_name}</td>
                    <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{p.services_required.join(', ')}</td>
                    <td style={{ fontSize: 12.5 }}>{p.assigned_technician_name ?? <span style={{ color: 'var(--red)', fontStyle: 'italic' }}>Unassigned</span>}</td>
                    <td><span className={`badge ${statusColors[p.status] ?? 'badge-gray'}`}>{p.status}</span></td>
                    <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{p.target_date ?? '—'}</td>
                    <td style={{ minWidth: 100 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ flex: 1 }}>
                          <div className="progress-fill" style={{ width: `${progress}%`, background: progress === 100 ? 'var(--green)' : 'var(--accent)' }} />
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--muted)', minWidth: 28 }}>{progress}%</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {isFull('preparation') && (
                          <button className="btn btn-sm btn-secondary" onClick={() => openChecklist(p)}>Checklist</button>
                        )}
                        {isFull('preparation') && p.status !== 'On Hold' && p.status !== 'Completed' && (
                          <button className="btn btn-sm btn-ghost" onClick={() => setConfirmHold(p.id)}>Hold</button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Checklist Modal */}
      <Modal isOpen={checklistOpen} onClose={() => setChecklistOpen(false)} title={`Preparation Checklist — ${selected?.deceased_name ?? ''}`} size="md">
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>{completedCount} of {defaultChecklist.length} tasks complete</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: pct === 100 ? 'var(--green)' : 'var(--accent)' }}>{pct}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${pct}%`, background: pct === 100 ? 'var(--green)' : 'var(--accent)' }} />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {defaultChecklist.map(task => (
            <label key={task} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', cursor: 'pointer', background: checks[task] ? 'var(--accent-dim)' : 'var(--card)', transition: 'all 0.15s' }}>
              <input type="checkbox" checked={!!checks[task]} onChange={() => toggleCheck(task)} style={{ accentColor: 'var(--accent)', width: 16, height: 16, flexShrink: 0 }} />
              <span style={{ fontSize: 13.5, textDecoration: checks[task] ? 'line-through' : 'none', color: checks[task] ? 'var(--muted)' : 'var(--text)' }}>{task}</span>
            </label>
          ))}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={() => setChecklistOpen(false)}>Close</button>
          <button className="btn btn-primary" onClick={() => setChecklistOpen(false)}>Save Progress</button>
        </div>
      </Modal>

      {/* Log Preparation Modal */}
      <Modal isOpen={logOpen} onClose={() => setLogOpen(false)} title="Log New Preparation" size="md">
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Case Number *</label>
            <input className="form-input" placeholder="ML2026/..." />
          </div>
          <div className="form-group">
            <label className="form-label">Assign Technician</label>
            <select className="form-select"><option value="">Select technician</option><option>John Mwangi</option><option>Alice Njeri</option></select>
          </div>
          <div className="form-group form-full">
            <label className="form-label">Services Required</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
              {['Embalming', 'Dressing', 'Cosmetics', 'Casket Prep', 'Refrigeration Only', 'Special Religious Prep'].map(s => (
                <label key={s} style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 13, cursor: 'pointer' }}>
                  <input type="checkbox" style={{ accentColor: 'var(--accent)' }} /> {s}
                </label>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Target Completion Date</label>
            <input className="form-input" type="date" />
          </div>
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select className="form-select"><option>Normal</option><option>High</option><option>Urgent</option></select>
          </div>
          <div className="form-group form-full">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" placeholder="Special instructions, religious requirements, family requests…" />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={() => setLogOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={() => setLogOpen(false)}>Create Preparation Record</button>
        </div>
      </Modal>

      {/* Confirm Hold */}
      <ConfirmDialog
        isOpen={!!confirmHold}
        onClose={() => setConfirmHold(null)}
        onConfirm={() => confirmHold && putOnHold(confirmHold)}
        title="Put Case On Hold"
        message="This will pause the preparation workflow for this case. You can resume it at any time."
        confirmLabel="Put On Hold"
      />
    </>
  )
}
