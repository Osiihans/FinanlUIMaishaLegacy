import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import AlertRow from '../../components/ui/AlertRow'
import Modal from '../../components/ui/Modal'
import QuickIntakeForm from '../../components/forms/QuickIntakeForm'
import { CaseStatusBadge, PriorityBadge } from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import ProgressBar from '../../components/ui/ProgressBar'
import CaseDrawer from '../../components/ui/CaseDrawer'
import { useToast } from '../../hooks/useToast'
import { usePermissions } from '../../hooks/usePermissions'
import { useAttendance } from '../../hooks/useAttendance'
import { ROLE_LABELS } from '../../API/permissions'
import { sampleCases, sampleColdRooms, sampleAutopsyCases, sampleInvoices, samplePreparation, sampleTransportRequests, sampleStaff, getFullName } from '../../data/sampleData'
import type { PersonalInfo } from '../../types'

const monthlyData = [
  { m: 'Oct', v: 21 }, { m: 'Nov', v: 19 }, { m: 'Dec', v: 17 },
  { m: 'Jan', v: 23 }, { m: 'Feb', v: 26 }, { m: 'Mar', v: 27 },
]

const recentActivity = [
  { c: 'var(--green)', t: 'Body released — ML2026/043 (John Kamau) to Kamau Family. Authorized by Dr. Kariuki.', time: 'Today 14:22' },
  { c: 'var(--blue)', t: 'Autopsy report finalized — A-2026-088 by Dr. Wanjiku', time: 'Today 11:15' },
  { c: 'var(--amber)', t: 'Cold Room B temperature adjusted — reset to -2.5°C', time: 'Today 09:40' },
  { c: 'var(--purple)', t: 'New case admitted — ML2026/046 (Fatuma Hassan, 29F)', time: 'Today 08:11' },
  { c: 'var(--red)', t: 'Invoice INV-2026-097 marked overdue — KES 32,000', time: 'Yesterday' },
  { c: 'var(--accent)', t: 'Embalming completed — ML2026/041 (James Ngugi)', time: 'Yesterday' },
]

const quickActions = [
  { label: 'New Admission', to: null, icon: <path d="M12 5v14M5 12h14" />, modal: true },
  { label: 'Schedule Autopsy', to: '/autopsy', icon: <><circle cx={12} cy={12} r={10} /><path d="M9 9h.01M15 9h.01M9 15h6" /></>, modal: false },
  { label: 'Release Body', to: '/release', icon: <path d="M5 12h14M12 5l7 7-7 7" />, modal: false },
  { label: 'Create Invoice', to: '/billing', icon: <><rect x={1} y={4} width={22} height={16} rx={2} /><line x1={1} y1={10} x2={23} y2={10} /></>, modal: false },
  { label: 'Transport Request', to: '/transport', icon: <><rect x={1} y={3} width={15} height={13} /><path d="M16 8h4l3 3v3h-7V8z" /><circle cx={5.5} cy={18.5} r={2.5} /><circle cx={18.5} cy={18.5} r={2.5} /></>, modal: false },
  { label: 'Upload Document', to: '/documents', icon: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></>, modal: false },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { role, can } = usePermissions()
  const attendance = useAttendance()
  const [intakeOpen, setIntakeOpen] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [now, setNow] = useState(new Date())
  const [selectedCase, setSelectedCase] = useState<PersonalInfo | null>(null)

  // Derived stats from real data
  const activeCases = sampleCases.filter(c => c.status !== 'Released')
  const totalOccupancy = sampleColdRooms.reduce((s, r) => s + r.current_occupancy, 0)
  const totalCapacity = sampleColdRooms.reduce((s, r) => s + r.capacity, 0)
  const occupancyPct = Math.round((totalOccupancy / totalCapacity) * 100)
  const autopsiesScheduled = sampleAutopsyCases.filter(a => a.status === 'Scheduled' || a.status === 'In Progress').length
  const overdueInvoices = sampleInvoices.filter(i => i.status === 'Overdue')
  const outstandingTotal = sampleInvoices.reduce((s, i) => s + i.balance, 0)
  const coldRoomData = sampleColdRooms.map(r => ({
    l: r.name, occ: r.current_occupancy, cap: r.capacity,
    c: r.temperature_celsius > r.temperature_threshold_max ? 'var(--red)' : r.current_occupancy / r.capacity > 0.8 ? 'var(--amber)' : 'var(--green)',
  }))

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(t)
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    await new Promise(r => setTimeout(r, 900))
    setRefreshing(false)
    showToast('Dashboard refreshed', 'success')
  }

  const dateStr = now.toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const timeStr = now.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`${dateStr} · ${timeStr} · Nairobi County Hospital Mortuary`}
        actions={
          <>
            <button className="btn btn-ghost btn-sm" onClick={handleRefresh} disabled={refreshing}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14, animation: refreshing ? 'spin 0.8s linear infinite' : 'none' }}>
                <polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-.08-4.49" />
              </svg>
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
            <button className="btn btn-primary" onClick={() => setIntakeOpen(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19} /><line x1={5} y1={12} x2={19} y2={12} /></svg>
              New Admission
            </button>
          </>
        }
      />

      {/* Alert */}
      <div className="mb-16">
        <AlertRow variant="danger">
          <strong>Temperature Alert:</strong> Cold Room A is at 2.1°C — exceeds threshold. Maintenance notified.
        </AlertRow>
      </div>

      {/* Role-specific Stats */}
      <div className="stats-grid mb-24 reveal-stagger" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(155px,1fr))' }}>
        {/* Always visible to all */}
        {can('deceased') && <StatCard label="Total In Care" value={activeCases.length} delta="↑ 3 from yesterday" deltaType="up" color="teal" onClick={() => navigate('/deceased')}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx={9} cy={7} r={4}/></svg>} />}
        {can('case-tracker') && <StatCard label="Pending Tasks" value={sampleCases.filter(c => c.status === 'Awaiting Autopsy' || c.status === 'Admitted').length} delta="↑ 2 high priority" deltaType="down" color="amber" onClick={() => navigate('/case-tracker')}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>} />}
        {can('autopsy') && <StatCard label="Autopsies Today" value={autopsiesScheduled} delta="1 pending confirmation" deltaType="neutral" color="blue" onClick={() => navigate('/autopsy')}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><circle cx={12} cy={12} r={10}/></svg>} />}
        {can('preparation') && <StatCard label="Preparations" value={samplePreparation.filter(p => p.status === 'In Progress').length} delta="In progress" deltaType="neutral" color="purple" onClick={() => navigate('/preparation')}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>} />}
        {can('release') && <StatCard label="Releases Today" value={2} delta="On schedule" deltaType="up" color="green" onClick={() => navigate('/release')}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><polyline points="20 6 9 17 4 12"/></svg>} />}
        {can('cold-room') && <StatCard label="Cold Room Occ." value={`${occupancyPct}%`} delta={`${totalOccupancy} of ${totalCapacity} slots`} deltaType="neutral" color="purple" onClick={() => navigate('/cold-room')}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><line x1={12} y1={2} x2={12} y2={22}/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>} />}
        {can('billing') && <StatCard label="Outstanding Bills" value={`KES ${Math.round(outstandingTotal/1000)}K`} delta={`${overdueInvoices.length} overdue`} deltaType="down" color="red" onClick={() => navigate('/billing')}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><line x1={12} y1={1} x2={12} y2={23}/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>} />}
        {can('transport') && <StatCard label="Active Trips" value={sampleTransportRequests.filter(r => r.status === 'In Transit').length} delta="In transit now" deltaType="neutral" color="blue" onClick={() => navigate('/transport')}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><rect x={1} y={3} width={15} height={13}/><path d="M16 8h4l3 3v5h-7V8z"/></svg>} />}
        {can('staff') && <StatCard label="Active Staff" value={sampleStaff.filter(s => s.status === 'Active').length} delta="On duty today" deltaType="up" color="teal" onClick={() => navigate('/staff')}
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx={9} cy={7} r={4}/></svg>} />}
        {can('staff') && attendance.presentToday > 0 && <StatCard label="Clocked In Today" value={attendance.presentToday} delta={attendance.lateToday > 0 ? `${attendance.lateToday} late` : 'All on time'} deltaType={attendance.lateToday > 0 ? 'down' : 'up'} color="green" onClick={() => navigate('/staff')} />}
      </div>

      {/* Active Cases Table — only for roles that can see cases */}
      {can('deceased') && <div className="card mb-20">
        <div className="card-header">
          <div>
            <div className="card-title">Active Cases</div>
            <div className="card-sub">Current cases requiring attention</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/deceased')}>View all</button>
        </div>
        <div className="card-body" style={{ paddingTop: 0 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Case ID</th><th>Deceased</th><th>Date of Death</th>
                  <th>Status</th><th>Priority</th><th>Room</th><th>Next of Kin</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeCases.map(c => (
                  <tr key={c.id}>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)', background: 'var(--light)', padding: '2px 6px', borderRadius: 4 }}>{c.case_number}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={() => setSelectedCase(c)}>
                        <Avatar name={getFullName(c)} size={28} />
                        <div>
                          <div style={{ fontWeight: 500, fontSize: 13, color: 'var(--accent)', textDecoration: 'underline dotted' }}>{getFullName(c)}</div>
                          <div style={{ fontSize: 11, color: 'var(--muted)' }}>{c.gender}, {c.age_person}y</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{c.date_of_death}</td>
                    <td><CaseStatusBadge status={c.status} /></td>
                    <td><PriorityBadge priority={c.priority} /></td>
                    <td><code style={{ fontSize: 12, background: 'var(--light)', padding: '2px 6px', borderRadius: 4 }}>{c.storage_assignment[0]?.slot_number ?? '—'}</code></td>
                    <td style={{ fontSize: 12.5 }}>{c.next_of_keen_info[0]?.full_name ?? '—'}</td>
                    <td><button className="btn btn-sm btn-ghost" onClick={() => navigate(`/case-tracker/${c.id}`)}>View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>}

      {/* Bottom Grid — only for roles with broader access */}
      {(can('billing') || can('cold-room') || can('reports') || can('deceased')) && <div className="grid-2 mb-20">
        {/* Monthly chart */}
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Monthly Admissions</div><div className="card-sub">2026 year to date</div></div>
            <span className="badge badge-green">+12% vs 2024</span>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 16 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700 }}>87</span>
              <span className="kpi-change up">+9 this month</span>
            </div>
            <div className="bar-chart">
              {monthlyData.map((b, i) => (
                <div key={b.m} className="bar-col">
                  <div className="bar-val">{b.v}</div>
                  <div className="bar" style={{ height: b.v * 3.2, background: i === 5 ? 'var(--accent)' : 'var(--border)' }} />
                  <div className="bar-month">{b.m}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cold room occupancy */}
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Cold Room Occupancy</div><div className="card-sub">Live status across 4 rooms</div></div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/cold-room')}>Manage</button>
          </div>
          <div className="card-body">
            <div className="chart-bar-wrap">
              {coldRoomData.map(r => (
                <div key={r.l} className="chart-bar-row">
                  <span className="chart-bar-label">{r.l}</span>
                  <div className="chart-bar-track">
                    <div className="chart-bar-fill" style={{ width: `${(r.occ / r.cap) * 100}%`, background: r.c }} />
                  </div>
                  <span className="chart-bar-val">{r.occ}/{r.cap}</span>
                </div>
              ))}
            </div>
            <div className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--muted)' }}>
              <span>Total capacity: {totalCapacity} slots</span>
              <span>Available: {totalCapacity - totalOccupancy} slots</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="card-header"><div className="card-title">Quick Actions</div></div>
          <div className="card-body">
            <div className="quick-actions reveal-stagger">
              {quickActions.map(qa => (
                <button
                  key={qa.label}
                  className="quick-action-btn"
                  onClick={() => qa.modal ? setIntakeOpen(true) : qa.to && navigate(qa.to)}
                >
                  <div className="qa-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                      {qa.icon}
                    </svg>
                  </div>
                  <span className="qa-label">{qa.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Activity</div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/audit-log')}>Full log</button>
          </div>
          <div className="card-body" style={{ paddingTop: 0 }}>
            <div className="activity-list">
              {recentActivity.map((a, i) => (
                <div key={i} className="activity-item">
                  <div className="activity-dot" style={{ background: a.c }} />
                  <div>
                    <div className="activity-text">{a.t}</div>
                    <div className="activity-time">{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Attendance Panel */}
        {can('staff') && (
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Today's Attendance</div><div className="card-sub">{attendance.todayRecords.length} records · {attendance.presentToday} present</div></div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/staff')}>Manage →</button>
          </div>
          <div className="card-body" style={{ paddingTop: 0 }}>
            {attendance.todayRecords.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '24px 0', fontSize: 13 }}>
                No clock-ins recorded yet today.<br />Records appear automatically when staff log in.
              </div>
            ) : attendance.todayRecords.slice(0, 8).map(r => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, background: r.status === 'Present' ? 'var(--green)' : r.status === 'Late' ? 'var(--amber)' : r.status === 'Absent' ? 'var(--red)' : 'var(--muted)' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.staff_name}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>{r.department}</div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontFamily: 'monospace', fontSize: 12 }}>
                    {r.clock_in ? new Date(r.clock_in).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }) : '—'}
                    {r.clock_out ? ` → ${new Date(r.clock_out).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}` : r.clock_in ? <span style={{ color: 'var(--accent)', fontSize: 10 }}> ● in</span> : ''}
                  </div>
                  <span className={`badge ${r.status === 'Present' ? 'badge-green' : r.status === 'Late' ? 'badge-amber' : 'badge-red'}`} style={{ fontSize: 10 }}>{r.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        )}
      </div>}

      {/* Today's progress */}
      <div className="card">
        <div className="card-header">
          <div><div className="card-title">Today's Workflow Progress</div><div className="card-sub">{new Date().toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div></div>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 20 }}>
            {([
              can('autopsy') && { label: 'Autopsies', done: 2, total: 3, c: 'var(--purple)' },
              can('release') && { label: 'Releases', done: 2, total: 2, c: 'var(--green)' },
              can('preparation') && { label: 'Preparations', done: 1, total: 3, c: 'var(--amber)' },
              can('transport') && { label: 'Transport Trips', done: 3, total: 5, c: 'var(--blue)' },
            ] as const).filter(Boolean).map((item: any) => (
              <div key={item.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{item.label}</span>
                  <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{item.done}/{item.total}</span>
                </div>
                <ProgressBar value={item.done} max={item.total} color={item.c} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Financial Summary — billing access only */}
      {can('billing') && <div className="card mb-20">
        <div className="card-header">
          <div>
            <div className="card-title">Today's Financial Summary</div>
            <div className="card-sub">{new Date().toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/billing')}>Full Report →</button>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 16 }}>
            {[
              { label: 'Collected Today', value: 'KES 28,500', color: 'var(--green)', bg: 'var(--stat-green-bg)' },
              { label: 'Outstanding', value: `KES ${Math.round(outstandingTotal/1000)}K`, color: 'var(--red)', bg: 'var(--stat-red-bg)' },
              { label: 'Overdue Invoices', value: String(overdueInvoices.length), color: 'var(--amber)', bg: 'var(--stat-amber-bg)' },
              { label: 'Pending Claims', value: 'KES 73,000', color: 'var(--purple)', bg: 'var(--stat-purple-bg)' },
            ].map(s => (
              <div key={s.label} style={{ background: s.bg, borderRadius: 'var(--radius-sm)', padding: '14px 16px', cursor: 'pointer' }} onClick={() => navigate('/billing')}>
                <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>}

      {/* Quick Intake Modal */}
      <Modal isOpen={intakeOpen} onClose={() => setIntakeOpen(false)} title="Quick Intake — New Admission" size="lg">
        <QuickIntakeForm onSuccess={() => setIntakeOpen(false)} />
      </Modal>

      {/* Case Quick-View Drawer */}
      <CaseDrawer case_={selectedCase} onClose={() => setSelectedCase(null)} />
    </>
  )
}
