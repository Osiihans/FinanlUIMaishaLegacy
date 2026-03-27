import { useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import Tabs from '../../components/ui/Tabs'
import { useApp } from '../../store/AppContext'
import { useAuth } from '../../API/AuthContext'
import { useToast } from '../../hooks/useToast'
import { ROLE_LABELS, ROLE_DEPARTMENTS } from '../../API/permissions'
import type { UserRole } from '../../API/permissions'

const ROLES = Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))
const DEPARTMENTS = Array.from(new Set(Object.values(ROLE_DEPARTMENTS)))

function generateTempPassword() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

const shortcuts = [
  { key: 'K', desc: 'Focus search bar' },
  { key: 'N', desc: 'New quick intake' },
  { key: 'D', desc: 'Go to Dashboard' },
  { key: 'B', desc: 'Toggle sidebar' },
  { key: 'Esc', desc: 'Close modal / panel' },
]

export default function SettingsPage() {
  const { state, toggleDarkMode } = useApp()
  const { user, addStaff, removeStaff, staffList, changePassword } = useAuth()
  const { showToast } = useToast()

  // Staff add
  const [addOpen, setAddOpen] = useState(false)
  const [createdStaff, setCreatedStaff] = useState<{ name: string; email: string; tempPassword: string } | null>(null)
  const [removeConfirm, setRemoveConfirm] = useState<string | null>(null)
  const [addForm, setAddForm] = useState({ first_name: '', last_name: '', email: '', role: '', department: '', temp_password: generateTempPassword() })

  // Change own password
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' })
  const [pwError, setPwError] = useState('')
  const [pwLoading, setPwLoading] = useState(false)

  // Facility settings
  const [facilityForm, setFacilityForm] = useState({
    name: user?.facilityName ?? 'Lazaro Mortuary',
    county: 'Nairobi', phone: '+254 20 000 0000', email: user?.email ?? '',
  })

  const setF = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setAddForm(p => ({ ...p, [k]: e.target.value }))

  const handleAddStaff = () => {
    if (!addForm.first_name || !addForm.last_name || !addForm.email || !addForm.role || !addForm.department) {
      showToast('Please fill in all required fields', 'error'); return
    }
    const member = addStaff({ ...addForm, role: addForm.role as UserRole })
    setAddOpen(false)
    setCreatedStaff({ name: member.name, email: member.email, tempPassword: member.tempPassword })
    setAddForm({ first_name: '', last_name: '', email: '', role: '', department: '', temp_password: generateTempPassword() })
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwError('')
    if (pwForm.newPw !== pwForm.confirm) { setPwError('New passwords do not match'); return }
    if (pwForm.newPw.length < 8) { setPwError('Password must be at least 8 characters'); return }
    setPwLoading(true)
    try {
      await changePassword(pwForm.current, pwForm.newPw)
      setPwForm({ current: '', newPw: '', confirm: '' })
      showToast('Password changed successfully', 'success')
    } catch (err: unknown) {
      setPwError(err instanceof Error ? err.message : 'Failed to change password')
    } finally {
      setPwLoading(false)
    }
  }

  const isOwnerOrAdmin = user?.role === 'owner' || user?.role === 'senior_pathologist' || user?.role === 'admin_officer'

  // ── Tabs ──────────────────────────────────────────
  const generalTab = (
    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Facility info */}
      <div>
        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 14, color: 'var(--text)' }}>Facility Information</div>
        <div className="form-grid">
          <div className="form-group form-full">
            <label className="form-label">Facility / Mortuary Name</label>
            <input className="form-input" value={facilityForm.name} onChange={e => setFacilityForm(p => ({ ...p, name: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">County</label>
            <input className="form-input" value={facilityForm.county} onChange={e => setFacilityForm(p => ({ ...p, county: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-input" type="tel" value={facilityForm.phone} onChange={e => setFacilityForm(p => ({ ...p, phone: e.target.value }))} />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Contact Email</label>
            <input className="form-input" type="email" value={facilityForm.email} onChange={e => setFacilityForm(p => ({ ...p, email: e.target.value }))} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
          <button className="btn btn-primary" onClick={() => showToast('Facility details saved', 'success')}>Save Changes</button>
        </div>
      </div>

      <div className="divider" />

      {/* Appearance */}
      <div>
        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 14 }}>Appearance</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0' }}>
          <div>
            <div style={{ fontWeight: 500, fontSize: 14 }}>Dark Mode</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Easier on the eyes in low-light environments</div>
          </div>
          <button onClick={toggleDarkMode} style={{ width: 48, height: 26, borderRadius: 13, border: 'none', cursor: 'pointer', background: state.darkMode ? 'var(--accent)' : 'var(--border)', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
            <span style={{ position: 'absolute', top: 3, left: state.darkMode ? 25 : 3, width: 20, height: 20, borderRadius: '50%', background: 'white', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
          </button>
        </div>
      </div>

      <div className="divider" />

      {/* Keyboard shortcuts */}
      <div>
        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>Keyboard Shortcuts</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {shortcuts.map(s => (
            <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13.5 }}>
              <kbd style={{ background: 'var(--light)', border: '1px solid var(--border)', borderRadius: 4, padding: '3px 10px', fontFamily: 'monospace', fontWeight: 600, minWidth: 36, textAlign: 'center' }}>{s.key}</kbd>
              <span style={{ color: 'var(--muted)' }}>{s.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const staffTab = (
    <div style={{ padding: 20 }}>
      {!isOwnerOrAdmin ? (
        <div className="empty-state">
          <div className="empty-title">Access Restricted</div>
          <div className="empty-sub">Only owners and admins can manage staff accounts.</div>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Staff Accounts</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>Add staff and give them login credentials. They can change their password themselves.</div>
            </div>
            <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
              Add Staff
            </button>
          </div>

          {staffList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--muted)', background: 'var(--light)', borderRadius: 'var(--radius)', border: '2px dashed var(--border)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} style={{ width: 40, height: 40, margin: '0 auto 12px', display: 'block', opacity: 0.4 }}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx={9} cy={7} r={4}/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>No staff added yet</div>
              <div style={{ fontSize: 13 }}>Click "Add Staff" to give someone access to this system.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {staffList.map(s => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', background: 'var(--light)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
                    {s.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.email} · {s.role} · {s.department}</div>
                  </div>
                  <span className={`badge ${s.mustChangePassword ? 'badge-amber' : 'badge-green'}`} style={{ flexShrink: 0 }}>
                    {s.mustChangePassword ? 'Awaiting login' : 'Active'}
                  </span>
                  <button className="btn btn-sm btn-danger" onClick={() => setRemoveConfirm(s.id)}>Remove</button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )

  const securityTab = (
    <div style={{ padding: 20, maxWidth: 480 }}>
      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>Change Your Password</div>
      <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 20 }}>You can change your password at any time. No one else can do this for you.</div>

      {pwError && (
        <div className="auth-error" style={{ marginBottom: 16 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 16, height: 16, flexShrink: 0 }}><circle cx={12} cy={12} r={10}/><line x1={12} y1={8} x2={12} y2={12}/><line x1={12} y1={16} x2={12.01} y2={16}/></svg>
          {pwError}
        </div>
      )}

      <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="form-group">
          <label className="form-label">Current Password</label>
          <input className="form-input" type="password" required autoComplete="current-password" placeholder="Your current password" value={pwForm.current} onChange={e => { setPwError(''); setPwForm(p => ({ ...p, current: e.target.value })) }} />
        </div>
        <div className="form-group">
          <label className="form-label">New Password</label>
          <input className="form-input" type="password" required autoComplete="new-password" placeholder="Min. 8 characters" value={pwForm.newPw} onChange={e => { setPwError(''); setPwForm(p => ({ ...p, newPw: e.target.value })) }} />
        </div>
        <div className="form-group">
          <label className="form-label">Confirm New Password</label>
          <input className="form-input" type="password" required autoComplete="new-password" placeholder="Repeat new password" value={pwForm.confirm} onChange={e => { setPwError(''); setPwForm(p => ({ ...p, confirm: e.target.value })) }}
            style={{ borderColor: pwForm.confirm && pwForm.confirm !== pwForm.newPw ? 'var(--red)' : '' }} />
        </div>
        <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', minWidth: 160 }} disabled={pwLoading}>
          {pwLoading ? <><span className="loading-spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Saving…</> : 'Change Password'}
        </button>
      </form>
    </div>
  )

  const billingTab = (
    <div style={{ padding: 20 }}>
      <div className="form-grid">
        <div className="form-group"><label className="form-label">Currency</label><select className="form-select"><option>KES — Kenyan Shilling</option><option>USD — US Dollar</option></select></div>
        <div className="form-group"><label className="form-label">Default Tax Rate (%)</label><input className="form-input" type="number" defaultValue={0} /></div>
        <div className="form-group form-full"><label className="form-label">Payment Methods Accepted</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
            {['Cash','MPesa','Bank Transfer','Cheque','Insurance'].map(m => (
              <label key={m} style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 13, cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked style={{ accentColor: 'var(--accent)' }} /> {m}
              </label>
            ))}
          </div>
        </div>
        <div className="form-group"><label className="form-label">Invoice Prefix</label><input className="form-input" defaultValue="INV-2026-" /></div>
        <div className="form-group"><label className="form-label">Receipt Prefix</label><input className="form-input" defaultValue="RCP-2026-" /></div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <button className="btn btn-primary" onClick={() => showToast('Billing settings saved', 'success')}>Save</button>
      </div>
    </div>
  )

  const profileTab = (
    <div style={{ padding: 20, maxWidth: 560 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24, padding: 20, background: 'var(--light)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: 'white', flexShrink: 0 }}>
          {user?.initials ?? 'U'}
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>{user?.name}</div>
          <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{user?.email}</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <span className="badge badge-teal">{user?.role}</span>
            <span className="badge badge-blue">{user?.department}</span>
          </div>
        </div>
      </div>
      <div className="form-grid">
        <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" defaultValue={user?.name} /></div>
        <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" defaultValue={user?.email} /></div>
        <div className="form-group"><label className="form-label">Phone</label><input className="form-input" type="tel" placeholder="+254 700 000 000" /></div>
        <div className="form-group"><label className="form-label">Title / Designation</label><input className="form-input" placeholder="e.g. Dr., Mr., Mrs." /></div>
        <div className="form-group form-full"><label className="form-label">Role</label><input className="form-input" defaultValue={user?.role} disabled style={{ opacity: 0.6 }} /></div>
        <div className="form-group form-full"><label className="form-label">Department</label><input className="form-input" defaultValue={user?.department} disabled style={{ opacity: 0.6 }} /></div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <button className="btn btn-primary" onClick={() => showToast('Profile updated', 'success')}>Save Profile</button>
      </div>
    </div>
  )

  const notificationsTab = (
    <div style={{ padding: 20, maxWidth: 560 }}>
      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 16 }}>Notification Preferences</div>
      {[
        { label: 'Temperature Alerts', desc: 'Cold room threshold breaches', defaultOn: true },
        { label: 'New Case Admitted', desc: 'When a new body is admitted', defaultOn: true },
        { label: 'Autopsy Scheduled', desc: 'When an autopsy is booked', defaultOn: true },
        { label: 'Body Released', desc: 'When a body is released to family', defaultOn: true },
        { label: 'Invoice Overdue', desc: 'When an invoice passes its due date', defaultOn: true },
        { label: 'Low Inventory', desc: 'When stock falls below reorder point', defaultOn: false },
        { label: 'Staff Leave Requests', desc: 'When a staff member submits leave', defaultOn: false },
        { label: 'Daily Summary', desc: 'End-of-day activity digest', defaultOn: false },
      ].map(n => (
        <div key={n.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
          <div>
            <div style={{ fontWeight: 500, fontSize: 14 }}>{n.label}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>{n.desc}</div>
          </div>
          <label style={{ position: 'relative', display: 'inline-block', width: 44, height: 24, flexShrink: 0 }}>
            <input type="checkbox" defaultChecked={n.defaultOn} style={{ opacity: 0, width: 0, height: 0 }} onChange={() => {}} />
            <span style={{ position: 'absolute', inset: 0, background: n.defaultOn ? 'var(--accent)' : 'var(--border)', borderRadius: 12, cursor: 'pointer', transition: 'background 0.2s' }} />
          </label>
        </div>
      ))}
      <div className="divider" style={{ margin: '20px 0' }} />
      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>SMS / WhatsApp Alerts</div>
      <div className="form-grid">
        <div className="form-group"><label className="form-label">SMS Provider</label>
          <select className="form-select"><option>Africa's Talking</option><option>Twilio</option><option>Vonage</option></select>
        </div>
        <div className="form-group"><label className="form-label">Sender ID</label><input className="form-input" placeholder="e.g. LAZARO" /></div>
        <div className="form-group form-full"><label className="form-label">API Key</label><input className="form-input" type="password" placeholder="••••••••••••••••" /></div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <button className="btn btn-primary" onClick={() => showToast('Notification settings saved', 'success')}>Save</button>
      </div>
    </div>
  )

  const coldRoomTab = (
    <div style={{ padding: 20 }}>
      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>Cold Room Thresholds & Alerts</div>
      <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 20 }}>Configure temperature limits and alert behaviour for each room.</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {['Room A', 'Room B', 'Room C', 'Room D'].map((room, i) => (
          <div key={room} style={{ background: 'var(--light)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px 20px' }}>
            <div style={{ fontWeight: 600, marginBottom: 12 }}>{room}</div>
            <div className="form-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
              <div className="form-group"><label className="form-label">Min Temp (°C)</label><input className="form-input" type="number" defaultValue={-3} /></div>
              <div className="form-group"><label className="form-label">Max Temp (°C)</label><input className="form-input" type="number" defaultValue={2} /></div>
              <div className="form-group"><label className="form-label">Capacity</label><input className="form-input" type="number" defaultValue={10} /></div>
            </div>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, cursor: 'pointer', marginTop: 4 }}>
              <input type="checkbox" defaultChecked={i === 0} style={{ accentColor: 'var(--accent)' }} />
              Send alert when threshold exceeded
            </label>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
        <button className="btn btn-primary" onClick={() => showToast('Cold room settings saved', 'success')}>Save</button>
      </div>
    </div>
  )

  const systemTab = (
    <div style={{ padding: 20 }}>
      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 16 }}>System & Data</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {[
          { label: 'Export All Data', desc: 'Download a full CSV export of all records', btn: 'Export', color: 'btn-secondary', action: () => showToast('Export started — check your downloads', 'success') },
          { label: 'Backup Database', desc: 'Create a manual backup of the system database', btn: 'Backup Now', color: 'btn-secondary', action: () => showToast('Backup completed successfully', 'success') },
          { label: 'Clear Cache', desc: 'Clear temporary data and refresh the application', btn: 'Clear Cache', color: 'btn-ghost', action: () => showToast('Cache cleared', 'info') },
        ].map(item => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: 'var(--light)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            <div>
              <div style={{ fontWeight: 500, fontSize: 14 }}>{item.label}</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>{item.desc}</div>
            </div>
            <button className={`btn btn-sm ${item.color}`} onClick={item.action}>{item.btn}</button>
          </div>
        ))}
        <div style={{ marginTop: 8, padding: '16px', background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', borderRadius: 'var(--radius)' }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--red)', marginBottom: 4 }}>Danger Zone</div>
          <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 12 }}>These actions are irreversible. Proceed with caution.</div>
          <button className="btn btn-sm btn-danger" onClick={() => showToast('Contact support to reset the system', 'error')}>Reset System Data</button>
        </div>
      </div>
      <div className="divider" style={{ margin: '24px 0' }} />
      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>Demo Accounts</div>
      <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 12 }}>Use these credentials to test each role. All use password: <code style={{ fontFamily: 'monospace', background: 'var(--light)', padding: '1px 6px', borderRadius: 4 }}>demo123</code></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Role</th><th>Email</th><th>Access</th></tr></thead>
          <tbody>
            {[
              { role: 'Owner / Director', email: 'admin@lazaro.co.ke', pw: 'admin123', access: 'Full system access' },
              { role: 'Senior Pathologist', email: 'sr.path@lazaro.co.ke', access: 'Clinical + management' },
              { role: 'Pathologist', email: 'path@lazaro.co.ke', access: 'Autopsy & case tracker' },
              { role: 'Mortuary Technician', email: 'tech@lazaro.co.ke', access: 'Preparation, embalming, cold room' },
              { role: 'Administrative Officer', email: 'admin.officer@lazaro.co.ke', access: 'Intake, family, billing, docs' },
              { role: 'Finance Officer', email: 'finance@lazaro.co.ke', access: 'Billing & reports only' },
              { role: 'Transport Officer', email: 'transport@lazaro.co.ke', access: 'Fleet & transport requests' },
              { role: 'Security Officer', email: 'security@lazaro.co.ke', access: 'Release verification only' },
            ].map(d => (
              <tr key={d.email}>
                <td style={{ fontWeight: 500, fontSize: 13 }}>{d.role}</td>
                <td><code style={{ fontFamily: 'monospace', fontSize: 12 }}>{d.email}</code></td>
                <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{d.access}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="divider" style={{ margin: '24px 0' }} />
      {[
        ['System', 'Lazaro Mortuary Management System'],
        ['Version', 'v2.1.0'],
        ['Build Date', 'March 2026'],
        ['License', 'Proprietary — Lazaro Systems Ltd'],
        ['Support', 'support@lazaro.co.ke'],
      ].map(([l, v]) => (
        <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
          <span style={{ color: 'var(--muted)' }}>{l}</span>
          <span style={{ fontWeight: 500 }}>{v}</span>
        </div>
      ))}
    </div>
  )

  const tabs = [
    { id: 'profile', label: 'My Profile', content: profileTab },
    { id: 'general', label: 'General', content: generalTab },
    { id: 'staff', label: 'Staff & Accounts', content: staffTab },
    { id: 'security', label: 'Password', content: securityTab },
    { id: 'notifications', label: 'Notifications', content: notificationsTab },
    { id: 'coldroom', label: 'Cold Rooms', content: coldRoomTab },
    { id: 'billing', label: 'Billing', content: billingTab },
    { id: 'system', label: 'System', content: systemTab },
  ]

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Manage your facility, staff accounts and preferences"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Settings' }]}
      />

      <div className="card">
        <Tabs tabs={tabs} defaultTab="profile" />
      </div>

      {/* Add Staff Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add Staff Member" size="md">
        <div className="form-grid">
          <div className="form-group"><label className="form-label">First Name *</label><input className="form-input" value={addForm.first_name} onChange={setF('first_name')} /></div>
          <div className="form-group"><label className="form-label">Last Name *</label><input className="form-input" value={addForm.last_name} onChange={setF('last_name')} /></div>
          <div className="form-group form-full"><label className="form-label">Email Address *</label><input className="form-input" type="email" placeholder="staff@yourfacility.com" value={addForm.email} onChange={setF('email')} /></div>
          <div className="form-group">
            <label className="form-label">Role *</label>
            <select className="form-select" value={addForm.role} onChange={setF('role')}>
              <option value="">Select role</option>
              {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Department *</label>
            <select className="form-select" value={addForm.department} onChange={setF('department')}>
              <option value="">Select department</option>
              {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group form-full">
            <label className="form-label">Temporary Password</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="form-input" value={addForm.temp_password} onChange={setF('temp_password')} style={{ flex: 1, fontFamily: 'monospace', letterSpacing: 1 }} />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAddForm(p => ({ ...p, temp_password: generateTempPassword() }))}>New</button>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
              Staff will log in with this password and can change it themselves from Settings.
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleAddStaff}>Add Staff Member</button>
        </div>
      </Modal>

      {/* Credentials reveal */}
      <Modal isOpen={!!createdStaff} onClose={() => setCreatedStaff(null)} title="Staff Member Added ✓" size="sm">
        {createdStaff && (
          <div>
            <div style={{ background: 'var(--stat-green-bg)', border: '1px solid var(--badge-green-bg)', borderRadius: 'var(--radius)', padding: '16px', marginBottom: 20, textAlign: 'center' }}>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{createdStaff.name} can now log in</div>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>Share these credentials with them securely</div>
            </div>
            {[['Email', createdStaff.email], ['Temporary Password', createdStaff.tempPassword]].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--light)', borderRadius: 'var(--radius-sm)', marginBottom: 8, gap: 12 }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{l}</div>
                  <code style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 14 }}>{v}</code>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => { navigator.clipboard.writeText(v); showToast(`${l} copied!`, 'success') }}>Copy</button>
              </div>
            ))}
            <div className="alert-row alert-info" style={{ marginTop: 16, fontSize: '0.8rem' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx={12} cy={12} r={10}/><line x1={12} y1={16} x2={12} y2={12}/><line x1={12} y1={8} x2={12.01} y2={8}/></svg>
              They can change their password anytime from Settings → My Password after logging in.
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 16 }} onClick={() => setCreatedStaff(null)}>Done</button>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!removeConfirm}
        onClose={() => setRemoveConfirm(null)}
        onConfirm={() => { if (removeConfirm) { removeStaff(removeConfirm); showToast('Staff member removed', 'info') } }}
        title="Remove Staff Member"
        message="This will remove their login access immediately. They will not be able to sign in."
        confirmLabel="Remove Access"
        danger
      />
    </>
  )
}
