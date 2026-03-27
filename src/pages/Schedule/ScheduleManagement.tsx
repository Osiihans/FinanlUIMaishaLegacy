import { usePermissions } from '../../hooks/usePermissions'
import { useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../hooks/useToast'
import { sampleScheduleEvents } from '../../data/sampleData'

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const eventColors: Record<string, string> = { Autopsy: '', Transport: 'amber', Release: 'green', Admin: 'purple', Maintenance: 'amber', Finance: 'red', Meeting: 'red' }

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

export default function ScheduleManagement() {
  const { showToast } = useToast()
  const { isFull } = usePermissions()
  const [monthOffset, setMonthOffset] = useState(0) // 0 = March 2026
  const [view, setView] = useState<'month' | 'week' | 'day'>('month')
  const [newEventOpen, setNewEventOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<typeof sampleScheduleEvents[0] | null>(null)
  const [dayEventDetail, setDayEventDetail] = useState<{ time: string; label: string; type: string; c: string } | null>(null)

  const now = new Date()
  const baseYear = now.getFullYear()
  const baseMonth = now.getMonth()
  const todayDate = now.getDate()
  const todayLabel = now.toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const displayMonth = (baseMonth + monthOffset + 12) % 12
  const displayYear = baseYear + Math.floor((baseMonth + monthOffset) / 12)

  const firstDay = new Date(displayYear, displayMonth, 1).getDay()
  const daysInMonth = new Date(displayYear, displayMonth + 1, 0).getDate()
  const calendarDays = Array.from({ length: 35 }, (_, i) => i - firstDay + 1)

  const eventMap: Record<number, typeof sampleScheduleEvents[0][]> = {}
  sampleScheduleEvents.forEach(e => {
    const d = parseInt(e.date.split('-')[2])
    if (!eventMap[d]) eventMap[d] = []
    eventMap[d].push(e)
  })

  const todaySchedule = [
    { time: '08:00', label: 'Morning Handover Briefing', type: 'Admin', c: 'var(--blue)' },
    { time: '09:00', label: 'Autopsy A-2026-089 — Fatuma Hassan Omar', type: 'Autopsy', c: 'var(--purple)' },
    { time: '11:30', label: 'Transport: ML2026/044 — Nairobi Hospital → Mortuary', type: 'Transport', c: 'var(--amber)' },
    { time: '14:00', label: 'Body Release: ML2026/043 — Kamau Family', type: 'Release', c: 'var(--green)' },
    { time: '15:30', label: 'Cold Room maintenance check', type: 'Maintenance', c: 'var(--accent)' },
  ]

  return (
    <>
      <PageHeader
        title="Schedule & Calendar"
        subtitle="Autopsy schedules, transport, releases and staff shifts"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Schedule' }]}
        actions={
          <>
            {(['month','week','day'] as const).map(v => (
              <button key={v} className={`btn btn-sm ${view === v ? 'btn-secondary' : 'btn-ghost'}`} onClick={() => setView(v)}>
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
            {isFull('schedule') && <button className="btn btn-primary" onClick={() => setNewEventOpen(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
              New Event
            </button>}
          </>
        }
      />

      <div className="stats-grid mb-24" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
        <StatCard label="Today's Events" value={todaySchedule.length} color="blue" onClick={() => setView('day')} />
        <StatCard label="Scheduled" value={sampleScheduleEvents.filter(e => e.status === 'Scheduled').length} color="amber" onClick={() => setView('month')} />
        <StatCard label="Completed" value={sampleScheduleEvents.filter(e => e.status === 'Completed').length} color="green" onClick={() => setView('month')} />
        <StatCard label="Autopsies" value={sampleScheduleEvents.filter(e => e.event_type === 'Autopsy').length} color="purple" onClick={() => setView('week')} />
        <StatCard label="Transports" value={sampleScheduleEvents.filter(e => e.event_type === 'Transport').length} color="teal" onClick={() => setView('week')} />
      </div>

      <div className="card mb-20">
        <div className="card-header">
          <div className="card-title">{MONTHS[displayMonth]} {displayYear}</div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setMonthOffset(o => o - 1)}>← Prev</button>
            <button className="btn btn-secondary btn-sm" onClick={() => setMonthOffset(0)}>Today</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setMonthOffset(o => o + 1)}>Next →</button>
          </div>
        </div>
        <div className="card-body">
          {view === 'month' && (
            <div style={{ overflowX: 'auto' }}>
              <div className="calendar-grid" style={{ minWidth: 560 }}>
                {days.map(d => <div key={d} className="cal-day-header">{d}</div>)}
                {calendarDays.map((date, i) => {
                  const isOther = date < 1 || date > daysInMonth
                  const isToday = date === todayDate && monthOffset === 0
                  const evs = eventMap[date] ?? []
                  return (
                    <div key={i} className={`cal-day ${isToday ? 'today' : ''} ${isOther ? 'other-month' : ''}`}>
                      <div className="cal-day-num">{isOther ? '' : date}</div>
                      {evs.slice(0, 2).map(e => (
                        <div key={e.id} className={`cal-event ${eventColors[e.event_type] ?? ''}`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => setSelectedEvent(e)}
                          title={e.title}>
                          {e.title.length > 16 ? e.title.slice(0, 16) + '…' : e.title}
                        </div>
                      ))}
                      {evs.length > 2 && (
                        <div style={{ fontSize: 10, color: 'var(--muted)', paddingLeft: 2 }}>+{evs.length - 2} more</div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
          {view === 'week' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {todaySchedule.map((e, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, padding: '12px 16px', background: 'var(--light)', borderRadius: 'var(--radius-sm)', borderLeft: `3px solid ${e.c}`, cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={el => (el.currentTarget.style.background = 'var(--accent-dim)')}
                  onMouseLeave={el => (el.currentTarget.style.background = 'var(--light)')}>
                  <div style={{ minWidth: 48, fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>{e.time}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 500 }}>{e.label}</div>
                    <span className="badge badge-gray" style={{ fontSize: 10.5, marginTop: 3 }}>{e.type}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          {view === 'day' && (
            <div>
              <div style={{ fontWeight: 600, marginBottom: 16, color: 'var(--accent)' }}>{todayLabel}</div>
              {todaySchedule.map((e, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ minWidth: 52, fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>{e.time}</div>
                  <div style={{ width: 4, background: e.c, borderRadius: 2, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{e.label}</div>
                    <span className="badge badge-gray" style={{ fontSize: 10.5, marginTop: 4 }}>{e.type}</span>
                  </div>
                  <button className="btn btn-sm btn-ghost" onClick={() => setDayEventDetail(e)}>Details</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><div className="card-title">Today's Schedule</div><div className="card-sub">{todayLabel}</div></div>
          <div className="card-body" style={{ paddingTop: 0 }}>
            {todaySchedule.map((e, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                onClick={() => setDayEventDetail(e)}>
                <div style={{ minWidth: 48, fontSize: 12, fontWeight: 600, color: 'var(--muted)', paddingTop: 2 }}>{e.time}</div>
                <div style={{ width: 3, background: e.c, borderRadius: 2, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 500 }}>{e.label}</div>
                  <span className="badge badge-gray" style={{ fontSize: 10.5, marginTop: 3 }}>{e.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">Upcoming (Next 7 Days)</div></div>
          <div className="card-body" style={{ paddingTop: 0 }}>
            {[
              { date: 'Sat 28 Mar', label: 'Transport request: KCB → Westlands', type: 'Transport' },
              { date: 'Sun 29 Mar', label: 'Autopsy A-2026-090 (Pending assignment)', type: 'Autopsy' },
              { date: 'Mon 30 Mar', label: 'Release: ML2026/045 — Bett Family', type: 'Release' },
              { date: 'Tue 31 Mar', label: 'Inventory audit — Chemical stores', type: 'Admin' },
              { date: 'Wed 1 Apr', label: 'Monthly staff payroll processing', type: 'Finance' },
            ].map((e, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '11px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                onClick={() => setDayEventDetail({ time: e.date, label: e.label, type: e.type, c: 'var(--accent)' })}>
                <div style={{ fontSize: 11.5, color: 'var(--muted)', minWidth: 76 }}>{e.date}</div>
                <div style={{ flex: 1, fontSize: 13 }}>{e.label}</div>
                <span className="badge badge-gray" style={{ fontSize: 10.5 }}>{e.type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* New Event Modal */}
      <Modal isOpen={newEventOpen} onClose={() => setNewEventOpen(false)} title="New Event" size="md">
        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Title *</label><input className="form-input" placeholder="Event title" /></div>
          <div className="form-group"><label className="form-label">Type</label>
            <select className="form-select"><option>Autopsy</option><option>Transport</option><option>Release</option><option>Admin</option><option>Maintenance</option><option>Meeting</option></select>
          </div>
          <div className="form-group"><label className="form-label">Date *</label><input className="form-input" type="date" /></div>
          <div className="form-group"><label className="form-label">Start Time</label><input className="form-input" type="time" /></div>
          <div className="form-group"><label className="form-label">End Time</label><input className="form-input" type="time" /></div>
          <div className="form-group"><label className="form-label">Assigned To</label>
            <select className="form-select"><option>Dr. M. Kariuki</option><option>Dr. S. Wanjiku</option><option>Faith Njeri</option></select>
          </div>
          <div className="form-group form-full"><label className="form-label">Notes</label><textarea className="form-textarea" placeholder="Additional details…" /></div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setNewEventOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setNewEventOpen(false); showToast('Event created successfully', 'success') }}>Create Event</button>
          </div>
        </div>
      </Modal>

      {/* Event Detail Modal */}
      <Modal isOpen={!!selectedEvent} onClose={() => setSelectedEvent(null)} title={selectedEvent?.title ?? ''} size="sm">
        {selectedEvent && (
          <div>
            {[
              ['Type', selectedEvent.event_type],
              ['Date', selectedEvent.date],
              ['Time', selectedEvent.start_time ?? '—'],
              ['Assigned To', selectedEvent.assigned_to ?? '—'],
              ['Status', selectedEvent.status ?? 'Scheduled'],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--muted)', fontSize: 12.5 }}>{l}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-ghost" onClick={() => setSelectedEvent(null)}>Close</button>
              <button className="btn btn-secondary" onClick={() => { setSelectedEvent(null); showToast('Event updated', 'success') }}>Edit</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Day event detail modal */}
      <Modal isOpen={!!dayEventDetail} onClose={() => setDayEventDetail(null)} title={dayEventDetail?.label ?? ''} size="sm">
        {dayEventDetail && (
          <div>
            {[['Time', dayEventDetail.time], ['Type', dayEventDetail.type]].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--muted)', fontSize: 12.5 }}>{l}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-ghost" onClick={() => setDayEventDetail(null)}>Close</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
