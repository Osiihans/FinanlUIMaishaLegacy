import { useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import AlertRow from '../../components/ui/AlertRow'
import ProgressBar from '../../components/ui/ProgressBar'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../hooks/useToast'
import { usePermissions } from '../../hooks/usePermissions'
import { sampleColdRooms } from '../../data/sampleData'
import type { ColdRoom } from '../../types'

function TempIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{width:16,height:16}}><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>
}

const tempHistory = [
  { t: '00:00', v: -2.5 }, { t: '04:00', v: -2.5 }, { t: '08:00', v: -2.4 },
  { t: '10:00', v: -2.3 }, { t: '12:00', v: -2.1 }, { t: '14:00', v: 2.1 },
  { t: '16:00', v: -2.2 }, { t: '18:00', v: -2.4 }, { t: 'Now', v: 2.1 },
]

export default function ColdRoomManagement() {
  const { showToast } = useToast()
  const { isFull } = usePermissions()
  const [slotsRoom, setSlotsRoom] = useState<ColdRoom | null>(null)
  const [logRoom, setLogRoom] = useState<ColdRoom | null>(null)
  const [assignOpen, setAssignOpen] = useState(false)
  const [tempLogOpen, setTempLogOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState(sampleColdRooms[0]?.id ?? '')

  return (
    <>
      <PageHeader
        title="Cold Room Management"
        subtitle="Monitor and manage cold storage facilities and body placements"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Cold Room' }]}
        actions={
          <>
            {isFull('cold-room') && <button className="btn btn-secondary" onClick={() => setTempLogOpen(true)}>Temperature Log</button>}
            {isFull('cold-room') && (
              <button className="btn btn-primary" onClick={() => setAssignOpen(true)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
                Assign Body
              </button>
            )}
          </>
        }
      />

      <div className="stats-grid mb-20" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))' }}>
        <StatCard label="Total Rooms" value={4} color="blue" onClick={() => setSlotsRoom(sampleColdRooms[0])} />
        <StatCard label="Operational" value={4} color="green" onClick={() => setSlotsRoom(sampleColdRooms[0])} />
        <StatCard label="Total Slots" value={40} color="teal" onClick={() => setSlotsRoom(sampleColdRooms[0])} />
        <StatCard label="Occupied" value={24} color="amber" onClick={() => setSlotsRoom(sampleColdRooms[0])} />
        <StatCard label="Occupancy" value="60%" color="purple" onClick={() => setSlotsRoom(sampleColdRooms[0])} />
        <StatCard label="Temp Alerts" value={1} color="red" onClick={() => setTempLogOpen(true)} />
      </div>

      <AlertRow variant="danger" className="mb-20">
        <strong>Temperature Alert — Room A:</strong> Current temp 2.1°C exceeds maximum threshold of 2.0°C. Maintenance notified.
        <button className="btn btn-danger btn-sm" style={{ marginLeft: 12 }} onClick={() => showToast('Maintenance team notified via SMS', 'success')}>
          Notify Again
        </button>
      </AlertRow>

      <div className="room-grid mb-24">
        {sampleColdRooms.map(room => {
          const occ = room.current_occupancy
          const cap = room.capacity
          const pct = occ / cap
          const isAlert = room.temperature_celsius > room.temperature_threshold_max
          const statusClass = pct >= 0.9 ? 'full' : pct >= 0.5 ? 'partial' : 'available'
          const tempColor = isAlert ? 'var(--red)' : pct >= 0.9 ? 'var(--red)' : pct >= 0.5 ? 'var(--amber)' : 'var(--green)'

          return (
            <div key={room.id} className={`room-card ${statusClass}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="room-name">{room.name}</div>
                <span className={`badge ${pct >= 0.9 ? 'badge-red' : pct >= 0.5 ? 'badge-amber' : 'badge-green'}`}>{occ}/{cap}</span>
              </div>
              <div className="room-temp" style={{ color: tempColor }}>
                <TempIcon />
                {room.temperature_celsius > 0 ? '+' : ''}{room.temperature_celsius.toFixed(1)}°C
                {isAlert && <span className="badge badge-red" style={{ fontSize: 10, marginLeft: 6 }}>ALERT</span>}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 2 }}>
                <span style={{ color: tempColor, fontWeight: 600 }}>{occ} occupied</span> · {cap - occ} available
              </div>
              <ProgressBar value={occ} max={cap} color={tempColor} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 4 }}>
                {Array.from({ length: cap }).map((_, i) => (
                  <div
                    key={i}
                    className={`slot ${i < occ ? 'occupied' : ''}`}
                    title={i < occ ? `Slot ${i + 1} — Occupied` : `Slot ${i + 1} — Available`}
                    style={{ cursor: 'pointer', transition: 'transform 0.1s' }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.2)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {isFull('cold-room') && <button className="btn btn-sm btn-secondary" style={{ flex: 1 }} onClick={() => setSlotsRoom(room)}>View Slots</button>}
                {isFull('cold-room') && <button className="btn btn-sm btn-ghost" onClick={() => setLogRoom(room)}>Log</button>}
              </div>
            </div>
          )
        })}
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Temperature History (Last 24h)</div>
          <select className="filter-input" style={{ height: 30, fontSize: 12, width: 'auto' }} value={selectedRoom} onChange={e => setSelectedRoom(e.target.value)}>
            {sampleColdRooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
        <div className="card-body">
          <div className="chart-bar-wrap">
            {tempHistory.map(row => {
              const isAlert = row.v > 0
              return (
                <div key={row.t} className="chart-bar-row">
                  <span className="chart-bar-label" style={{ fontSize: 11 }}>{row.t}</span>
                  <div className="chart-bar-track">
                    <div className="chart-bar-fill" style={{ width: `${Math.abs(row.v) / 4 * 100}%`, background: isAlert ? 'var(--red)' : 'var(--accent)' }} />
                  </div>
                  <span className="chart-bar-val" style={{ fontSize: 11, color: isAlert ? 'var(--red)' : 'var(--text)' }}>{row.v > 0 ? '+' : ''}{row.v}°C</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* View Slots Modal */}
      <Modal isOpen={!!slotsRoom} onClose={() => setSlotsRoom(null)} title={`${slotsRoom?.name ?? ''} — Slot Map`} size="md">
        {slotsRoom && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8, marginBottom: 16 }}>
              {Array.from({ length: slotsRoom.capacity }).map((_, i) => {
                const occupied = i < slotsRoom.current_occupancy
                return (
                  <div key={i} style={{ aspectRatio: '1', borderRadius: 8, background: occupied ? 'var(--stat-red-bg)' : 'var(--stat-green-bg)', border: `2px solid ${occupied ? 'var(--red)' : 'var(--green)'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.15s', fontSize: 11, fontWeight: 600, color: occupied ? 'var(--red)' : 'var(--green)' }}
                    onClick={() => showToast(occupied ? `Slot ${i + 1} is occupied` : `Slot ${i + 1} is available`, occupied ? 'warning' : 'info')}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                  >
                    <div>{i + 1}</div>
                    <div style={{ fontSize: 9, marginTop: 2 }}>{occupied ? 'OCC' : 'FREE'}</div>
                  </div>
                )
              })}
            </div>
            <div style={{ display: 'flex', gap: 16, fontSize: 12.5, color: 'var(--muted)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, background: '#fecaca', border: '2px solid #f87171', borderRadius: 3 }} /> Occupied ({slotsRoom.current_occupancy})</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, background: 'var(--stat-green-bg)', border: '2px solid var(--green)', borderRadius: 3 }} /> Available ({slotsRoom.capacity - slotsRoom.current_occupancy})</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Log Modal */}
      <Modal isOpen={!!logRoom} onClose={() => setLogRoom(null)} title={`Log Entry — ${logRoom?.name ?? ''}`} size="sm">
        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Log Type</label>
            <select className="form-select"><option>Temperature Reading</option><option>Maintenance Check</option><option>Calibration</option><option>Incident Report</option></select>
          </div>
          <div className="form-group"><label className="form-label">Temperature (°C)</label><input className="form-input" type="number" step="0.1" defaultValue={logRoom?.temperature_celsius} /></div>
          <div className="form-group"><label className="form-label">Recorded By</label><input className="form-input" defaultValue="Dr. M. Kariuki" /></div>
          <div className="form-group form-full"><label className="form-label">Notes</label><textarea className="form-textarea" placeholder="Observations, actions taken…" /></div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setLogRoom(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setLogRoom(null); showToast('Temperature log entry saved', 'success') }}>Save Log</button>
          </div>
        </div>
      </Modal>

      {/* Assign Body Modal */}
      <Modal isOpen={assignOpen} onClose={() => setAssignOpen(false)} title="Assign Body to Cold Room" size="sm">
        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Case *</label><select className="form-select"><option>ML2026/041 — James Kariuki</option><option>ML2026/042 — Mary Mwangi</option></select></div>
          <div className="form-group"><label className="form-label">Room *</label>
            <select className="form-select">{sampleColdRooms.map(r => <option key={r.id}>{r.name}</option>)}</select>
          </div>
          <div className="form-group"><label className="form-label">Slot</label>
            <select className="form-select"><option>Auto-assign</option>{Array.from({length:10},(_,i)=><option key={i}>Slot {i+1}</option>)}</select>
          </div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setAssignOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setAssignOpen(false); showToast('Body assigned to cold room', 'success') }}>Assign</button>
          </div>
        </div>
      </Modal>

      {/* Temperature Log Modal */}
      <Modal isOpen={tempLogOpen} onClose={() => setTempLogOpen(false)} title="Temperature Log — All Rooms" size="lg">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Time</th><th>Room</th><th>Temperature</th><th>Status</th><th>Recorded By</th></tr></thead>
            <tbody>
              {tempHistory.map((row, i) => (
                <tr key={i}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.t}</td>
                  <td>Room A</td>
                  <td style={{ fontWeight: 600, color: row.v > 0 ? 'var(--red)' : 'var(--green)' }}>{row.v > 0 ? '+' : ''}{row.v}°C</td>
                  <td><span className={`badge ${row.v > 0 ? 'badge-red' : 'badge-green'}`}>{row.v > 0 ? 'ALERT' : 'Normal'}</span></td>
                  <td style={{ fontSize: 12.5 }}>System Auto</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>
    </>
  )
}
