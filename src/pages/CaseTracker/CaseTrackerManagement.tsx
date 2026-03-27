import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import AlertRow from '../../components/ui/AlertRow'
import { CaseStatusBadge, PriorityBadge } from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import Tabs from '../../components/ui/Tabs'
import { FiltersBar, SearchInput, SelectFilter } from '../../components/ui/FiltersBar'
import Modal from '../../components/ui/Modal'
import QuickIntakeForm from '../../components/forms/QuickIntakeForm'
import { usePermissions } from '../../hooks/usePermissions'
import { sampleCases, getFullName } from '../../data/sampleData'

export default function CaseTrackerManagement() {
  const navigate = useNavigate()
  const { isFull } = usePermissions()
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [stageFilter, setStageFilter] = useState('')
  const [intakeOpen, setIntakeOpen] = useState(false)

  const filtered = sampleCases.filter(c => {
    const q = search.toLowerCase()
    const matchSearch = !q || getFullName(c).toLowerCase().includes(q) || c.case_number.toLowerCase().includes(q)
    const matchPriority = !priorityFilter || c.priority === priorityFilter
    const matchStage = !stageFilter || c.status === stageFilter
    return matchSearch && matchPriority && matchStage
  })

  const CaseCard = ({ cases }: { cases: typeof sampleCases }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 20 }}>
      {cases.length === 0 ? (
        <div className="empty-state">
          <div className="empty-title">No cases found</div>
          <div className="empty-sub">Try adjusting your search or filters</div>
        </div>
      ) : cases.map(c => (
        <div
          key={c.id}
          style={{
            background: 'var(--light)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '16px 20px',
            display: 'flex', alignItems: 'center', gap: 16,
            flexWrap: 'wrap', cursor: 'pointer', transition: 'all 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
          onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
          onClick={() => navigate('/case-tracker/' + c.id)}
        >
          <Avatar name={getFullName(c)} size={42} />
          <div style={{ flex: 1, minWidth: 160 }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{getFullName(c)}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              {c.case_number} · {c.gender}, {c.age_person}y · DOD: {c.date_of_death}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <CaseStatusBadge status={c.status} />
            <PriorityBadge priority={c.priority} />
            <span className="badge badge-gray">
              {c.storage_assignment[0]?.slot_number ?? 'No room'}
            </span>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            <button
              className="btn btn-sm btn-secondary"
              onClick={e => { e.stopPropagation(); navigate('/case-tracker/' + c.id) }}
            >
              View
            </button>
          </div>
        </div>
      ))}
    </div>
  )

  const tabs = [
    {
      id: 'all',
      label: 'All Cases',
      count: sampleCases.length,
      content: <CaseCard cases={filtered} />,
    },
    {
      id: 'active',
      label: 'Active',
      count: sampleCases.filter(c => c.status !== 'Released').length,
      content: <CaseCard cases={filtered.filter(c => c.status !== 'Released')} />,
    },
    {
      id: 'autopsy',
      label: 'Pending Autopsy',
      count: sampleCases.filter(c => c.status === 'Awaiting Autopsy').length,
      content: <CaseCard cases={filtered.filter(c => c.status === 'Awaiting Autopsy')} />,
    },
    {
      id: 'released',
      label: 'Released',
      count: sampleCases.filter(c => c.status === 'Released').length,
      content: <CaseCard cases={filtered.filter(c => c.status === 'Released')} />,
    },
    {
      id: 'urgent',
      label: 'Urgent',
      count: sampleCases.filter(c => c.priority === 'Urgent').length,
      content: (
        <div style={{ padding: 20 }}>
          <AlertRow variant="danger" className="mb-16">
            {sampleCases.filter(c => c.priority === 'Urgent').length} cases require immediate attention
          </AlertRow>
          <CaseCard cases={filtered.filter(c => c.priority === 'Urgent')} />
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Case Tracker"
        subtitle="Monitor and manage all mortuary case workflows in one place"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Case Tracker' }]}
        actions={
          isFull('deceased') && (
          <button className="btn btn-primary" onClick={() => setIntakeOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <line x1={12} y1={5} x2={12} y2={19} />
              <line x1={5} y1={12} x2={19} y2={12} />
            </svg>
            Register New Case
          </button>
          )
        }
      />

      <div className="stats-grid mb-24" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        <StatCard label="Total Cases" value={sampleCases.length} color="blue" onClick={() => setStageFilter('')} />
        <StatCard label="Active Cases" value={sampleCases.filter(c => c.status !== 'Released').length} color="red" onClick={() => setStageFilter('Admitted')} />
        <StatCard label="Pending Tasks" value={8} color="amber" onClick={() => setStageFilter('Awaiting Autopsy')} />
        <StatCard label="Completed Today" value={3} color="green" onClick={() => setStageFilter('Released')} />
      </div>

      <div className="card">
        <Tabs tabs={tabs} defaultTab="all" />
        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', background: 'var(--light)' }}>
          <FiltersBar>
            <SearchInput value={search} onChange={setSearch} placeholder="Search cases…" />
            <SelectFilter
              value={priorityFilter}
              onChange={setPriorityFilter}
              options={[
                { value: 'Urgent', label: 'Urgent' },
                { value: 'High', label: 'High' },
                { value: 'Normal', label: 'Normal' },
              ]}
              placeholder="All Priorities"
            />
            <SelectFilter
              value={stageFilter}
              onChange={setStageFilter}
              options={[
                { value: 'Admitted', label: 'Admission' },
                { value: 'Awaiting Autopsy', label: 'Autopsy' },
                { value: 'In Preparation', label: 'Preparation' },
                { value: 'Awaiting Release', label: 'Release' },
              ]}
              placeholder="All Stages"
            />
            {(priorityFilter || stageFilter) && (
              <button className="btn btn-ghost btn-sm" onClick={() => { setPriorityFilter(''); setStageFilter('') }}>Clear</button>
            )}
          </FiltersBar>
        </div>
      </div>

      <Modal isOpen={intakeOpen} onClose={() => setIntakeOpen(false)} title="Quick Intake — New Admission" size="lg">
        <QuickIntakeForm onSuccess={() => setIntakeOpen(false)} />
      </Modal>
    </>
  )
}
