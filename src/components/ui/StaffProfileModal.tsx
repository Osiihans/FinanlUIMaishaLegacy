import { useState } from 'react'
import Avatar from '../ui/Avatar'
import { StaffStatusBadge } from '../ui/Badge'
import Tabs from '../ui/Tabs'
import type { StaffMember } from '../../types'

interface Props { staff: StaffMember; onClose: () => void }

const SECTIONS = [
  'Personal Info',
  'Employment',
  'Financial',
  'Emergency Contact',
]

export default function StaffProfileModal({ staff, onClose }: Props) {
  const [editing, setEditing] = useState(false)
  const name = `${staff.first_name} ${staff.last_name}`

  const row = (label: string, value: string | undefined) => (
    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ color: 'var(--muted)', fontSize: 12.5, minWidth: 140 }}>{label}</span>
      <span style={{ fontWeight: 500, fontSize: 13, textAlign: 'right' }}>{value || '—'}</span>
    </div>
  )

  const personalTab = (
    <div>
      {row('Employee Number', staff.employee_number)}
      {row('Full Name', name)}
      {row('Phone', staff.phone)}
      {row('Email', staff.email)}
      {row('Address', staff.address)}
      {row('Qualification', staff.qualification)}
      {row('Registration No.', staff.registration_number)}
      {row('Hire Date', staff.hire_date)}
    </div>
  )

  const employmentTab = (
    <div>
      {row('Role / Position', staff.role)}
      {row('Department', staff.department)}
      {row('Status', staff.status)}
      {row('Shift', staff.shift ?? 'Day')}
      {row('Hire Date', staff.hire_date)}
      {row('Qualification', staff.qualification)}
      {row('Professional Reg. No.', staff.registration_number)}
    </div>
  )

  const financialTab = (
    <div>
      {row('Monthly Salary', staff.salary ? `KES ${staff.salary.toLocaleString()}` : undefined)}
      {row('Payment Method', 'Bank Transfer')}
      {row('Bank Name', '—')}
      {row('Account Number', '—')}
      {row('NHIF Number', '—')}
      {row('NSSF Number', '—')}
      {row('KRA PIN', '—')}
      <div className="alert-row alert-info" style={{ marginTop: 12, fontSize: 12 }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx={12} cy={12} r={10}/><line x1={12} y1={8} x2={12} y2={12}/><line x1={12} y1={16} x2={12.01} y2={16}/></svg>
        Full financial details are managed in the payroll system. Click Edit to update.
      </div>
    </div>
  )

  const emergencyTab = (
    <div>
      {row('Emergency Contact', staff.emergency_contact)}
      {row('Relationship', '—')}
      {row('Phone', '—')}
      {row('Address', '—')}
      <div className="alert-row alert-warn" style={{ marginTop: 12, fontSize: 12 }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1={12} y1={9} x2={12} y2={13}/><line x1={12} y1={17} x2={12.01} y2={17}/></svg>
        Emergency contact details should be kept up to date at all times.
      </div>
    </div>
  )

  const tabs = [
    { id: 'personal', label: 'Personal', content: personalTab },
    { id: 'employment', label: 'Employment', content: employmentTab },
    { id: 'financial', label: 'Financial', content: financialTab },
    { id: 'emergency', label: 'Emergency', content: emergencyTab },
  ]

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
        <Avatar name={name} size={56} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 17 }}>{name}</div>
          <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{staff.role} · {staff.department}</div>
          <div style={{ marginTop: 6, display: 'flex', gap: 6 }}>
            <StaffStatusBadge status={staff.status} />
            <span className="badge badge-gray">{staff.shift ?? 'Day'} Shift</span>
          </div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => setEditing(e => !e)}>
          {editing ? 'Cancel Edit' : 'Edit Profile'}
        </button>
      </div>

      {editing ? (
        <div className="form-grid">
          <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Personal Information</div>
          <div className="form-group"><label className="form-label">First Name</label><input className="form-input" defaultValue={staff.first_name} /></div>
          <div className="form-group"><label className="form-label">Last Name</label><input className="form-input" defaultValue={staff.last_name} /></div>
          <div className="form-group"><label className="form-label">Phone</label><input className="form-input" type="tel" defaultValue={staff.phone} /></div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" defaultValue={staff.email ?? ''} /></div>
          <div className="form-group form-full"><label className="form-label">Address</label><input className="form-input" defaultValue={staff.address ?? ''} /></div>

          <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 8 }}>Employment</div>
          <div className="form-group"><label className="form-label">Role</label><input className="form-input" defaultValue={staff.role} /></div>
          <div className="form-group"><label className="form-label">Department</label>
            <select className="form-select" defaultValue={staff.department}>
              {['Pathology','Mortuary Tech','Admin','Transport','Management'].map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">Status</label>
            <select className="form-select" defaultValue={staff.status}>
              {['Active','On Leave','Inactive','Suspended'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">Shift</label>
            <select className="form-select" defaultValue={staff.shift ?? 'Day'}>
              <option>Day</option><option>Night</option><option>Rotating</option>
            </select>
          </div>
          <div className="form-group"><label className="form-label">Qualification</label><input className="form-input" defaultValue={staff.qualification ?? ''} /></div>
          <div className="form-group"><label className="form-label">Professional Reg. No.</label><input className="form-input" defaultValue={staff.registration_number ?? ''} /></div>

          <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 8 }}>Financial</div>
          <div className="form-group"><label className="form-label">Monthly Salary (KES)</label><input className="form-input" type="number" defaultValue={staff.salary ?? ''} /></div>
          <div className="form-group"><label className="form-label">Bank Name</label><input className="form-input" placeholder="e.g. Equity Bank" /></div>
          <div className="form-group"><label className="form-label">Account Number</label><input className="form-input" placeholder="e.g. 0123456789" /></div>
          <div className="form-group"><label className="form-label">NHIF Number</label><input className="form-input" placeholder="e.g. 12345678" /></div>
          <div className="form-group"><label className="form-label">NSSF Number</label><input className="form-input" placeholder="e.g. 12345678" /></div>
          <div className="form-group"><label className="form-label">KRA PIN</label><input className="form-input" placeholder="e.g. A012345678B" /></div>

          <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 8 }}>Emergency Contact</div>
          <div className="form-group"><label className="form-label">Contact Name</label><input className="form-input" defaultValue={staff.emergency_contact ?? ''} /></div>
          <div className="form-group"><label className="form-label">Relationship</label><input className="form-input" placeholder="e.g. Spouse" /></div>
          <div className="form-group"><label className="form-label">Phone</label><input className="form-input" type="tel" placeholder="+254 700 000 000" /></div>
          <div className="form-group"><label className="form-label">Address</label><input className="form-input" placeholder="Physical address" /></div>

          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => setEditing(false)}>Save Changes</button>
          </div>
        </div>
      ) : (
        <Tabs tabs={tabs} defaultTab="personal" />
      )}
    </div>
  )
}
