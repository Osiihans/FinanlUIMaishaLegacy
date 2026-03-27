import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import PageHeader from '../../components/ui/PageHeader'
import { CaseStatusBadge, PriorityBadge } from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../hooks/useToast'
import { useSMS } from '../../hooks/useSMS'
import { sampleCases, getFullName } from '../../data/sampleData'
import FullIntakeForm from '../../components/forms/FullIntakeForm'
import { type IntakeFormData, defaultIntakeData } from '../../components/forms/intakeTypes'

export default function CaseTrackerSingle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [editOpen, setEditOpen] = useState(false)
  const [fullRegOpen, setFullRegOpen] = useState(false)
  const c = sampleCases.find(x => x.id === id)

  if (!c) return (
    <div className="empty-state">
      <div className="empty-title">Case not found</div>
      <button className="btn btn-primary" onClick={() => navigate('/case-tracker')}>
        Back to Case Tracker
      </button>
    </div>
  )

  const { showToast } = useToast()
  const { sendReleaseReady, sendStatusUpdate } = useSMS()
  const name = getFullName(c)
  const kin = c.next_of_keen_info[0]
  const room = c.storage_assignment[0]
  const med = c.medical_info[0]

  // Pre-populate FullIntakeForm from existing case data
  const prefilled: IntakeFormData = {
    ...defaultIntakeData,
    first_name: c.first_name,
    middle_name: c.middle_name ?? '',
    last_name: c.last_name,
    alias: c.alias ?? '',
    gender: c.gender,
    marital_status: c.marital_status ?? '',
    date_of_birth: c.date_of_birth ?? '',
    date_of_death: c.date_of_death,
    time_of_death: c.time_of_death ?? '',
    is_approximate_date_of_death: c.is_approximate_date_of_death,
    age_person: c.age_person ?? '',
    is_approximate_age: c.is_approximate_age,
    nationality: c.nationality ?? 'Kenyan',
    religion: c.religion ?? '',
    occupation: c.occupation ?? '',
    priority: c.priority,
    status: c.status,
    national_id: c.identifications_docs[0]?.national_id ?? '',
    passport_number: c.identifications_docs[0]?.passport_number ?? '',
    birth_certificate_number: c.identifications_docs[0]?.birth_certificate_number ?? '',
    death_certificate_number: c.identifications_docs[0]?.death_certificate_number ?? '',
    residence_county: c.residence_info[0]?.county ?? '',
    residence_sub_county: c.residence_info[0]?.sub_county ?? '',
    residence_ward: c.residence_info[0]?.ward ?? '',
    residence_street: c.residence_info[0]?.street_name ?? '',
    primary_cause_of_death: med?.primary_cause_of_death ?? '',
    secondary_cause_of_death: med?.secondary_cause_of_death ?? '',
    icd_10_code: med?.icd_10_code ?? '',
    manner_of_death: med?.manner_of_death ?? '',
    certifying_doctor: med?.certifying_doctor ?? '',
    doctor_reg_no: med?.doctor_reg_no ?? '',
    hospital_name: med?.hospital_name ?? '',
    overall_condition: c.body_condition_physical_desc[0]?.overall_condition ?? '',
    weight_kg: String(c.body_condition_physical_desc[0]?.weight_kg ?? ''),
    height_cm: String(c.body_condition_physical_desc[0]?.height_cm ?? ''),
    distinguishing_marks: c.body_condition_physical_desc[0]?.distinguishing_marks ?? '',
    injuries_description: c.body_condition_physical_desc[0]?.injuries_description ?? '',
    autopsy_required: c.legal_autopsy_info[0]?.autopsy_required ?? false,
    autopsy_type: c.legal_autopsy_info[0]?.autopsy_type ?? '',
    police_case_number: c.legal_autopsy_info[0]?.police_case_number ?? '',
    coroner_case_number: c.legal_autopsy_info[0]?.coroner_case_number ?? '',
    legal_hold: c.legal_autopsy_info[0]?.legal_hold ?? false,
    legal_hold_reason: c.legal_autopsy_info[0]?.legal_hold_reason ?? '',
    kin_full_name: kin?.full_name ?? '',
    kin_relationship: kin?.relationship ?? '',
    kin_national_id: kin?.national_id_number ?? '',
    kin_phone: kin?.phone_number ?? '',
    kin_email: kin?.email ?? '',
    kin_address: kin?.address ?? '',
    kin_authority_level: kin?.authority_level ?? 'Primary',
    kin_is_primary: kin?.is_primary_contact ?? true,
    kin_can_authorize_release: kin?.can_authorize_release ?? true,
    kin_can_make_burial_decisions: kin?.can_make_burial_decisions ?? true,
    kin_can_sign_documents: kin?.can_sign_documents ?? true,
    kin_notification_preference: kin?.notification_preference ?? 'Phone',
    cold_room: room?.cold_room_name ?? 'auto',
  }

  const timeline = [
    { label: 'Case Admitted', sub: c.admitted_at ? new Date(c.admitted_at).toLocaleString() : c.date_of_death, done: true, color: 'var(--blue)' },
    { label: 'Body Received & Identified', sub: 'Documentation collected', done: true, color: 'var(--accent)' },
    { label: 'Cold Room Assigned', sub: room ? `${room.cold_room_name} — ${room.slot_number}` : 'Pending', done: !!room, color: 'var(--purple)' },
    { label: 'Preparation / Embalming', sub: 'Embalming, dressing, cosmetics', done: ['In Preparation','Embalming','Awaiting Release','Released'].includes(c.status), color: 'var(--amber)' },
    { label: 'Autopsy (if required)', sub: 'Medicolegal examination', done: c.status !== 'Awaiting Autopsy', color: 'var(--blue)', optional: true },
    { label: 'Ready for Release', sub: 'Documents verified, family notified', done: ['Awaiting Release','Released'].includes(c.status), color: 'var(--green)', notifyBtn: true },
    { label: 'Released to Family', sub: c.status === 'Released' ? 'Completed' : 'Pending authorization', done: c.status === 'Released', color: 'var(--green)' },
  ]
  const currentStep = timeline.findIndex(t => !t.done)

  const sections = [
    {
      title: 'Personal Information',
      fields: [
        { label: 'Full Name', value: name },
        { label: 'Gender', value: c.gender },
        { label: 'Age', value: c.age_person ? c.age_person + ' years' : '—' },
        { label: 'Date of Death', value: c.date_of_death },
        { label: 'Time of Death', value: c.time_of_death ?? '—' },
        { label: 'Nationality', value: c.nationality ?? '—' },
        { label: 'Religion', value: c.religion ?? '—' },
        { label: 'Occupation', value: c.occupation ?? '—' },
      ],
    },
    {
      title: 'Medical Information',
      fields: [
        { label: 'Primary Cause of Death', value: c.medical_info[0]?.primary_cause_of_death ?? '—' },
        { label: 'Manner of Death', value: c.medical_info[0]?.manner_of_death ?? '—' },
        { label: 'ICD-10 Code', value: c.medical_info[0]?.icd_10_code ?? '—' },
        { label: 'Certifying Doctor', value: c.medical_info[0]?.certifying_doctor ?? '—' },
      ],
    },
    {
      title: 'Storage & Location',
      fields: [
        { label: 'Cold Room', value: room?.cold_room_name ?? '—' },
        { label: 'Slot Number', value: room?.slot_number ?? '—' },
        { label: 'Assigned At', value: room?.assigned_at ?? '—' },
      ],
    },
    {
      title: 'Next of Kin',
      fields: kin
        ? [
            { label: 'Full Name', value: kin.full_name },
            { label: 'Relationship', value: kin.relationship },
            { label: 'Phone', value: kin.phone_number },
            { label: 'Email', value: kin.email ?? '—' },
            { label: 'Authority Level', value: kin.authority_level },
          ]
        : [{ label: 'Next of Kin', value: 'Not registered' }],
    },
  ]

  return (
    <>
      <PageHeader
        title={name}
        subtitle={'Case: ' + c.case_number + ' · In care ' + (c.days_in_care ?? 0) + ' days'}
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Case Tracker', to: '/case-tracker' },
          { label: c.case_number },
        ]}
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <CaseStatusBadge status={c.status} />
            <PriorityBadge priority={c.priority} />
            <button className="btn btn-secondary btn-sm" onClick={() => setFullRegOpen(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Complete Registration
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setEditOpen(true)}>Quick Edit</button>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/release')}>
              Initiate Release
            </button>
          </div>
        }
      />

      {/* Case Overview */}
      <div className="card mb-20">
        <div className="card-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <Avatar name={name} size={64} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 4 }}>
                {name}
              </div>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>
                {c.case_number} · {c.gender}, {c.age_person}y · {c.date_of_death}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <CaseStatusBadge status={c.status} />
                <PriorityBadge priority={c.priority} />
                {room && (
                  <span className="badge badge-teal">
                    {room.cold_room_name} — {room.slot_number}
                  </span>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, textAlign: 'right' }}>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>Days in care</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: 'var(--accent)' }}>
                {c.days_in_care ?? 0}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Sections */}
      <div className="grid-2">
        {sections.map(sec => (
          <div key={sec.title} className="card">
            <div className="card-header">
              <div className="card-title">{sec.title}</div>
            </div>
            <div className="card-body" style={{ paddingTop: 12 }}>
              {sec.fields.map(f => (
                <div
                  key={f.label}
                  style={{
                    display: 'flex', justifyContent: 'space-between',
                    padding: '8px 0', borderBottom: '1px solid var(--border)',
                  }}
                >
                  <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{f.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>
                    {f.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Case Timeline */}
      <div className="card mb-20" style={{ marginTop: 20 }}>
        <div className="card-header">
          <div className="card-title">Case Timeline</div>
          <div className="card-sub">Full journey from admission to release</div>
        </div>
        <div className="card-body">
          {timeline.map((step, i) => (
            <div key={step.label} style={{ display: 'flex', gap: 16, paddingBottom: i < timeline.length - 1 ? 0 : 0 }}>
              {/* Line + dot */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 32, flexShrink: 0 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                  background: step.done ? step.color : 'var(--light)',
                  border: `2px solid ${step.done ? step.color : 'var(--border)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  animation: i === currentStep ? 'pulse-dot 2s ease-in-out infinite' : 'none',
                  zIndex: 1,
                }}>
                  {step.done && <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} style={{ width: 14, height: 14 }}><polyline points="20 6 9 17 4 12"/></svg>}
                </div>
                {i < timeline.length - 1 && (
                  <div style={{ width: 2, flex: 1, minHeight: 32, background: step.done ? step.color : 'var(--border)', opacity: step.done ? 0.4 : 0.3, margin: '2px 0' }} />
                )}
              </div>
              {/* Content */}
              <div style={{ flex: 1, paddingBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 600, fontSize: 14, color: step.done ? 'var(--text)' : 'var(--muted)' }}>{step.label}</span>
                  {step.optional && <span style={{ fontSize: 11, color: 'var(--muted)' }}>(if required)</span>}
                  <span className={`badge ${step.done ? 'badge-green' : i === currentStep ? 'badge-amber' : 'badge-gray'}`} style={{ fontSize: 10.5 }}>
                    {step.done ? 'Completed' : i === currentStep ? 'In Progress' : 'Pending'}
                  </span>
                  {step.notifyBtn && kin && (
                    <button className="btn btn-sm btn-ghost" style={{ fontSize: 11 }}
                      onClick={() => sendReleaseReady(kin.phone_number, kin.full_name, name)}>
                      📱 Notify Family
                    </button>
                  )}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 3 }}>{step.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Case Documents */}
      <div className="card mb-20" style={{ marginTop: 20 }}>
        <div className="card-header">
          <div>
            <div className="card-title">Case Documents</div>
            <div className="card-sub">All documents linked to this case</div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/documents')}>
            Open Document Vault
          </button>
        </div>
        <div className="card-body" style={{ paddingTop: 8 }}>
          {(() => {
            const docTypes = [
              { type: 'Death Certificate', icon: '📄', color: 'var(--green)', bg: '#dcfce7' },
              { type: 'Birth Certificate', icon: '📋', color: 'var(--blue)', bg: '#dbeafe' },
              { type: 'National ID', icon: '🪪', color: 'var(--purple)', bg: '#ede9fe' },
              { type: 'Police Abstract', icon: '🚔', color: 'var(--amber)', bg: '#fef3c7' },
              { type: 'Burial Permit', icon: '📜', color: 'var(--accent)', bg: '#ccfbf1' },
              { type: 'Autopsy Report', icon: '🔬', color: 'var(--red)', bg: '#fee2e2' },
              { type: 'Medical Report', icon: '🏥', color: 'var(--blue)', bg: '#dbeafe' },
              { type: 'Release Form', icon: '✅', color: 'var(--green)', bg: '#dcfce7' },
            ]
            const caseDocTypes = c.initial_documents?.map(d => d.document_type) ?? []
            return (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 10 }}>
                {docTypes.map(({ type, icon, color, bg }) => {
                  const has = caseDocTypes.includes(type as never)
                  return (
                    <div key={type} style={{
                      padding: '12px 14px', borderRadius: 'var(--radius-sm)',
                      background: has ? bg : 'var(--light)',
                      border: `1px solid ${has ? color + '40' : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', gap: 10,
                      cursor: has ? 'pointer' : 'default',
                      opacity: has ? 1 : 0.55,
                    }}
                      onClick={() => has && navigate('/documents')}
                    >
                      <span style={{ fontSize: 20 }}>{icon}</span>
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: has ? color : 'var(--muted)' }}>{type}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 1 }}>{has ? '✓ On file' : 'Not uploaded'}</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          })()}
          <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/documents')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 13, height: 13 }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1={12} y1={3} x2={12} y2={15}/></svg>
              Upload Document
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setFullRegOpen(true)}>
              Update via Full Registration
            </button>
          </div>
        </div>
      </div>

      {/* Quick SMS */}
      {kin && (
        <div className="card mb-20">
          <div className="card-header"><div className="card-title">Notify Family</div></div>
          <div className="card-body" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => sendStatusUpdate(kin.phone_number, kin.full_name, name, c.status)}>
              📱 Send Status Update
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => sendReleaseReady(kin.phone_number, kin.full_name, name)}>
              📱 Ready for Release
            </button>
            <div style={{ fontSize: 12.5, color: 'var(--muted)', alignSelf: 'center' }}>
              → {kin.full_name} ({kin.phone_number})
            </div>
          </div>
        </div>
      )}

      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title={`Quick Edit — ${name}`} size="md">
        <div className="form-grid">
          <div className="form-group"><label className="form-label">Status</label>
            <select className="form-select" defaultValue={c.status}>
              {['Admitted','In Preparation','Awaiting Autopsy','Embalming','Released','Awaiting Release','Pending','On Hold'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">Priority</label>
            <select className="form-select" defaultValue={c.priority}>
              <option>Normal</option><option>High</option><option>Urgent</option>
            </select>
          </div>
          <div className="form-group"><label className="form-label">Cold Room Slot</label>
            <select className="form-select" defaultValue={room?.slot_number ?? ''}>
              <option>A-1</option><option>A-2</option><option>A-3</option><option>B-1</option><option>B-2</option>
            </select>
          </div>
          <div className="form-group"><label className="form-label">Assigned Pathologist</label>
            <select className="form-select"><option>Dr. M. Kariuki</option><option>Dr. S. Wanjiku</option><option>Dr. P. Ochieng</option></select>
          </div>
          <div className="form-group form-full"><label className="form-label">Case Notes</label>
            <textarea className="form-textarea" placeholder="Update notes…" />
          </div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setEditOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setEditOpen(false); showToast('Case updated', 'success') }}>Save Changes</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={fullRegOpen} onClose={() => setFullRegOpen(false)} title={`Complete Registration — ${name}`} size="xl">
        <FullIntakeForm initialData={prefilled} onSuccess={() => { setFullRegOpen(false); showToast('Registration updated', 'success') }} />
      </Modal>
    </>
  )
}
