import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { type IntakeFormData, type AttachedDoc, defaultIntakeData, COUNTIES } from './intakeTypes'

interface Props { onSuccess?: () => void; initialData?: IntakeFormData }

const STEPS = [
  'Personal Info',
  'ID Documents',
  'Residence & Death Location',
  'Medical Info',
  'Body Delivery',
  'Body Condition',
  'Legal & Special',
  'Next of Kin',
]

const fg = (label: string, required = false) => (
  <label className="form-label">{label}{required && ' *'}</label>
)

export default function FullIntakeForm({ onSuccess, initialData }: Props) {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [data, setData] = useState<IntakeFormData>(initialData ?? defaultIntakeData)
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({})

  const set = (k: keyof IntakeFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setData(p => ({ ...p, [k]: e.target.value }))

  const setCheck = (k: keyof IntakeFormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setData(p => ({ ...p, [k]: e.target.checked }))

  const attachDoc = (type: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setData(p => ({
      ...p,
      documents: [
        ...p.documents.filter(d => d.type !== type),
        { type, file, name: file.name },
      ],
    }))
  }

  const removeDoc = (type: string) =>
    setData(p => ({ ...p, documents: p.documents.filter(d => d.type !== type) }))

  const getDoc = (type: string) => data.documents.find(d => d.type === type)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSuccess?.()
    navigate('/case-tracker')
  }

  const next = () => setStep(s => Math.min(s + 1, STEPS.length - 1))
  const prev = () => setStep(s => Math.max(s - 1, 0))

  const inp = (k: keyof IntakeFormData, placeholder = '', type = 'text') => (
    <input className="form-input" type={type} placeholder={placeholder}
      value={data[k] as string} onChange={set(k)} />
  )

  const sel = (k: keyof IntakeFormData, options: string[], placeholder = 'Select…') => (
    <select className="form-select" value={data[k] as string} onChange={set(k)}>
      <option value="">{placeholder}</option>
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  )

  const chk = (k: keyof IntakeFormData, label: string) => (
    <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13.5, cursor: 'pointer' }}>
      <input type="checkbox" checked={data[k] as boolean} onChange={setCheck(k)}
        style={{ accentColor: 'var(--accent)', width: 16, height: 16 }} />
      {label}
    </label>
  )

  // ── Step renderers ────────────────────────────────
  const steps: React.ReactNode[] = [

    // STEP 1 — Personal Info
    <div className="form-grid" key="s1">
      <div className="form-group">{fg('First Name', true)}{inp('first_name', 'First name')}</div>
      <div className="form-group">{fg('Middle Name')}{inp('middle_name', 'Middle name')}</div>
      <div className="form-group">{fg('Last Name', true)}{inp('last_name', 'Last name')}</div>
      <div className="form-group">{fg('Alias / Known As')}{inp('alias', 'e.g. nickname')}</div>
      <div className="form-group">{fg('Gender', true)}{sel('gender', ['Male','Female','Other','Unknown'])}</div>
      <div className="form-group">{fg('Marital Status')}{sel('marital_status', ['Single','Married','Widowed','Divorced','Unknown'])}</div>
      <div className="form-group">{fg('Date of Birth')}{inp('date_of_birth', '', 'date')}</div>
      <div className="form-group">{fg('Date of Death', true)}{inp('date_of_death', '', 'date')}</div>
      <div className="form-group">{fg('Time of Death')}{inp('time_of_death', '', 'time')}</div>
      <div className="form-group">{fg('Age')}{inp('age_person', 'e.g. 45')}</div>
      <div className="form-group">{fg('Nationality')}{inp('nationality', 'e.g. Kenyan')}</div>
      <div className="form-group">{fg('Religion')}{inp('religion', 'e.g. Christian')}</div>
      <div className="form-group">{fg('Occupation')}{inp('occupation', 'e.g. Teacher')}</div>
      <div className="form-group">{fg('Priority', true)}{sel('priority', ['Normal','High','Urgent'])}</div>
      <div className="form-group">{fg('Case Status')}{sel('status', ['Admitted','Pending','On Hold'])}</div>
      <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'flex-end' }}>
        {chk('is_approximate_date_of_death', 'Approximate date of death')}
        {chk('is_approximate_age', 'Approximate age')}
      </div>
    </div>,

    // STEP 2 — Identification Documents
    <div key="s2" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {[
        { type: 'National ID', numKey: 'national_id' as keyof IntakeFormData, placeholder: 'e.g. 12345678', required: false },
        { type: 'Passport', numKey: 'passport_number' as keyof IntakeFormData, placeholder: 'e.g. A1234567', required: false },
        { type: 'Birth Certificate', numKey: 'birth_certificate_number' as keyof IntakeFormData, placeholder: 'e.g. BC/2024/001', required: false },
        { type: 'Death Certificate', numKey: 'death_certificate_number' as keyof IntakeFormData, placeholder: 'e.g. DC/2025/001', required: false },
        { type: 'Police Abstract', numKey: null, placeholder: null, required: false },
        { type: 'Medical Report', numKey: null, placeholder: null, required: false },
        { type: 'Burial Permit', numKey: null, placeholder: null, required: false },
        { type: 'Other Document', numKey: null, placeholder: null, required: false },
      ].map(({ type, numKey, placeholder }) => {
        const attached = getDoc(type)
        return (
          <div key={type} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '14px 16px', background: attached ? 'var(--accent-dim)' : 'var(--card)', transition: 'background 0.2s' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: numKey ? 10 : 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: attached ? 'var(--stat-green-bg)' : 'var(--light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke={attached ? 'var(--green)' : 'var(--muted)'} strokeWidth={1.8} style={{ width: 16, height: 16 }}>
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                  </svg>
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{type}</div>
                  {attached && <div style={{ fontSize: 11.5, color: 'var(--green)', marginTop: 1 }}>✓ {attached.name} ({(attached.file.size / 1024).toFixed(0)} KB)</div>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {attached && (
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => removeDoc(type)}>Remove</button>
                )}
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => fileRefs.current[type]?.click()}>
                  {attached ? 'Replace' : 'Upload'}
                </button>
                <input
                  ref={el => { fileRefs.current[type] = el }}
                  type="file" accept=".pdf,.jpg,.jpeg,.png,.docx"
                  style={{ display: 'none' }}
                  onChange={attachDoc(type)}
                />
              </div>
            </div>
            {numKey && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 6 }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Document Number</label>
                <input className="form-input" placeholder={placeholder ?? ''} value={data[numKey] as string} onChange={set(numKey)} />
              </div>
            )}
          </div>
        )
      })}
      <div className="alert-row alert-info" style={{ fontSize: 12.5 }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx={12} cy={12} r={10}/><line x1={12} y1={8} x2={12} y2={12}/><line x1={12} y1={16} x2={12.01} y2={16}/></svg>
        Upload scanned copies (PDF, JPG, PNG). Files are saved to the Document Vault and linked to this case automatically.
      </div>
    </div>,

    // STEP 3 — Residence & Place of Death
    <div className="form-grid" key="s3">
      <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Residence</div>
      <div className="form-group">{fg('County', true)}{sel('residence_county', COUNTIES)}</div>
      <div className="form-group">{fg('Sub-County')}{inp('residence_sub_county', 'e.g. Westlands')}</div>
      <div className="form-group">{fg('Ward')}{inp('residence_ward', 'e.g. Parklands')}</div>
      <div className="form-group">{fg('Street / Estate')}{inp('residence_street', 'e.g. Kenyatta Avenue')}</div>
      <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 8, marginBottom: 4 }}>Place of Death</div>
      <div className="form-group">{fg('Place of Death', true)}{sel('place_of_death', ['Hospital','Home','Road Accident','Public Place','Unknown','Other'])}</div>
      <div className="form-group">{fg('Facility / Location Name')}{inp('death_location_facility', 'e.g. Kenyatta National Hospital')}</div>
      <div className="form-group">{fg('County')}{sel('death_county', COUNTIES)}</div>
      <div className="form-group">{fg('Sub-County')}{inp('death_sub_county', 'e.g. Starehe')}</div>
    </div>,

    // STEP 4 — Medical Info
    <div className="form-grid" key="s4">
      <div className="form-group form-full">{fg('Primary Cause of Death', true)}{inp('primary_cause_of_death', 'e.g. Cardiac Arrest')}</div>
      <div className="form-group form-full">{fg('Secondary Cause of Death')}{inp('secondary_cause_of_death', 'e.g. Hypertension')}</div>
      <div className="form-group">{fg('ICD-10 Code')}{inp('icd_10_code', 'e.g. I46.9')}</div>
      <div className="form-group">{fg('Manner of Death', true)}{sel('manner_of_death', ['Natural','Accident','Homicide','Suicide','Unknown','Pending'])}</div>
      <div className="form-group">{fg('Certifying Doctor', true)}{inp('certifying_doctor', 'e.g. Dr. Ochieng')}</div>
      <div className="form-group">{fg('Doctor Reg. No.')}{inp('doctor_reg_no', 'e.g. KMPDC/2020/001')}</div>
      <div className="form-group form-full">{fg('Hospital / Facility')}{inp('hospital_name', 'e.g. Nairobi Hospital')}</div>
    </div>,

    // STEP 5 — Body Delivery
    <div className="form-grid" key="s5">
      <div className="form-group">{fg('Delivered By', true)}{inp('delivered_by', 'Full name of person delivering')}</div>
      <div className="form-group">{fg('Deliverer ID No.')}{inp('deliverer_id_number', 'National ID')}</div>
      <div className="form-group">{fg('Relationship to Deceased')}{inp('deliverer_relationship', 'e.g. Son')}</div>
      <div className="form-group">{fg('Deliverer Phone')}{inp('deliverer_phone', '+254 700 000 000', 'tel')}</div>
      <div className="form-group">{fg('Delivery Date', true)}{inp('delivery_date', '', 'date')}</div>
      <div className="form-group">{fg('Delivery Time')}{inp('delivery_time', '', 'time')}</div>
      <div className="form-group">{fg('Transport Type', true)}{sel('transport_type', ['Ambulance','Private Vehicle','Police Vehicle','Hearse','Other'])}</div>
      <div className="form-group">{fg('From Location', true)}{inp('from_location', 'e.g. Kenyatta National Hospital')}</div>
      <div className="form-group form-full" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {chk('police_escort', 'Police escort present')}
      </div>
      {data.police_escort && <>
        <div className="form-group">{fg('Police Officer Name')}{inp('police_officer_name', 'e.g. Sgt. Mwangi')}</div>
        <div className="form-group">{fg('Police Station')}{inp('police_station', 'e.g. Central Police Station')}</div>
        <div className="form-group">{fg('OB Number')}{inp('ob_number', 'e.g. OB/001/2025')}</div>
      </>}
      <div className="form-group form-full">{fg('Delivery Notes')}
        <textarea className="form-textarea" placeholder="Any notes about the delivery…" value={data.delivery_notes} onChange={set('delivery_notes')} />
      </div>
    </div>,

    // STEP 6 — Body Condition
    <div className="form-grid" key="s6">
      <div className="form-group">{fg('Overall Condition', true)}{sel('overall_condition', ['Good','Fair','Poor','Decomposed'])}</div>
      <div className="form-group">{fg('Decomposition Level')}{sel('decomposition_level', ['None','Early','Moderate','Advanced','Skeletal'])}</div>
      <div className="form-group">{fg('Weight (kg)')}{inp('weight_kg', 'e.g. 70', 'number')}</div>
      <div className="form-group">{fg('Height (cm)')}{inp('height_cm', 'e.g. 175', 'number')}</div>
      <div className="form-group form-full">{fg('Distinguishing Marks')}
        <textarea className="form-textarea" placeholder="Tattoos, scars, birthmarks, prosthetics…" value={data.distinguishing_marks} onChange={set('distinguishing_marks')} />
      </div>
      <div className="form-group form-full">{fg('Injuries / Trauma Description')}
        <textarea className="form-textarea" placeholder="Describe any visible injuries or trauma…" value={data.injuries_description} onChange={set('injuries_description')} />
      </div>
      <div className="form-group form-full">{fg('Additional Notes')}
        <textarea className="form-textarea" placeholder="Any other physical observations…" value={data.condition_notes} onChange={set('condition_notes')} />
      </div>
    </div>,

    // STEP 7 — Legal, Autopsy & Special Requirements
    <div className="form-grid" key="s7">
      <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Legal & Autopsy</div>
      <div className="form-group form-full" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {chk('autopsy_required', 'Autopsy required')}
        {chk('legal_hold', 'Legal hold — body cannot be released without court order')}
      </div>
      {data.autopsy_required && <>
        <div className="form-group">{fg('Autopsy Type')}{sel('autopsy_type', ['Forensic','Clinical','Academic'])}</div>
        <div className="form-group">{fg('Police Case No.')}{inp('police_case_number', 'e.g. PC/001/2025')}</div>
        <div className="form-group">{fg('Coroner Case No.')}{inp('coroner_case_number', 'e.g. CC/001/2025')}</div>
      </>}
      {data.legal_hold && <div className="form-group form-full">{fg('Legal Hold Reason')}
        <textarea className="form-textarea" placeholder="Reason for legal hold…" value={data.legal_hold_reason} onChange={set('legal_hold_reason')} />
      </div>}
      <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 12, marginBottom: 4 }}>Special Requirements</div>
      <div className="form-group">{fg('Requirement Type')}{sel('requirement_type', ['Religious','Cultural','Medical','Security','Family Request','Other'])}</div>
      <div className="form-group">{fg('Priority')}{sel('requirement_priority', ['Low','Normal','High','Critical'])}</div>
      <div className="form-group">{fg('Religious Considerations')}{inp('religious_considerations', 'e.g. Islamic burial rites')}</div>
      <div className="form-group">{fg('Cultural Considerations')}{inp('cultural_considerations', 'e.g. Luo traditions')}</div>
      <div className="form-group form-full">{fg('Description')}
        <textarea className="form-textarea" placeholder="Describe the special requirement in detail…" value={data.requirement_description} onChange={set('requirement_description')} />
      </div>
      <div style={{ gridColumn: '1/-1', fontWeight: 700, fontSize: 13, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 12, marginBottom: 4 }}>Cold Room Assignment</div>
      <div className="form-group">{fg('Assign Cold Room')}
        <select className="form-select" value={data.cold_room} onChange={set('cold_room')}>
          <option value="auto">Auto-assign (recommended)</option>
          <option value="A">Room A</option><option value="B">Room B</option>
          <option value="C">Room C</option><option value="D">Room D</option>
        </select>
      </div>
      <div className="form-group form-full">{fg('Admission Notes')}
        <textarea className="form-textarea" placeholder="Any additional notes for this admission…" value={data.admission_notes} onChange={set('admission_notes')} />
      </div>
    </div>,

    // STEP 8 — Next of Kin
    <div className="form-grid" key="s8">
      <div className="form-group">{fg('Full Name', true)}{inp('kin_full_name', 'e.g. Grace Wanjiku')}</div>
      <div className="form-group">{fg('Relationship', true)}{sel('kin_relationship', ['Spouse','Parent','Child','Sibling','Grandparent','Grandchild','Uncle/Aunt','Nephew/Niece','Cousin','Friend','Other'])}</div>
      <div className="form-group">{fg('National ID No.')}{inp('kin_national_id', 'e.g. 12345678')}</div>
      <div className="form-group">{fg('Phone Number', true)}{inp('kin_phone', '+254 700 000 000', 'tel')}</div>
      <div className="form-group">{fg('Email Address')}{inp('kin_email', 'email@example.com', 'email')}</div>
      <div className="form-group">{fg('Authority Level')}{sel('kin_authority_level', ['Primary','Secondary','Limited'])}</div>
      <div className="form-group">{fg('Notification Preference')}{sel('kin_notification_preference', ['Phone','Email','WhatsApp','SMS'])}</div>
      <div className="form-group form-full">{fg('Address')}{inp('kin_address', 'Physical address')}</div>
      <div className="form-group form-full" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>Permissions</div>
        {chk('kin_is_primary', 'Primary contact')}
        {chk('kin_can_authorize_release', 'Can authorize body release')}
        {chk('kin_can_make_burial_decisions', 'Can make burial decisions')}
        {chk('kin_can_sign_documents', 'Can sign documents')}
      </div>
    </div>,
  ]

  return (
    <form onSubmit={handleSubmit}>
      {/* Progress stepper */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 28, overflowX: 'auto', paddingBottom: 4 }}>
        {STEPS.map((label, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none', minWidth: 0 }}>
            <button type="button" onClick={() => i < step && setStep(i)}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: i <= step ? 'pointer' : 'default', padding: 0, flexShrink: 0 }}>
              <div style={{
                width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700,
                background: i < step ? 'var(--green)' : i === step ? 'var(--accent)' : 'var(--border)',
                color: i <= step ? 'white' : 'var(--muted)',
                transition: 'all 0.2s', flexShrink: 0,
              }}>
                {i < step
                  ? <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} style={{ width: 13, height: 13 }}><polyline points="20 6 9 17 4 12"/></svg>
                  : i + 1}
              </div>
              <span style={{ fontSize: 10, color: i === step ? 'var(--accent)' : 'var(--muted)', fontWeight: i === step ? 700 : 400, whiteSpace: 'nowrap' }}>{label}</span>
            </button>
            {i < STEPS.length - 1 && (
              <div style={{ flex: 1, height: 2, background: i < step ? 'var(--green)' : 'var(--border)', margin: '0 4px', marginBottom: 18, minWidth: 8, transition: 'background 0.2s' }} />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div style={{ minHeight: 320 }}>
        {steps[step]}
      </div>

      {/* Navigation */}
      <div className="form-footer" style={{ marginTop: 24 }}>
        {step > 0 && (
          <button type="button" className="btn btn-ghost" onClick={prev}>← Back</button>
        )}
        <div style={{ flex: 1 }} />
        {step < STEPS.length - 1 ? (
          <button type="button" className="btn btn-primary" onClick={next}>
            Continue → <span style={{ fontSize: 11, opacity: 0.8 }}>({STEPS[step + 1]})</span>
          </button>
        ) : (
          <button type="submit" className="btn btn-primary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="20 6 9 17 4 12"/></svg>
            Register Admission
          </button>
        )}
      </div>
    </form>
  )
}
