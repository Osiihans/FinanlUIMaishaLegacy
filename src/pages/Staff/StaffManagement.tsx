import { useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { StaffStatusBadge } from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'
import { FiltersBar, SearchInput } from '../../components/ui/FiltersBar'
import Avatar from '../../components/ui/Avatar'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import StaffProfileModal from '../../components/ui/StaffProfileModal'
import { useAuth } from '../../API/AuthContext'
import { useToast } from '../../hooks/useToast'
import { usePermissions } from '../../hooks/usePermissions'
import { useAttendance } from '../../hooks/useAttendance'
import { sampleStaff } from '../../data/sampleData'
import type { StaffMember, AttendanceStatus } from '../../types'
import type { UserRole } from '../../API/AuthContext'

const ROLES = ['Senior Pathologist','Pathologist','Mortuary Technician','Embalmer','Administrative Officer','Transport Officer','Receptionist','Supervisor','Admin']
const DEPARTMENTS = ['Pathology','Mortuary Tech','Admin','Transport','Management']

function generateTempPassword() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export default function StaffManagement() {
  const { addStaff, removeStaff, staffList } = useAuth()
  const { showToast } = useToast()
  const { isFull } = usePermissions()
  const attendance = useAttendance()
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [addOpen, setAddOpen] = useState(false)
  const [createdStaff, setCreatedStaff] = useState<{ name: string; email: string; tempPassword: string } | null>(null)
  const [profileStaff, setProfileStaff] = useState<StaffMember | null>(null)
  const [assignStaff, setAssignStaff] = useState<StaffMember | null>(null)
  const [removeConfirm, setRemoveConfirm] = useState<string | null>(null)
  const [addForm, setAddForm] = useState({
    first_name: '', last_name: '', email: '', phone: '', role: '', department: '',
    temp_password: generateTempPassword(), hire_date: new Date().toISOString().split('T')[0],
    qualification: '', registration_number: '', shift: 'Day', address: '',
    emergency_contact: '', emergency_phone: '', emergency_relationship: '',
    salary: '', bank_name: '', account_number: '', nhif: '', nssf: '', kra_pin: '',
  })

  const [leaves, setLeaves] = useState([
    { id: 'l1', name: 'Amos Odhiambo', dept: 'Mortuary Tech', type: 'Sick', from: '2026-03-25', to: '2026-03-28', days: 3, status: 'Approved' as 'Approved' | 'Pending' | 'Rejected' },
    { id: 'l2', name: 'Faith Njeri', dept: 'Admin', type: 'Annual', from: '2026-04-01', to: '2026-04-05', days: 5, status: 'Pending' as 'Approved' | 'Pending' | 'Rejected' },
    { id: 'l3', name: 'James Maina', dept: 'Transport', type: 'Emergency', from: '2026-03-27', to: '2026-03-27', days: 1, status: 'Pending' as 'Approved' | 'Pending' | 'Rejected' },
  ])
  const [leaveOpen, setLeaveOpen] = useState(false)

  const updateLeave = (id: string, status: 'Approved' | 'Rejected') => {
    setLeaves(prev => prev.map(l => l.id === id ? { ...l, status } : l))
    showToast(`Leave request ${status.toLowerCase()}`, status === 'Approved' ? 'success' : 'info')
  }

  const setF = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setAddForm(p => ({ ...p, [k]: e.target.value }))

  const handleAddStaff = () => {
    if (!addForm.first_name || !addForm.last_name || !addForm.email || !addForm.role || !addForm.department) {
      showToast('Please fill in all required fields', 'error'); return
    }
    const member = addStaff({ ...addForm, role: addForm.role as UserRole })
    setAddOpen(false)
    setCreatedStaff({ name: member.name, email: member.email, tempPassword: member.tempPassword })
    setAddForm({
      first_name: '', last_name: '', email: '', phone: '', role: '', department: '',
      temp_password: generateTempPassword(), hire_date: new Date().toISOString().split('T')[0],
      qualification: '', registration_number: '', shift: 'Day', address: '',
      emergency_contact: '', emergency_phone: '', emergency_relationship: '',
      salary: '', bank_name: '', account_number: '', nhif: '', nssf: '', kra_pin: '',
    })
    showToast(`${member.name} added successfully`, 'success')
  }

  const filtered = sampleStaff.filter(s => !search || (s.first_name + ' ' + s.last_name).toLowerCase().includes(search.toLowerCase()))

  const StaffTable = ({ staff }: { staff: typeof sampleStaff }) => (
    <>
      <FiltersBar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search staff…" />
        <select className="filter-input"><option>All Departments</option><option>Pathology</option><option>Mortuary Tech</option><option>Admin</option><option>Transport</option></select>
        <select className="filter-input"><option>All Status</option><option>Active</option><option>On Leave</option><option>Inactive</option></select>
      </FiltersBar>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Staff Member</th><th>Role</th><th>Department</th><th>Contact</th><th>Status</th><th>Shift</th><th>Actions</th></tr></thead>
          <tbody>
            {staff.map(s => (
              <tr key={s.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={s.first_name + ' ' + s.last_name} size={36} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{s.first_name} {s.last_name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{s.employee_number}</div>
                    </div>
                  </div>
                </td>
                <td style={{ fontSize: 13 }}>{s.role}</td>
                <td><span className="badge badge-blue">{s.department}</span></td>
                <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{s.phone}</td>
                <td><StaffStatusBadge status={s.status} /></td>
                <td style={{ fontSize: 12.5 }}>{s.shift ?? 'Day'}</td>
                <td>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className="btn btn-sm btn-secondary" onClick={() => setProfileStaff(s)}>Profile</button>
                    {isFull('staff') && <button className="btn btn-sm btn-ghost" onClick={() => setAssignStaff(s)}>Assign</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )

  const weekDays = ['Mon 30', 'Tue 31', 'Wed 1', 'Thu 2', 'Fri 3', 'Sat 4', 'Sun 5']
  const [shiftData, setShiftData] = useState<Record<string, string[]>>({
    'st1': ['Day','Day','Day','Day','Day','Off','Off'],
    'st2': ['Day','Day','Day','Day','Day','Off','Off'],
    'st3': ['Off','Day','Day','Day','Day','Day','Off'],
    'st4': ['Off','Off','Off','Off','Off','Off','Off'],
    'st5': ['Day','Day','Day','Day','Day','Off','Off'],
    'st6': ['Day','Day','Night','Night','Day','Day','Off'],
  })
  const [editShift, setEditShift] = useState<{ staffId: string; staffName: string; dayIndex: number; current: string } | null>(null)
  const shiftColors: Record<string, string> = { Day: 'var(--blue)', Night: 'var(--purple)', Off: 'var(--muted)' }

  const scheduleTab = (
    <div style={{ padding: 20, overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: 12, color: 'var(--muted)', fontWeight: 700, borderBottom: '2px solid var(--border)', minWidth: 160 }}>Staff Member</th>
            {weekDays.map(d => (
              <th key={d} style={{ textAlign: 'center', padding: '8px 8px', fontSize: 12, color: 'var(--muted)', fontWeight: 700, borderBottom: '2px solid var(--border)' }}>{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sampleStaff.map(s => (
            <tr key={s.id} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '10px 12px' }}>
                <div style={{ fontWeight: 500, fontSize: 13 }}>{s.first_name} {s.last_name}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{s.role}</div>
              </td>
              {(shiftData[s.id] ?? Array(7).fill(s.status === 'On Leave' ? 'Off' : 'Day')).map((shift, i) => (
                <td key={i} style={{ textAlign: 'center', padding: '8px 4px' }}>
                  <div style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', background: shift === 'Off' ? 'var(--light)' : 'var(--accent-dim)', fontSize: 11.5, fontWeight: 600, color: shiftColors[shift], cursor: 'pointer', border: '1px solid var(--border)' }}
                    onClick={() => setEditShift({ staffId: s.id, staffName: `${s.first_name} ${s.last_name}`, dayIndex: i, current: shift })}>
                    {shift}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center', marginTop: 12 }}>Week of 30 Mar – 5 Apr 2026 · Click a cell to edit shift</div>
    </div>
  )

  const leavesTab = (
    <div style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <button className="btn btn-primary btn-sm" onClick={() => setLeaveOpen(true)}>Request Leave</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Staff Member</th><th>Department</th><th>Leave Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {leaves.map(l => (
              <tr key={l.id}>
                <td style={{ fontWeight: 500 }}>{l.name}</td>
                <td><span className="badge badge-blue">{l.dept}</span></td>
                <td>{l.type}</td>
                <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{l.from}</td>
                <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{l.to}</td>
                <td style={{ fontWeight: 600 }}>{l.days}</td>
                <td><span className={`badge ${l.status === 'Approved' ? 'badge-green' : l.status === 'Rejected' ? 'badge-red' : 'badge-amber'}`}>{l.status}</span></td>
                <td>
                  {l.status === 'Pending' ? (
                    isFull('staff') ? (
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-sm btn-secondary" onClick={() => updateLeave(l.id, 'Approved')}>Approve</button>
                        <button className="btn btn-sm btn-danger" onClick={() => updateLeave(l.id, 'Rejected')}>Reject</button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>—</span>
                    )
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  const statusColor: Record<AttendanceStatus, string> = {
    Present: 'badge-green', Late: 'badge-amber', Absent: 'badge-red',
    'Half Day': 'badge-purple', 'On Leave': 'badge-gray',
  }

  const [attDateFilter, setAttDateFilter] = useState(new Date().toISOString().split('T')[0])
  const [attClockInStaff, setAttClockInStaff] = useState<typeof sampleStaff[0] | null>(null)

  const attendanceTab = (
    <div style={{ padding: 20 }}>
      {/* Summary stats */}
      <div className="stats-grid mb-20" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', marginBottom: 20 }}>
        <StatCard label="Present Today" value={attendance.presentToday} color="green" />
        <StatCard label="Late" value={attendance.lateToday} color="amber" />
        <StatCard label="Absent" value={attendance.absentToday} color="red" />
        <StatCard label="Clocked Out" value={attendance.clockedOutToday} color="blue" />
        <StatCard label="Total Staff" value={sampleStaff.length} color="teal" />
      </div>

      {/* Date filter + actions */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
        <input
          className="filter-input"
          type="date"
          value={attDateFilter}
          onChange={e => setAttDateFilter(e.target.value)}
          style={{ width: 160 }}
        />
        <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
          {attendance.records.filter(r => r.date === attDateFilter).length} records for this date
        </span>
        {isFull('staff') && (
          <button className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }} onClick={() => {
            // Export attendance CSV
            const rows = [['Date','Staff','Department','Role','Clock In','Clock Out','Duration (min)','Status','Notes'],
              ...attendance.records.filter(r => r.date === attDateFilter).map(r => [
                r.date, r.staff_name, r.department, r.role,
                r.clock_in ? new Date(r.clock_in).toLocaleTimeString() : '—',
                r.clock_out ? new Date(r.clock_out).toLocaleTimeString() : '—',
                String(r.duration_minutes ?? '—'), r.status, r.notes ?? '',
              ])]
            const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n')
            const a = document.createElement('a')
            a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
            a.download = `attendance-${attDateFilter}.csv`
            a.click()
            showToast('Attendance exported', 'success')
          }}>Export CSV</button>
        )}
      </div>

      {/* Attendance table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Staff Member</th>
              <th>Department</th>
              <th>Clock In</th>
              <th>Clock Out</th>
              <th>Duration</th>
              <th>Status</th>
              <th>Notes</th>
              {isFull('staff') && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {/* Show all staff, merging with attendance records */}
            {sampleStaff.map(s => {
              const rec = attendance.records.find(r => r.staff_id === s.id && r.date === attDateFilter)
              const name = `${s.first_name} ${s.last_name}`
              return (
                <tr key={s.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Avatar name={name} size={30} />
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 13 }}>{name}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)' }}>{s.role}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-blue">{s.department}</span></td>
                  <td style={{ fontFamily: 'monospace', fontSize: 12.5 }}>
                    {rec?.clock_in ? new Date(rec.clock_in).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }) : <span style={{ color: 'var(--muted)' }}>—</span>}
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: 12.5 }}>
                    {rec?.clock_out ? new Date(rec.clock_out).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }) : <span style={{ color: 'var(--muted)' }}>—</span>}
                  </td>
                  <td style={{ fontSize: 12.5 }}>
                    {rec?.duration_minutes != null
                      ? `${Math.floor(rec.duration_minutes / 60)}h ${rec.duration_minutes % 60}m`
                      : rec?.clock_in && !rec.clock_out
                        ? <span style={{ color: 'var(--accent)', fontSize: 11.5 }}>● Active</span>
                        : <span style={{ color: 'var(--muted)' }}>—</span>}
                  </td>
                  <td>
                    {rec
                      ? <span className={`badge ${statusColor[rec.status]}`}>{rec.status}</span>
                      : s.status === 'On Leave'
                        ? <span className="badge badge-gray">On Leave</span>
                        : <span className="badge badge-gray">No Record</span>}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--muted)' }}>{rec?.notes ?? '—'}</td>
                  {isFull('staff') && (
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {!rec?.clock_in && (
                          <button className="btn btn-sm btn-secondary" onClick={() => {
                            attendance.clockIn(s.id, name, s.department, s.role, 'Manual entry')
                            showToast(`${name} clocked in`, 'success')
                          }}>Clock In</button>
                        )}
                        {rec?.clock_in && !rec.clock_out && (
                          <button className="btn btn-sm btn-ghost" onClick={() => {
                            attendance.clockOut(s.id)
                            showToast(`${name} clocked out`, 'success')
                          }}>Clock Out</button>
                        )}
                        {!rec && (
                          <button className="btn btn-sm btn-danger" style={{ fontSize: 11 }} onClick={() => {
                            attendance.markAbsent(s.id, name, s.department, s.role)
                            showToast(`${name} marked absent`, 'info')
                          }}>Absent</button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Recent login/logout history */}
      <div style={{ marginTop: 24 }}>
        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>Login / Logout History (Last 30 records)</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Staff</th><th>Department</th><th>Login Time</th><th>Logout Time</th><th>Duration</th><th>Status</th></tr>
            </thead>
            <tbody>
              {attendance.records.slice(0, 30).map(r => (
                <tr key={r.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.date}</td>
                  <td style={{ fontWeight: 500, fontSize: 13 }}>{r.staff_name}</td>
                  <td><span className="badge badge-blue">{r.department}</span></td>
                  <td style={{ fontFamily: 'monospace', fontSize: 12.5 }}>
                    {r.clock_in ? new Date(r.clock_in).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }) : '—'}
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: 12.5 }}>
                    {r.clock_out ? new Date(r.clock_out).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }) : <span style={{ color: 'var(--accent)', fontSize: 11 }}>● Active</span>}
                  </td>
                  <td style={{ fontSize: 12.5 }}>
                    {r.duration_minutes != null ? `${Math.floor(r.duration_minutes / 60)}h ${r.duration_minutes % 60}m` : '—'}
                  </td>
                  <td><span className={`badge ${statusColor[r.status]}`}>{r.status}</span></td>
                </tr>
              ))}
              {attendance.records.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--muted)', padding: 32 }}>No attendance records yet. Records are created automatically on login.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )

  const tabs = [
    { id: 'all', label: 'All Staff', count: sampleStaff.length, content: <StaffTable staff={filtered} /> },
    { id: 'path', label: 'Pathologists', count: sampleStaff.filter(s => s.department === 'Pathology').length, content: <StaffTable staff={filtered.filter(s => s.department === 'Pathology')} /> },
    { id: 'tech', label: 'Technicians', count: sampleStaff.filter(s => s.department === 'Mortuary Tech').length, content: <StaffTable staff={filtered.filter(s => s.department === 'Mortuary Tech')} /> },
    { id: 'admin', label: 'Administrative', count: sampleStaff.filter(s => s.department === 'Admin').length, content: <StaffTable staff={filtered.filter(s => s.department === 'Admin')} /> },
    { id: 'transport', label: 'Drivers', count: sampleStaff.filter(s => s.department === 'Transport').length, content: <StaffTable staff={filtered.filter(s => s.department === 'Transport')} /> },
    { id: 'attendance', label: 'Attendance', count: attendance.todayRecords.length, content: attendanceTab },
    { id: 'leaves', label: 'Leave Requests', count: 3, content: leavesTab },
    { id: 'schedule', label: 'Schedule', content: scheduleTab },
  ]

  return (
    <>
      <PageHeader
        title="Staff Management"
        subtitle="Personnel management, schedules and performance"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Staff' }]}
        actions={
          isFull('staff') && (
            <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
              Add Staff Member
            </button>
          )
        }
      />
      <div className="stats-grid mb-24" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        <StatCard label="Total Staff" value={sampleStaff.length} color="blue" onClick={() => { setActiveTab('all'); setSearch('') }} />
        <StatCard label="Active" value={sampleStaff.filter(s => s.status === 'Active').length} color="green" onClick={() => { setActiveTab('all'); setSearch('') }} />
        <StatCard label="Pending Leaves" value={leaves.filter(l => l.status === 'Pending').length} color="amber" onClick={() => setActiveTab('leaves')} />
        <StatCard label="On Leave" value={sampleStaff.filter(s => s.status === 'On Leave').length} color="purple" onClick={() => setActiveTab('leaves')} />
      </div>
      <div className="card"><Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} /></div>

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add Staff Member" size="lg">
        <div className="form-grid">
          <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Personal Information</div>
          <div className="form-group"><label className="form-label">First Name *</label><input className="form-input" value={addForm.first_name} onChange={setF('first_name')} /></div>
          <div className="form-group"><label className="form-label">Last Name *</label><input className="form-input" value={addForm.last_name} onChange={setF('last_name')} /></div>
          <div className="form-group"><label className="form-label">Phone *</label><input className="form-input" type="tel" placeholder="+254 700 000 000" value={addForm.phone} onChange={setF('phone')} /></div>
          <div className="form-group"><label className="form-label">Email Address *</label><input className="form-input" type="email" placeholder="staff@facility.com" value={addForm.email} onChange={setF('email')} /></div>
          <div className="form-group form-full"><label className="form-label">Physical Address</label><input className="form-input" placeholder="e.g. Nairobi, Westlands" value={addForm.address} onChange={setF('address')} /></div>

          <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 8 }}>Employment Details</div>
          <div className="form-group"><label className="form-label">Role *</label>
            <select className="form-select" value={addForm.role} onChange={setF('role')}>
              <option value="">Select role</option>
              {ROLES.map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">Department *</label>
            <select className="form-select" value={addForm.department} onChange={setF('department')}>
              <option value="">Select department</option>
              {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">Shift</label>
            <select className="form-select" value={addForm.shift} onChange={setF('shift')}>
              <option>Day</option><option>Night</option><option>Rotating</option>
            </select>
          </div>
          <div className="form-group"><label className="form-label">Hire Date</label><input className="form-input" type="date" value={addForm.hire_date} onChange={setF('hire_date')} /></div>
          <div className="form-group"><label className="form-label">Qualification</label><input className="form-input" placeholder="e.g. BSc Pathology" value={addForm.qualification} onChange={setF('qualification')} /></div>
          <div className="form-group"><label className="form-label">Professional Reg. No.</label><input className="form-input" placeholder="e.g. KMPDC/2020/001" value={addForm.registration_number} onChange={setF('registration_number')} /></div>

          <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 8 }}>Financial Information</div>
          <div className="form-group"><label className="form-label">Monthly Salary (KES)</label><input className="form-input" type="number" placeholder="e.g. 80000" value={addForm.salary} onChange={setF('salary')} /></div>
          <div className="form-group"><label className="form-label">Bank Name</label><input className="form-input" placeholder="e.g. Equity Bank" value={addForm.bank_name} onChange={setF('bank_name')} /></div>
          <div className="form-group"><label className="form-label">Account Number</label><input className="form-input" placeholder="e.g. 0123456789" value={addForm.account_number} onChange={setF('account_number')} /></div>
          <div className="form-group"><label className="form-label">NHIF Number</label><input className="form-input" placeholder="e.g. 12345678" value={addForm.nhif} onChange={setF('nhif')} /></div>
          <div className="form-group"><label className="form-label">NSSF Number</label><input className="form-input" placeholder="e.g. 12345678" value={addForm.nssf} onChange={setF('nssf')} /></div>
          <div className="form-group"><label className="form-label">KRA PIN</label><input className="form-input" placeholder="e.g. A012345678B" value={addForm.kra_pin} onChange={setF('kra_pin')} /></div>

          <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 8 }}>Emergency Contact</div>
          <div className="form-group"><label className="form-label">Contact Name</label><input className="form-input" placeholder="Full name" value={addForm.emergency_contact} onChange={setF('emergency_contact')} /></div>
          <div className="form-group"><label className="form-label">Relationship</label><input className="form-input" placeholder="e.g. Spouse" value={addForm.emergency_relationship} onChange={setF('emergency_relationship')} /></div>
          <div className="form-group form-full"><label className="form-label">Emergency Phone</label><input className="form-input" type="tel" placeholder="+254 700 000 000" value={addForm.emergency_phone} onChange={setF('emergency_phone')} /></div>

          <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 8 }}>System Access</div>
          <div className="form-group form-full">
            <label className="form-label">Temporary Password</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="form-input" value={addForm.temp_password} onChange={setF('temp_password')} style={{ flex: 1, fontFamily: 'monospace' }} />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAddForm(p => ({ ...p, temp_password: generateTempPassword() }))}>Regenerate</button>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>Staff must change this on first login.</div>
          </div>

          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleAddStaff}>Add Staff Member</button>
          </div>
        </div>
      </Modal>

      {/* Credential reveal modal — shown after staff is created */}
      <Modal isOpen={!!createdStaff} onClose={() => setCreatedStaff(null)} title="Staff Member Added" size="sm">
        {createdStaff && (
          <div>
            <div style={{ background: 'var(--stat-green-bg)', border: '1px solid var(--badge-green-bg)', borderRadius: 'var(--radius)', padding: 16, marginBottom: 20, textAlign: 'center' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth={2} style={{ width: 32, height: 32, margin: '0 auto 8px', display: 'block' }}><polyline points="20 6 9 17 4 12"/></svg>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{createdStaff.name} has been added</div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Login Credentials</div>
              {[['Email', createdStaff.email], ['Temporary Password', createdStaff.tempPassword]].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--light)', borderRadius: 'var(--radius-sm)', marginBottom: 8 }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{l}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <code style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: 13 }}>{v}</code>
                    <button className="btn btn-ghost btn-sm" style={{ padding: '2px 8px', height: 'auto' }}
                      onClick={() => { navigator.clipboard.writeText(v); showToast(`${l} copied`, 'success') }}>
                      Copy
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="alert-row alert-warn" style={{ marginBottom: 16, fontSize: '0.8rem' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1={12} y1={9} x2={12} y2={13}/><line x1={12} y1={17} x2={12.01} y2={17}/></svg>
              Share these credentials securely. The staff member must change their password on first login.
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setCreatedStaff(null)}>Done</button>
          </div>
        )}
      </Modal>

      {/* Auth-registered staff list */}
      {isFull('staff') && staffList.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-header"><div className="card-title">Registered Staff Accounts</div><div className="card-sub">Staff added through this system</div></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Department</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {staffList.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{s.email}</td>
                    <td><span className="badge badge-blue">{s.role}</span></td>
                    <td style={{ fontSize: '0.8rem' }}>{s.department}</td>
                    <td><span className={`badge ${s.mustChangePassword ? 'badge-amber' : 'badge-green'}`}>{s.mustChangePassword ? 'Temp Password' : 'Active'}</span></td>
                    <td>
                      <button className="btn btn-sm btn-danger" onClick={() => setRemoveConfirm(s.id)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!removeConfirm}
        onClose={() => setRemoveConfirm(null)}
        onConfirm={() => { if (removeConfirm) { removeStaff(removeConfirm); showToast('Staff member removed', 'info') } }}
        title="Remove Staff Member"
        message="This will remove their login access. This action cannot be undone."
        confirmLabel="Remove"
        danger
      />

      <Modal isOpen={!!profileStaff} onClose={() => setProfileStaff(null)} title={profileStaff ? `${profileStaff.first_name} ${profileStaff.last_name}` : ''} size="lg">
        {profileStaff && <StaffProfileModal staff={profileStaff} onClose={() => setProfileStaff(null)} />}
      </Modal>

      <Modal isOpen={!!assignStaff} onClose={() => setAssignStaff(null)} title={`Assign — ${assignStaff ? `${assignStaff.first_name} ${assignStaff.last_name}` : ''}`} size="sm">        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Assign to Case</label>
            <select className="form-select"><option>ML2026/041 — James Kariuki</option><option>ML2026/042 — Mary Mwangi</option><option>ML2026/046 — Fatuma Omar</option></select>
          </div>
          <div className="form-group form-full"><label className="form-label">Task</label>
            <select className="form-select"><option>Preparation / Embalming</option><option>Autopsy Assistance</option><option>Transport</option><option>Documentation</option></select>
          </div>
          <div className="form-group form-full"><label className="form-label">Notes</label><textarea className="form-textarea" placeholder="Assignment notes…" /></div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setAssignStaff(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setAssignStaff(null); showToast('Staff assigned successfully', 'success') }}>Confirm Assignment</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={leaveOpen} onClose={() => setLeaveOpen(false)} title="Request Leave" size="sm">
        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Staff Member *</label>
            <select className="form-select">{sampleStaff.map(s => <option key={s.id}>{s.first_name} {s.last_name}</option>)}</select>
          </div>
          <div className="form-group"><label className="form-label">Leave Type *</label>
            <select className="form-select"><option>Annual</option><option>Sick</option><option>Emergency</option><option>Compassionate</option><option>Maternity</option><option>Paternity</option></select>
          </div>
          <div className="form-group"><label className="form-label">Department</label>
            <select className="form-select"><option>Pathology</option><option>Mortuary Tech</option><option>Admin</option><option>Transport</option></select>
          </div>
          <div className="form-group"><label className="form-label">From *</label><input className="form-input" type="date" /></div>
          <div className="form-group"><label className="form-label">To *</label><input className="form-input" type="date" /></div>
          <div className="form-group form-full"><label className="form-label">Reason</label><textarea className="form-textarea" placeholder="Brief reason for leave…" /></div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setLeaveOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setLeaveOpen(false); showToast('Leave request submitted', 'success') }}>Submit Request</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!editShift} onClose={() => setEditShift(null)} title={editShift ? `Edit Shift — ${editShift.staffName}` : ''} size="sm">
        {editShift && (
          <div className="form-grid">
            <div className="form-group form-full">
              <label className="form-label">{weekDays[editShift.dayIndex]}</label>
              <select className="form-select" value={editShift.current} onChange={e => setEditShift(p => p && { ...p, current: e.target.value })}>
                <option>Day</option><option>Night</option><option>Off</option>
              </select>
            </div>
            <div className="form-footer form-full">
              <button className="btn btn-ghost" onClick={() => setEditShift(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => {
                setShiftData(prev => {
                  const row = [...(prev[editShift.staffId] ?? Array(7).fill('Day'))]
                  row[editShift.dayIndex] = editShift.current
                  return { ...prev, [editShift.staffId]: row }
                })
                showToast('Shift updated', 'success')
                setEditShift(null)
              }}>Save</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
