import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { CaseStatusBadge, PriorityBadge } from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import ProgressBar from '../../components/ui/ProgressBar'
import { FiltersBar, SearchInput, SelectFilter } from '../../components/ui/FiltersBar'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import CaseDrawer from '../../components/ui/CaseDrawer'
import { useToast } from '../../hooks/useToast'
import { usePermissions } from '../../hooks/usePermissions'
import { sampleCases, getFullName, computeDaysInCare } from '../../data/sampleData'
import type { CaseStatus, CasePriority, PersonalInfo } from '../../types'

const statusOptions = [
  { value: 'Admitted', label: 'Admitted' },
  { value: 'In Preparation', label: 'In Preparation' },
  { value: 'Awaiting Autopsy', label: 'Awaiting Autopsy' },
  { value: 'Embalming', label: 'Embalming' },
  { value: 'Released', label: 'Released' },
]

const priorityOptions = [
  { value: 'Normal', label: 'Normal' },
  { value: 'High', label: 'High' },
  { value: 'Urgent', label: 'Urgent' },
]

function EditCaseModal({ c, onClose }: { c: PersonalInfo; onClose: () => void }) {
  const { showToast } = useToast()
  return (
    <div className="form-grid">
      <div className="form-group"><label className="form-label">First Name</label><input className="form-input" defaultValue={c.first_name} /></div>
      <div className="form-group"><label className="form-label">Last Name</label><input className="form-input" defaultValue={c.last_name} /></div>
      <div className="form-group"><label className="form-label">Status</label>
        <select className="form-select" defaultValue={c.status}>
          {statusOptions.map(o => <option key={o.value}>{o.label}</option>)}
        </select>
      </div>
      <div className="form-group"><label className="form-label">Priority</label>
        <select className="form-select" defaultValue={c.priority}>
          {priorityOptions.map(o => <option key={o.value}>{o.label}</option>)}
        </select>
      </div>
      <div className="form-group"><label className="form-label">Cold Room Slot</label>
        <select className="form-select" defaultValue={c.storage_assignment[0]?.slot_number ?? ''}>
          <option>A-1</option><option>A-2</option><option>A-3</option><option>B-1</option><option>B-2</option>
        </select>
      </div>
      <div className="form-group"><label className="form-label">Days in Care</label><input className="form-input" type="number" defaultValue={c.days_in_care ?? 0} /></div>
      <div className="form-footer form-full">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={() => { showToast('Case record updated', 'success'); onClose() }}>Save Changes</button>
      </div>
    </div>
  )
}

export default function DeceasedManagement() {
  const navigate = useNavigate()
  const { isFull } = usePermissions()
  const { showToast } = useToast()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [editCase, setEditCase] = useState<PersonalInfo | null>(null)
  const [deleteCase, setDeleteCase] = useState<PersonalInfo | null>(null)
  const [drawerCase, setDrawerCase] = useState<PersonalInfo | null>(null)

  const filtered = sampleCases.filter(c => {
    const q = search.toLowerCase()
    const matchSearch = !q ||
      getFullName(c).toLowerCase().includes(q) ||
      c.case_number.toLowerCase().includes(q) ||
      c.next_of_keen_info[0]?.full_name.toLowerCase().includes(q)
    const matchStatus = !statusFilter || c.status === statusFilter
    const matchPriority = !priorityFilter || c.priority === priorityFilter
    return matchSearch && matchStatus && matchPriority
  })

  const handleExport = () => {
    const rows = [
      ['Case ID', 'Name', 'Gender', 'Age', 'Date of Death', 'Status', 'Priority', 'Cold Room', 'Next of Kin', 'Days in Care'],
      ...filtered.map(c => [
        c.case_number, getFullName(c), c.gender, c.age_person ?? '',
        c.date_of_death, c.status, c.priority,
        c.storage_assignment[0]?.slot_number ?? '',
        c.next_of_keen_info[0]?.full_name ?? '',
        String(c.days_in_care ?? 0),
      ]),
    ]
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'deceased-records.csv'
    a.click()
  }

  return (
    <>
      <PageHeader
        title="Deceased Management"
        subtitle="Manage deceased person records and documentation"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Deceased' }]}
        actions={
          <>
            {isFull('deceased') && (
              <button className="btn btn-ghost btn-sm" onClick={handleExport}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1={12} y1={15} x2={12} y2={3}/>
                </svg>
                Export CSV
              </button>
            )}
            {isFull('deceased') && (
              <button className="btn btn-secondary" onClick={() => navigate('/deceased/quick')}>Quick Register</button>
            )}
            {isFull('deceased') && (
              <button className="btn btn-primary" onClick={() => navigate('/deceased/intake')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
                Full Registration
              </button>
            )}
          </>
        }
      />

      <div className="stats-grid mb-24" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        <StatCard label="Total Records" value={148} delta="All time" deltaType="neutral" color="blue" onClick={() => { setStatusFilter(''); setSearch('') }} />
        <StatCard label="Active Cases" value={24} delta="↑ 3 today" deltaType="up" color="amber" onClick={() => { setStatusFilter('Admitted'); setSearch('') }} />
        <StatCard label="Released This Month" value={18} delta="↑ 4 vs last month" deltaType="up" color="green" onClick={() => { setStatusFilter('Released'); setSearch('') }} />
        <StatCard label="Avg. Stay (days)" value="4.2" delta="Within normal range" deltaType="neutral" color="purple" onClick={() => navigate('/case-tracker')} />
      </div>

      <div className="card">
        <FiltersBar>
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name, case ID, family…" />
          <SelectFilter value={statusFilter} onChange={setStatusFilter} options={statusOptions} placeholder="All Status" />
          <SelectFilter value={priorityFilter} onChange={setPriorityFilter} options={priorityOptions} placeholder="All Priority" />
          <select className="filter-input">
            <option>All Rooms</option>
            <option>Room A</option><option>Room B</option><option>Room C</option><option>Room D</option>
          </select>
          <input className="filter-input" type="date" title="Date of death from" />
          {(search || statusFilter || priorityFilter) && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setStatusFilter(''); setPriorityFilter('') }}>
              Clear filters
            </button>
          )}
        </FiltersBar>

        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>
            Showing <strong style={{ color: 'var(--text)' }}>{filtered.length}</strong> of {sampleCases.length} records
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Case ID</th><th>Deceased</th><th>Age / Gender</th>
                <th>Date of Death</th><th>Status</th><th>Cold Room</th>
                <th>Next of Kin</th><th>Days In Care</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontSize: 12, background: 'var(--light)', padding: '2px 6px', borderRadius: 4 }}>
                      {c.case_number}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={() => setDrawerCase(c)}>
                      <Avatar name={getFullName(c)} size={30} />
                      <strong style={{ fontSize: 13.5, color: 'var(--accent)', textDecoration: 'underline dotted' }}>{getFullName(c)}</strong>
                    </div>
                  </td>
                  <td>{c.age_person}y / {c.gender}</td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{c.date_of_death}</td>
                  <td><CaseStatusBadge status={c.status} /></td>
                  <td>
                    <code style={{ fontSize: 12, background: 'var(--light)', padding: '2px 6px', borderRadius: 4 }}>
                      {c.storage_assignment[0]?.slot_number ?? '—'}
                    </code>
                  </td>
                  <td style={{ fontSize: 12.5 }}>{c.next_of_keen_info[0]?.full_name ?? '—'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 600 }}>{computeDaysInCare(c.admitted_at)}</span>
                      <ProgressBar value={(c.days_in_care ?? 0)} max={14} color="var(--accent)" height={5} />
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-ghost" onClick={() => navigate(`/case-tracker/${c.id}`)}>View</button>
                      {isFull('deceased') && (
                        <button className="btn btn-sm btn-secondary" onClick={() => setEditCase(c)}>Edit</button>
                      )}
                      {isFull('deceased') && (
                        <button className="btn btn-sm btn-danger" onClick={() => setDeleteCase(c)}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 12, height: 12 }}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!editCase} onClose={() => setEditCase(null)} title={`Edit — ${editCase ? getFullName(editCase) : ''}`} size="md">
        {editCase && <EditCaseModal c={editCase} onClose={() => setEditCase(null)} />}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteCase}
        onClose={() => setDeleteCase(null)}
        onConfirm={() => setDeleteCase(null)}
        title="Delete Record"
        message={`Are you sure you want to delete the record for ${deleteCase ? getFullName(deleteCase) : ''}? This action cannot be undone.`}
        confirmLabel="Delete Record"
        danger
      />
      <CaseDrawer case_={drawerCase} onClose={() => setDrawerCase(null)} />
    </>
  )
}
