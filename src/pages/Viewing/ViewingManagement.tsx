import { usePermissions } from '../../hooks/usePermissions'
import { useState, useMemo } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import Modal from '../../components/ui/Modal'
import { FiltersBar, SearchInput, SelectFilter } from '../../components/ui/FiltersBar'
import { useToast } from '../../hooks/useToast'
import { sampleCases } from '../../data/sampleData'

// ─── Types ────────────────────────────────────────
type ViewingStatus = 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled'

interface ViewingAppointment {
  id: string
  caseId: string
  caseNumber: string
  deceasedName: string
  familyContact: string
  familyPhone: string
  scheduledDate: string
  scheduledTime: string
  duration: string
  room: string
  status: ViewingStatus
  casketType: string
  specialRequirements: string
  notes: string
}

// ─── Seed Data ────────────────────────────────────
const seedViewings: ViewingAppointment[] = [
  {
    id: 'v1', caseId: '1', caseNumber: 'ML2026/041', deceasedName: 'James Ngugi Kariuki',
    familyContact: 'Grace Wanjiku Kariuki', familyPhone: '+254 712 345 678',
    scheduledDate: '2026-03-27', scheduledTime: '09:00', duration: '1hr',
    room: 'Room 1', status: 'Completed', casketType: 'Open Casket',
    specialRequirements: 'Religious preparation', notes: 'Family requested hymns'
  },
  {
    id: 'v2', caseId: '2', caseNumber: 'ML2026/042', deceasedName: 'Mary Wanjiku Mwangi',
    familyContact: 'Peter Kiprotich Mwangi', familyPhone: '+254 733 456 789',
    scheduledDate: '2026-03-27', scheduledTime: '11:00', duration: '30min',
    room: 'Room 2', status: 'In Progress', casketType: 'Closed Casket',
    specialRequirements: '', notes: ''
  },
  {
    id: 'v3', caseId: '4', caseNumber: 'ML2026/044', deceasedName: 'Agnes Auma Ochieng',
    familyContact: 'Victor Aluoch Ochieng', familyPhone: '+254 722 567 890',
    scheduledDate: '2026-03-27', scheduledTime: '14:00', duration: '1hr',
    room: 'Room 1', status: 'Scheduled', casketType: 'Open Casket',
    specialRequirements: 'Religious preparation', notes: 'Islamic rites required'
  },
  {
    id: 'v4', caseId: '5', caseNumber: 'ML2026/045', deceasedName: 'Samuel Kipchoge Bett',
    familyContact: 'Lilian Chebet Bett', familyPhone: '+254 700 123 456',
    scheduledDate: '2026-03-28', scheduledTime: '10:00', duration: '2hr',
    room: 'Room 3', status: 'Scheduled', casketType: 'Open Casket',
    specialRequirements: '', notes: 'Large family expected'
  },
  {
    id: 'v5', caseId: '6', caseNumber: 'ML2026/046', deceasedName: 'Fatuma Hassan Omar',
    familyContact: 'Hassan Omar Abdi', familyPhone: '+254 711 987 654',
    scheduledDate: '2026-03-26', scheduledTime: '15:00', duration: '1hr',
    room: 'Room 2', status: 'Cancelled', casketType: 'Closed Casket',
    specialRequirements: '', notes: 'Family rescheduling'
  },
]

const TODAY = new Date().toISOString().split('T')[0]
const todayLabel = new Date().toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

const statusBadge: Record<ViewingStatus, string> = {
  'Scheduled': 'badge-blue',
  'In Progress': 'badge-amber',
  'Completed': 'badge-green',
  'Cancelled': 'badge-red',
}

const rooms = ['Room 1', 'Room 2', 'Room 3']

const roomColor: Record<string, string> = {
  'Room 1': 'var(--blue)',
  'Room 2': 'var(--purple)',
  'Room 3': 'var(--green)',
}

// ─── Room Grid ────────────────────────────────────
function RoomGrid({ viewings }: { viewings: ViewingAppointment[] }) {
  const todayViewings = viewings.filter(v => v.scheduledDate === TODAY && v.status !== 'Cancelled')
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">Viewing Room Availability — Today</div>
        <div className="card-sub">{todayLabel}</div>
      </div>
      <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {rooms.map(room => {
          const bookings = todayViewings.filter(v => v.room === room)
          return (
            <div key={room} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
              <div style={{ padding: '10px 14px', background: roomColor[room], color: '#fff', fontWeight: 600, fontSize: 13 }}>
                {room}
              </div>
              <div style={{ padding: 12, minHeight: 80 }}>
                {bookings.length === 0 ? (
                  <div style={{ color: 'var(--muted)', fontSize: 12.5, textAlign: 'center', paddingTop: 16 }}>Available</div>
                ) : (
                  bookings.map(b => (
                    <div key={b.id} style={{ marginBottom: 8, padding: '6px 10px', background: 'var(--light)', borderRadius: 'var(--radius-sm)', borderLeft: `3px solid ${roomColor[room]}` }}>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{b.scheduledTime} · {b.duration}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>{b.deceasedName}</div>
                      <span className={`badge ${statusBadge[b.status]}`} style={{ fontSize: 10, marginTop: 3 }}>{b.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────
export default function ViewingManagement() {
  const { showToast } = useToast()
  const { isFull } = usePermissions()
  const [viewings, setViewings] = useState<ViewingAppointment[]>(seedViewings)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [roomFilter, setRoomFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [detailViewing, setDetailViewing] = useState<ViewingAppointment | null>(null)

  // Form state
  const [form, setForm] = useState({
    caseId: '', familyContactId: '', date: '', time: '',
    duration: '1hr', room: 'Room 1', casketType: 'Open Casket',
    specialRequirements: '', notes: ''
  })

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  // Derived NOK options from selected case
  const selectedCase = sampleCases.find(c => c.id === form.caseId)
  const nokOptions = selectedCase?.next_of_keen_info ?? []

  // Stats
  const todayCount = viewings.filter(v => v.scheduledDate === TODAY && v.status !== 'Cancelled').length
  const upcomingCount = viewings.filter(v => v.scheduledDate > TODAY && v.status === 'Scheduled').length
  const completedCount = viewings.filter(v => v.status === 'Completed').length
  const cancelledCount = viewings.filter(v => v.status === 'Cancelled').length

  // Filtered list
  const filtered = useMemo(() => viewings.filter(v => {
    const q = search.toLowerCase()
    const matchSearch = !q || v.deceasedName.toLowerCase().includes(q) || v.caseNumber.toLowerCase().includes(q) || v.familyContact.toLowerCase().includes(q)
    const matchStatus = !statusFilter || v.status === statusFilter
    const matchRoom = !roomFilter || v.room === roomFilter
    return matchSearch && matchStatus && matchRoom
  }), [viewings, search, statusFilter, roomFilter])

  function handleSchedule() {
    if (!form.caseId || !form.date || !form.time) {
      showToast('Please fill in required fields', 'error'); return
    }
    const c = sampleCases.find(x => x.id === form.caseId)!
    const nok = nokOptions.find(n => n.id === form.familyContactId) ?? nokOptions[0]
    const newV: ViewingAppointment = {
      id: `v${Date.now()}`,
      caseId: c.id,
      caseNumber: c.case_number,
      deceasedName: `${c.first_name} ${c.middle_name ?? ''} ${c.last_name}`.trim(),
      familyContact: nok?.full_name ?? '—',
      familyPhone: nok?.phone_number ?? '—',
      scheduledDate: form.date,
      scheduledTime: form.time,
      duration: form.duration,
      room: form.room,
      status: 'Scheduled',
      casketType: form.casketType,
      specialRequirements: form.specialRequirements,
      notes: form.notes,
    }
    setViewings(prev => [newV, ...prev])
    setModalOpen(false)
    setForm({ caseId: '', familyContactId: '', date: '', time: '', duration: '1hr', room: 'Room 1', casketType: 'Open Casket', specialRequirements: '', notes: '' })
    showToast('Viewing appointment scheduled', 'success')
  }

  function updateStatus(id: string, status: ViewingStatus) {
    setViewings(prev => prev.map(v => v.id === id ? { ...v, status } : v))
    setDetailViewing(null)
    showToast(`Status updated to ${status}`, 'success')
  }

  return (
    <>
      <PageHeader
        title="Body Viewing Appointments"
        subtitle="Schedule and manage family viewings of the deceased"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Viewings' }]}
        actions={
          isFull('viewing') ? (
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
            Schedule Viewing
          </button>
          ) : undefined
        }
      />

      {/* Stats */}
      <div className="stats-grid mb-24">
        <StatCard label="Today's Viewings" value={todayCount} color="blue"
          onClick={() => { setStatusFilter(''); setSearch(''); }} />
        <StatCard label="Upcoming" value={upcomingCount} color="amber"
          onClick={() => setStatusFilter('Scheduled')} />
        <StatCard label="Completed" value={completedCount} color="green"
          onClick={() => setStatusFilter('Completed')} />
        <StatCard label="Cancelled" value={cancelledCount} color="red"
          onClick={() => setStatusFilter('Cancelled')} />
      </div>

      {/* Room Grid */}
      <div className="mb-20">
        <RoomGrid viewings={viewings} />
      </div>

      {/* Appointments Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Viewing Appointments</div>
          <div className="card-sub">{filtered.length} record{filtered.length !== 1 ? 's' : ''}</div>
        </div>
        <div className="card-body" style={{ paddingTop: 0 }}>
          <FiltersBar>
            <SearchInput value={search} onChange={setSearch} placeholder="Search case, name, contact…" />
            <SelectFilter value={statusFilter} onChange={setStatusFilter} placeholder="All Statuses"
              options={['Scheduled','In Progress','Completed','Cancelled'].map(s => ({ value: s, label: s }))} />
            <SelectFilter value={roomFilter} onChange={setRoomFilter} placeholder="All Rooms"
              options={rooms.map(r => ({ value: r, label: r }))} />
            {(statusFilter || roomFilter || search) && (
              <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setStatusFilter(''); setRoomFilter('') }}>Clear</button>
            )}
          </FiltersBar>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Deceased</th>
                  <th>Family Contact</th>
                  <th>Date & Time</th>
                  <th>Room</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--muted)', padding: '32px 0' }}>No appointments found</td></tr>
                ) : filtered.map(v => (
                  <tr key={v.id}>
                    <td><span style={{ fontWeight: 600, color: 'var(--accent)', fontSize: 12.5 }}>{v.caseNumber}</span></td>
                    <td style={{ fontWeight: 500 }}>{v.deceasedName}</td>
                    <td>
                      <div style={{ fontSize: 13 }}>{v.familyContact}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{v.familyPhone}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{v.scheduledDate}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{v.scheduledTime}</div>
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5 }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: roomColor[v.room], flexShrink: 0 }} />
                        {v.room}
                      </span>
                    </td>
                    <td style={{ fontSize: 12.5 }}>{v.duration}</td>
                    <td><span className={`badge ${statusBadge[v.status]}`}>{v.status}</span></td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => setDetailViewing(v)}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Schedule Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Schedule Viewing Appointment" size="lg">
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Case *</label>
            <select className="form-select" value={form.caseId} onChange={e => set('caseId', e.target.value)}>
              <option value="">Select case…</option>
              {sampleCases.map(c => (
                <option key={c.id} value={c.id}>{c.case_number} — {c.first_name} {c.last_name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Family Contact *</label>
            <select className="form-select" value={form.familyContactId} onChange={e => set('familyContactId', e.target.value)} disabled={!form.caseId}>
              <option value="">Select next of kin…</option>
              {nokOptions.map(n => (
                <option key={n.id} value={n.id}>{n.full_name} ({n.relationship})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date *</label>
            <input className="form-input" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Time *</label>
            <input className="form-input" type="time" value={form.time} onChange={e => set('time', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Duration</label>
            <select className="form-select" value={form.duration} onChange={e => set('duration', e.target.value)}>
              <option value="30min">30 Minutes</option>
              <option value="1hr">1 Hour</option>
              <option value="2hr">2 Hours</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Viewing Room</label>
            <select className="form-select" value={form.room} onChange={e => set('room', e.target.value)}>
              {rooms.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Casket Type</label>
            <select className="form-select" value={form.casketType} onChange={e => set('casketType', e.target.value)}>
              <option value="Open Casket">Open Casket</option>
              <option value="Closed Casket">Closed Casket</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Special Requirements</label>
            <select className="form-select" value={form.specialRequirements} onChange={e => set('specialRequirements', e.target.value)}>
              <option value="">None</option>
              <option value="Religious preparation">Religious Preparation</option>
              <option value="Islamic rites">Islamic Rites</option>
              <option value="Christian rites">Christian Rites</option>
              <option value="Cultural preparation">Cultural Preparation</option>
            </select>
          </div>
          <div className="form-group form-full">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" placeholder="Additional notes or family requests…" value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSchedule}>Schedule Viewing</button>
          </div>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!detailViewing} onClose={() => setDetailViewing(null)} title="Viewing Appointment Details" size="sm">
        {detailViewing && (
          <div>
            {[
              ['Case', detailViewing.caseNumber],
              ['Deceased', detailViewing.deceasedName],
              ['Family Contact', detailViewing.familyContact],
              ['Phone', detailViewing.familyPhone],
              ['Date', detailViewing.scheduledDate],
              ['Time', detailViewing.scheduledTime],
              ['Duration', detailViewing.duration],
              ['Room', detailViewing.room],
              ['Casket', detailViewing.casketType],
              ['Special Requirements', detailViewing.specialRequirements || '—'],
              ['Notes', detailViewing.notes || '—'],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', gap: 12 }}>
                <span style={{ color: 'var(--muted)', fontSize: 12.5, flexShrink: 0 }}>{l}</span>
                <span style={{ fontWeight: 500, fontSize: 13, textAlign: 'right' }}>{v}</span>
              </div>
            ))}
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>Update Status</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(['Scheduled','In Progress','Completed','Cancelled'] as ViewingStatus[]).map(s => (
                  <button key={s}
                    className={`btn btn-sm ${detailViewing.status === s ? 'btn-secondary' : 'btn-ghost'}`}
                    onClick={() => updateStatus(detailViewing.id, s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-ghost" onClick={() => setDetailViewing(null)}>Close</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
