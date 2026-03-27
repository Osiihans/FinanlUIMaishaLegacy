import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { VehicleStatusBadge } from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'
import { FiltersBar, SearchInput, SelectFilter } from '../../components/ui/FiltersBar'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../hooks/useToast'
import { usePermissions } from '../../hooks/usePermissions'
import { sampleVehicles, sampleTransportRequests, sampleStaff } from '../../data/sampleData'

function NewRequestForm({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  return (
    <div className="form-grid">
      <div className="form-group form-full">
        <label className="form-label">Request Type</label>
        <select className="form-select"><option>Body Collection</option><option>Body Transfer</option><option>Family Transport</option><option>Other</option></select>
      </div>
      <div className="form-group"><label className="form-label">From Location *</label><input className="form-input" placeholder="Origin location" /></div>
      <div className="form-group"><label className="form-label">To Location *</label><input className="form-input" placeholder="Destination" /></div>
      <div className="form-group"><label className="form-label">Date *</label><input className="form-input" type="date" /></div>
      <div className="form-group"><label className="form-label">Time</label><input className="form-input" type="time" /></div>
      <div className="form-group form-full">
        <label className="form-label">Assign Vehicle</label>
        <select className="form-select"><option>Auto-assign</option>{sampleVehicles.filter(v => v.status === "Available").map(v => <option key={v.id}>{v.registration_number} — {v.type}</option>)}</select>
      </div>
      <div className="form-group form-full"><label className="form-label">Notes</label><textarea className="form-textarea" placeholder="Additional instructions…" /></div>
      <div className="form-footer form-full">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={onSave}>Create Request</button>
      </div>
    </div>
  )
}

export default function TransportManagement() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { isFull } = usePermissions()
  const [requestOpen, setRequestOpen] = useState(false)
  const [addVehicleOpen, setAddVehicleOpen] = useState(false)
  const [addDriverOpen, setAddDriverOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('vehicles')
  const [viewVehicle, setViewVehicle] = useState<typeof sampleVehicles[0] | null>(null)
  const [assignVehicle, setAssignVehicle] = useState<typeof sampleVehicles[0] | null>(null)
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")

  const filtered = sampleVehicles.filter(v => {
    const q = search.toLowerCase()
    return (!q || v.registration_number.toLowerCase().includes(q) || v.type.toLowerCase().includes(q))
      && (!typeFilter || v.type === typeFilter)
      && (!statusFilter || v.status === statusFilter)
  })

  const vehiclesTab = (
    <>
      <FiltersBar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search by plate, type…" />
        <SelectFilter value={typeFilter} onChange={setTypeFilter} options={[{value:"Hearse",label:"Hearse"},{value:"Ambulance",label:"Ambulance"},{value:"Van",label:"Van"},{value:"Family Car",label:"Family Car"}]} placeholder="All Types" />
        <SelectFilter value={statusFilter} onChange={setStatusFilter} options={[{value:"Available",label:"Available"},{value:"In Use",label:"In Use"},{value:"Maintenance",label:"Maintenance"}]} placeholder="All Status" />
        {(typeFilter || statusFilter) && <button className="btn btn-ghost btn-sm" onClick={() => { setTypeFilter(""); setStatusFilter("") }}>Clear</button>}
      </FiltersBar>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Vehicle</th><th>Registration</th><th>Type</th><th>Driver</th><th>Status</th><th>Mileage</th><th>Last Service</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(v => (
              <tr key={v.id}>
                <td style={{ fontWeight: 500, fontSize: 13 }}>{v.make} {v.model} ({v.year})</td>
                <td><code style={{ fontSize: 12.5, background: "var(--light)", padding: "2px 7px", borderRadius: 4 }}>{v.registration_number}</code></td>
                <td><span className="badge badge-blue">{v.type}</span></td>
                <td style={{ fontSize: 12.5 }}>{v.assigned_driver_name ?? "Unassigned"}</td>
                <td><VehicleStatusBadge status={v.status} /></td>
                <td style={{ fontSize: 12.5 }}>{v.current_mileage.toLocaleString()} km</td>
                <td style={{ fontSize: 12, color: "var(--muted)" }}>{v.last_service_date ?? "—"}</td>
                <td><div style={{ display: "flex", gap: 4 }}><button className="btn btn-sm btn-secondary" onClick={() => setViewVehicle(v)}>View</button>{isFull('transport') && <button className="btn btn-sm btn-ghost" onClick={() => setAssignVehicle(v)}>Assign</button>}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )

  const requestsTab = (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Request #</th><th>Type</th><th>Case</th><th>From</th><th>To</th><th>Date/Time</th><th>Vehicle</th><th>Driver</th><th>Status</th></tr></thead>
        <tbody>
          {sampleTransportRequests.map(r => (
            <tr key={r.id}>
              <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.request_number}</span></td>
              <td><span className="badge badge-blue">{r.request_type}</span></td>
              <td><span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{r.case_number ?? '—'}</span></td>
              <td style={{ fontSize: 12.5 }}>{r.from_location}</td>
              <td style={{ fontSize: 12.5 }}>{r.to_location}</td>
              <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{r.requested_date} {r.requested_time}</td>
              <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.assigned_vehicle ?? '—'}</td>
              <td style={{ fontSize: 12.5 }}>{r.assigned_driver ?? '—'}</td>
              <td><span className={`badge ${r.status === 'Completed' ? 'badge-green' : r.status === 'In Transit' ? 'badge-blue' : r.status === 'Cancelled' ? 'badge-red' : 'badge-amber'}`}>{r.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const tabs = [
    { id: "vehicles", label: "Vehicles", count: sampleVehicles.length, content: vehiclesTab },
    { id: "drivers", label: "Drivers", count: sampleStaff.filter(s => s.department === 'Transport').length, content: (
      <div className="table-wrap">
        <table>
          <thead><tr><th>Driver</th><th>Phone</th><th>Assigned Vehicle</th><th>Status</th><th>Shift</th><th>Actions</th></tr></thead>
          <tbody>
            {sampleStaff.filter(s => s.department === 'Transport').map(d => (
              <tr key={d.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),var(--blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
                      {d.first_name[0]}{d.last_name[0]}
                    </div>
                    <div>
                      <div style={{ fontWeight: 500 }}>{d.first_name} {d.last_name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{d.role}</div>
                    </div>
                  </div>
                </td>
                <td style={{ fontSize: 12.5 }}>{d.phone}</td>
                <td><span style={{ fontFamily: 'monospace', fontSize: 12, background: 'var(--light)', padding: '2px 7px', borderRadius: 4 }}>{sampleVehicles.find(v => v.assigned_driver_id === d.id)?.registration_number ?? '—'}</span></td>
                <td><span className={`badge ${d.status === 'Active' ? 'badge-green' : d.status === 'On Leave' ? 'badge-amber' : 'badge-gray'}`}>{d.status}</span></td>
                <td style={{ fontSize: 12.5 }}>{d.shift ?? 'Day'}</td>
                <td><button className="btn btn-sm btn-secondary" onClick={() => setAssignVehicle(sampleVehicles[0])}>Assign Vehicle</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )},
    { id: "requests", label: "Transport Requests", count: sampleTransportRequests.length, content: requestsTab },
    { id: "trips", label: "Trip History", content: (
      <div className="table-wrap">
        <table>
          <thead><tr><th>Request #</th><th>Type</th><th>Case</th><th>Route</th><th>Vehicle</th><th>Driver</th><th>Departed</th><th>Arrived</th><th>Status</th></tr></thead>
          <tbody>
            {sampleTransportRequests.filter(r => r.status === 'Completed' || r.status === 'In Transit').map(r => (
              <tr key={r.id}>
                <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.request_number}</span></td>
                <td><span className="badge badge-blue">{r.request_type}</span></td>
                <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{r.case_number ?? '—'}</td>
                <td style={{ fontSize: 12.5 }}>{r.from_location} → {r.to_location}</td>
                <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.assigned_vehicle ?? '—'}</td>
                <td style={{ fontSize: 12.5 }}>{r.assigned_driver ?? '—'}</td>
                <td style={{ fontSize: 12, color: 'var(--muted)' }}>{r.actual_departure ?? r.requested_time ?? '—'}</td>
                <td style={{ fontSize: 12, color: 'var(--muted)' }}>{r.actual_arrival ?? '—'}</td>
                <td><span className={`badge ${r.status === 'Completed' ? 'badge-green' : 'badge-blue'}`}>{r.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )},
  ]

  return (
    <>
      <PageHeader
        title="Transport Management"
        subtitle="Comprehensive vehicle fleet, driver and trip management system"
        breadcrumbs={[{ label: "Dashboard", to: "/dashboard" }, { label: "Transport" }]}
        actions={
          <>
            {isFull('transport') && <button className="btn btn-secondary" onClick={() => setAddVehicleOpen(true)}>Add Vehicle</button>}
            {isFull('transport') && <button className="btn btn-secondary" onClick={() => setAddDriverOpen(true)}>Add Driver</button>}
            {isFull('transport') && <button className="btn btn-primary" onClick={() => setRequestOpen(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
              New Transport Request
            </button>}
          </>
        }
      />
      <div className="stats-grid mb-24" style={{ gridTemplateColumns: "repeat(5,1fr)" }}>
        <StatCard label="Total Vehicles" value={7} color="blue" onClick={() => { setActiveTab('vehicles'); setStatusFilter("") }} />
        <StatCard label="Available" value={sampleVehicles.filter(v => v.status === "Available").length} color="green" onClick={() => { setActiveTab('vehicles'); setStatusFilter("Available") }} />
        <StatCard label="In Service" value={sampleVehicles.filter(v => v.status === "In Use").length} color="amber" onClick={() => { setActiveTab('vehicles'); setStatusFilter("In Use") }} />
        <StatCard label="Maintenance" value={sampleVehicles.filter(v => v.status === "Maintenance").length} color="red" onClick={() => { setActiveTab('vehicles'); setStatusFilter("Maintenance") }} />
        <StatCard label="Trips Today" value={5} color="purple" onClick={() => setActiveTab('requests')} />
      </div>
      <div className="card"><Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} /></div>
      <Modal isOpen={requestOpen} onClose={() => setRequestOpen(false)} title="New Transport Request"><NewRequestForm onClose={() => setRequestOpen(false)} onSave={() => { setRequestOpen(false); showToast('Transport request created', 'success') }} /></Modal>

      <Modal isOpen={addVehicleOpen} onClose={() => setAddVehicleOpen(false)} title="Add Vehicle" size="md">
        <div className="form-grid">
          <div className="form-group"><label className="form-label">Make</label><input className="form-input" placeholder="e.g. Toyota" /></div>
          <div className="form-group"><label className="form-label">Model</label><input className="form-input" placeholder="e.g. Land Cruiser" /></div>
          <div className="form-group"><label className="form-label">Year</label><input className="form-input" type="number" placeholder="2022" /></div>
          <div className="form-group"><label className="form-label">Registration</label><input className="form-input" placeholder="KXX 000X" /></div>
          <div className="form-group"><label className="form-label">Type</label><select className="form-select"><option>Hearse</option><option>Ambulance</option><option>Van</option><option>Family Car</option></select></div>
          <div className="form-group"><label className="form-label">Current Mileage (km)</label><input className="form-input" type="number" /></div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setAddVehicleOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setAddVehicleOpen(false); showToast('Vehicle added successfully', 'success') }}>Add Vehicle</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={addDriverOpen} onClose={() => setAddDriverOpen(false)} title="Add Driver" size="sm">
        <div className="form-grid">
          <div className="form-group"><label className="form-label">First Name</label><input className="form-input" /></div>
          <div className="form-group"><label className="form-label">Last Name</label><input className="form-input" /></div>
          <div className="form-group"><label className="form-label">Phone</label><input className="form-input" type="tel" /></div>
          <div className="form-group"><label className="form-label">Licence Number</label><input className="form-input" /></div>
          <div className="form-group"><label className="form-label">Licence Expiry</label><input className="form-input" type="date" /></div>
          <div className="form-group"><label className="form-label">Assign Vehicle</label><select className="form-select"><option value="">None</option>{sampleVehicles.map(v => <option key={v.id}>{v.registration_number}</option>)}</select></div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setAddDriverOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setAddDriverOpen(false); showToast('Driver added successfully', 'success') }}>Add Driver</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!viewVehicle} onClose={() => setViewVehicle(null)} title={`${viewVehicle?.make ?? ''} ${viewVehicle?.model ?? ''}`} size="sm">
        {viewVehicle && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              ['Registration', viewVehicle.registration_number],
              ['Type', viewVehicle.type],
              ['Year', String(viewVehicle.year)],
              ['Status', viewVehicle.status],
              ['Driver', viewVehicle.assigned_driver_name ?? 'Unassigned'],
              ['Mileage', viewVehicle.current_mileage.toLocaleString() + ' km'],
              ['Last Service', viewVehicle.last_service_date ?? '—'],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--muted)', fontSize: 12.5 }}>{l}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="btn btn-ghost" onClick={() => setViewVehicle(null)}>Close</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={!!assignVehicle} onClose={() => setAssignVehicle(null)} title={`Assign — ${assignVehicle?.registration_number ?? ''}`} size="sm">
        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Assign Driver</label>
            <select className="form-select"><option>Auto-assign</option><option>John Mwangi</option><option>Peter Kamau</option><option>Alice Njeri</option></select>
          </div>
          <div className="form-group form-full"><label className="form-label">Trip / Request</label>
            <select className="form-select"><option>Body Collection — Kenyatta Hospital</option><option>Transfer — Nairobi West</option></select>
          </div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setAssignVehicle(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setAssignVehicle(null); showToast('Vehicle assigned successfully', 'success') }}>Confirm Assignment</button>
          </div>
        </div>
      </Modal>
    </>
  )
}
