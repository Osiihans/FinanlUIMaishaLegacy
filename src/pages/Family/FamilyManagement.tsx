import { useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { Badge } from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import { FiltersBar, SearchInput } from '../../components/ui/FiltersBar'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../hooks/useToast'
import { usePermissions } from '../../hooks/usePermissions'
import { sampleCases } from '../../data/sampleData'

const allKin = sampleCases.flatMap(c => c.next_of_keen_info.map(k => ({ ...k, case_number: c.case_number })))

export default function FamilyManagement() {
  const { showToast } = useToast()
  const { isFull } = usePermissions()
  const [search, setSearch] = useState('')
  const [authorityFilter, setAuthorityFilter] = useState('')
  const [emergencyFilter, setEmergencyFilter] = useState(false)
  const [registerOpen, setRegisterOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [viewKin, setViewKin] = useState<typeof allKin[0] | null>(null)
  const [contactKin, setContactKin] = useState<typeof allKin[0] | null>(null)
  const filtered = allKin.filter(k =>
    (!search || k.full_name.toLowerCase().includes(search.toLowerCase())) &&
    (!authorityFilter || k.authority_level === authorityFilter) &&
    (!emergencyFilter || k.is_emergency_contact)
  )

  return (
    <>
      <PageHeader
        title="Family Management"
        subtitle="Comprehensive family member management and communication"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Family' }]}
        actions={
          <>
            {isFull('family') && <button className="btn btn-secondary" onClick={() => setNotifOpen(true)}>Send Notifications</button>}
            {isFull('family') && (
              <button className="btn btn-primary" onClick={() => setRegisterOpen(true)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
                Register Family Member
              </button>
            )}
          </>
        }
      />

      <div className="stats-grid mb-24" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
        <StatCard label="Total Members" value={89} color="blue" onClick={() => { setSearch(''); setAuthorityFilter(''); setEmergencyFilter(false) }} />
        <StatCard label="Next of Kin" value={24} color="red" onClick={() => { setSearch(''); setAuthorityFilter('Primary'); setEmergencyFilter(false) }} />
        <StatCard label="Emergency Contacts" value={18} color="amber" onClick={() => { setSearch(''); setAuthorityFilter(''); setEmergencyFilter(true) }} />
        <StatCard label="Verified" value={71} color="green" onClick={() => { setSearch(''); setAuthorityFilter(''); setEmergencyFilter(false) }} />
        <StatCard label="With Phone" value={84} color="purple" onClick={() => { setSearch(''); setAuthorityFilter(''); setEmergencyFilter(false) }} />
        <StatCard label="With Email" value={52} color="teal" onClick={() => { setSearch(''); setAuthorityFilter(''); setEmergencyFilter(false) }} />
      </div>

      <div className="card">
        <FiltersBar>
          <SearchInput value={search} onChange={setSearch} placeholder="Search family members…" />
          <select className="filter-input"><option>All Relationships</option><option>Spouse</option><option>Parent</option><option>Child</option><option>Sibling</option></select>
          <select className="filter-input"><option>All Cases</option>{sampleCases.map(c => <option key={c.id}>{c.case_number}</option>)}</select>
          <select className="filter-input"><option>All Authority Levels</option><option>Primary</option><option>Secondary</option></select>
        </FiltersBar>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Family Member</th><th>Relationship</th><th>Case</th><th>Phone</th><th>Authority</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(k => (
                <tr key={k.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Avatar name={k.full_name} size={30} color="linear-gradient(135deg,#ef4444,#c0392b)" />
                      <strong style={{ fontSize: 13.5 }}>{k.full_name}</strong>
                    </div>
                  </td>
                  <td><Badge variant="purple">{k.relationship}</Badge></td>
                  <td><span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{(k as any).case_number}</span></td>
                  <td style={{ fontSize: 12.5 }}>{k.phone_number}</td>
                  <td><Badge variant={k.authority_level === 'Primary' ? 'red' : 'gray'}>{k.authority_level}</Badge></td>
                  <td><Badge variant="green">Verified</Badge></td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-secondary" onClick={() => setViewKin(k)}>View</button>
                      {isFull('family') && <button className="btn btn-sm btn-ghost" onClick={() => setContactKin(k)}>Contact</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={registerOpen} onClose={() => setRegisterOpen(false)} title="Register Family Member" size="lg">
        <div className="form-grid">
          <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Case Link</div>
          <div className="form-group form-full"><label className="form-label">Linked Case *</label><select className="form-select">{sampleCases.map(c => <option key={c.id}>{c.case_number} — {c.first_name} {c.last_name}</option>)}</select></div>

          <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 8 }}>Personal Information</div>
          <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" placeholder="e.g. Grace Wanjiku" /></div>
          <div className="form-group"><label className="form-label">Relationship *</label>
            <select className="form-select">
              {['Spouse','Parent','Child','Sibling','Grandparent','Grandchild','Uncle/Aunt','Nephew/Niece','Cousin','Friend','Other'].map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">National ID No.</label><input className="form-input" placeholder="e.g. 12345678" /></div>
          <div className="form-group"><label className="form-label">Date of Birth</label><input className="form-input" type="date" /></div>
          <div className="form-group"><label className="form-label">Phone *</label><input className="form-input" type="tel" placeholder="+254 700 000 000" /></div>
          <div className="form-group"><label className="form-label">Alternative Phone</label><input className="form-input" type="tel" placeholder="+254 700 000 000" /></div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" placeholder="email@example.com" /></div>
          <div className="form-group"><label className="form-label">Notification Preference</label>
            <select className="form-select"><option>Phone</option><option>SMS</option><option>WhatsApp</option><option>Email</option></select>
          </div>
          <div className="form-group form-full"><label className="form-label">Physical Address</label><input className="form-input" placeholder="e.g. Nairobi, Westlands" /></div>
          <div className="form-group form-full"><label className="form-label">Occupation</label><input className="form-input" placeholder="e.g. Teacher" /></div>

          <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 8 }}>Authority & Permissions</div>
          <div className="form-group"><label className="form-label">Authority Level</label>
            <select className="form-select"><option>Primary</option><option>Secondary</option><option>Limited</option></select>
          </div>
          <div className="form-group form-full" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              ['kin_is_primary', 'Primary contact for this case'],
              ['kin_auth_release', 'Can authorize body release'],
              ['kin_burial', 'Can make burial decisions'],
              ['kin_sign', 'Can sign documents'],
              ['kin_emergency', 'Is emergency contact'],
            ].map(([k, label]) => (
              <label key={k} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13.5, cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked={k === 'kin_is_primary'} style={{ accentColor: 'var(--accent)', width: 16, height: 16 }} /> {label}
              </label>
            ))}
          </div>

          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setRegisterOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setRegisterOpen(false); showToast('Family member registered', 'success') }}>Register Family Member</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!viewKin} onClose={() => setViewKin(null)} title={viewKin?.full_name ?? ''} size="md">
        {viewKin && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
              <Avatar name={viewKin.full_name} size={52} color="linear-gradient(135deg,#ef4444,#c0392b)" />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{viewKin.full_name}</div>
                <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{viewKin.relationship}</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                  <span className={`badge ${viewKin.authority_level === 'Primary' ? 'badge-red' : 'badge-gray'}`}>{viewKin.authority_level}</span>
                  {viewKin.is_primary_contact && <span className="badge badge-green">Primary Contact</span>}
                  {viewKin.is_emergency_contact && <span className="badge badge-amber">Emergency</span>}
                </div>
              </div>
            </div>
            {[
              ['Case', (viewKin as any).case_number],
              ['National ID', viewKin.national_id_number ?? '—'],
              ['Phone', viewKin.phone_number],
              ['Email', viewKin.email ?? '—'],
              ['Address', viewKin.address ?? '—'],
              ['Notification Preference', viewKin.notification_preference ?? '—'],
              ['Can Authorize Release', viewKin.can_authorize_release ? '✓ Yes' : '✗ No'],
              ['Can Make Burial Decisions', viewKin.can_make_burial_decisions ? '✓ Yes' : '✗ No'],
              ['Can Sign Documents', viewKin.can_sign_documents ? '✓ Yes' : '✗ No'],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--muted)', fontSize: 12.5 }}>{l}</span>
                <span style={{ fontWeight: 500, fontSize: 13 }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button className="btn btn-ghost" onClick={() => setViewKin(null)}>Close</button>
              <a href={`tel:${viewKin.phone_number}`} className="btn btn-secondary">Call</a>
              <button className="btn btn-primary" onClick={() => { setViewKin(null); setContactKin(viewKin) }}>Send Message</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={!!contactKin} onClose={() => setContactKin(null)} title={`Contact — ${contactKin?.full_name ?? ''}`} size="sm">
        {contactKin && (
          <div className="form-grid">
            <div className="form-group form-full">
              <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                <a href={`tel:${contactKin.phone_number}`} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.18 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  Call
                </a>
                {contactKin.email && (
                  <a href={`mailto:${contactKin.email}`} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                    Email
                  </a>
                )}
              </div>
            </div>
            <div className="form-group form-full"><label className="form-label">Send SMS Message</label><textarea className="form-textarea" placeholder="Type your message…" /></div>
            <div className="form-footer form-full">
              <button className="btn btn-ghost" onClick={() => setContactKin(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => setContactKin(null)}>Send SMS</button>            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={notifOpen} onClose={() => setNotifOpen(false)} title="Send Notifications" size="sm">
        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Notification Type</label>
            <select className="form-select"><option>Case Status Update</option><option>Document Ready</option><option>Release Scheduled</option><option>Payment Reminder</option><option>Custom Message</option></select>
          </div>
          <div className="form-group form-full"><label className="form-label">Recipients</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 160, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: 10 }}>
              {allKin.slice(0, 8).map(k => (
                <label key={k.id} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, cursor: 'pointer' }}>
                  <input type="checkbox" defaultChecked style={{ accentColor: 'var(--accent)' }} />
                  {k.full_name} <span style={{ color: 'var(--muted)', fontSize: 11.5 }}>({(k as any).case_number})</span>
                </label>
              ))}
            </div>
          </div>
          <div className="form-group form-full"><label className="form-label">Channel</label>
            <div style={{ display: 'flex', gap: 16 }}>
              {['SMS', 'Email', 'Both'].map(c => (
                <label key={c} style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 13, cursor: 'pointer' }}>
                  <input type="radio" name="channel" defaultChecked={c === 'SMS'} style={{ accentColor: 'var(--accent)' }} /> {c}
                </label>
              ))}
            </div>
          </div>
          <div className="form-group form-full"><label className="form-label">Message</label><textarea className="form-textarea" placeholder="Notification message…" /></div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setNotifOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setNotifOpen(false); showToast('Notifications sent to selected contacts', 'success') }}>Send Notifications</button>
          </div>
        </div>
      </Modal>
    </>
  )
}
