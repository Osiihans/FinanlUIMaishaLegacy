import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '../../API/AuthContext'

// ── Kenya counties (all 47) ───────────────────────
const COUNTIES = [
  'Baringo','Bomet','Bungoma','Busia','Elgeyo Marakwet','Embu','Garissa',
  'Homa Bay','Isiolo','Kajiado','Kakamega','Kericho','Kiambu','Kilifi',
  'Kirinyaga','Kisii','Kisumu','Kitui','Kwale','Laikipia','Lamu','Machakos',
  'Makueni','Mandera','Marsabit','Meru','Migori','Mombasa','Murang\'a',
  'Nairobi','Nakuru','Nandi','Narok','Nyamira','Nyandarua','Nyeri',
  'Samburu','Siaya','Taita Taveta','Tana River','Tharaka Nithi','Trans Nzoia',
  'Turkana','Uasin Gishu','Vihiga','Wajir','West Pokot',
]

const FACILITY_TYPES = [
  'Private Mortuary',
  'County / Government Mortuary',
  'Hospital Mortuary',
  'Funeral Home',
  'Forensic Mortuary',
  'Religious Institution Mortuary',
  'Other',
]

const TITLES = ['Dr.', 'Mr.', 'Mrs.', 'Ms.', 'Prof.', 'Rev.']

// ── Zod schemas per step ─────────────────────────
const step1Schema = z.object({
  facility_name: z.string().min(3, 'Facility name must be at least 3 characters'),
  facility_type: z.string().min(1, 'Select a facility type'),
  county: z.string().min(1, 'Select a county'),
  sub_county: z.string().optional(),
  physical_address: z.string().min(5, 'Enter the physical address'),
  facility_phone: z.string().regex(/^\+?[\d\s\-]{9,15}$/, 'Invalid phone number'),
  license_number: z.string().optional(),
  kmpdc_number: z.string().optional(),
  capacity: z.string().optional(),
})

const step2Schema = z.object({
  owner_title: z.string().optional(),
  owner_first_name: z.string().min(1, 'Required'),
  owner_last_name: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^\+?[\d\s\-]{9,15}$/, 'Invalid phone number'),
})

const step3Schema = z.object({
  password: z.string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  confirm_password: z.string(),
  agreed: z.literal(true, { message: 'You must agree to the terms' }),
}).refine(d => d.password === d.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
})

type Step1 = z.infer<typeof step1Schema>
type Step2 = z.infer<typeof step2Schema>
type Step3 = z.infer<typeof step3Schema>

function getStrength(pw: string) {
  let s = 0
  if (pw.length >= 8) s++
  if (/[A-Z]/.test(pw)) s++
  if (/[0-9]/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return {
    score: s,
    label: ['', 'Weak', 'Fair', 'Good', 'Strong'][s],
    color: ['', 'var(--red)', 'var(--amber)', 'var(--blue)', 'var(--green)'][s],
  }
}

const STEPS = ['Facility Info', 'Owner Details', 'Security']

export default function RegisterPage() {
  const { registerFacility, isLoading, error, clearError } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [showPw, setShowPw] = useState(false)
  const [data1, setData1] = useState<Step1 | null>(null)
  const [data2, setData2] = useState<Step2 | null>(null)

  const form1 = useForm<Step1>({ resolver: zodResolver(step1Schema) })
  const form2 = useForm<Step2>({ resolver: zodResolver(step2Schema) })
  const form3 = useForm<Step3>({ resolver: zodResolver(step3Schema) })

  const pw = form3.watch('password') ?? ''
  const strength = getStrength(pw)

  const nextStep1 = form1.handleSubmit((d) => { setData1(d as unknown as Step1); setStep(1) })
  const nextStep2 = form2.handleSubmit((d) => { setData2(d as unknown as Step2); setStep(2) })

  const handleFinalSubmit = form3.handleSubmit(async ({ password }) => {
    if (!data1 || !data2) return
    clearError()
    await registerFacility({ ...data1, ...data2, password, capacity: data1.capacity ? Number(data1.capacity) : undefined })
    navigate('/dashboard', { replace: true })
  })

  const err1 = (f: keyof Step1) => form1.formState.errors[f] && (
    <span style={{ color: 'var(--red)', fontSize: 11.5, marginTop: 3, display: 'block' }}>{form1.formState.errors[f]!.message}</span>
  )
  const err2 = (f: keyof Step2) => form2.formState.errors[f] && (
    <span style={{ color: 'var(--red)', fontSize: 11.5, marginTop: 3, display: 'block' }}>{form2.formState.errors[f]!.message}</span>
  )
  const err3 = (f: keyof Step3) => form3.formState.errors[f] && (
    <span style={{ color: 'var(--red)', fontSize: 11.5, marginTop: 3, display: 'block' }}>{(form3.formState.errors[f] as { message?: string })?.message}</span>
  )

  return (
    <div className="auth-shell">
      {/* Brand panel */}
      <div className="auth-brand">
        <div className="auth-brand-logo">
          <div className="auth-brand-icon">
            <svg viewBox="0 0 24 24"><path d="M12 2L3 7v7c0 4.97 3.6 9.63 9 11 5.4-1.37 9-6.03 9-11V7L12 2z" fill="white"/></svg>
          </div>
          <div>
            <div className="auth-brand-name">Lazaro Mortuary</div>
            <div className="auth-brand-tagline">Management System</div>
          </div>
        </div>
        <h1 className="auth-brand-headline">Register your<br /><span>Facility</span></h1>
        <p className="auth-brand-sub">Set up your mortuary management system in 3 simple steps. You'll be the facility owner and can add staff after registration.</p>
        <div className="auth-features">
          {[
            'KMPDC-compliant facility registration',
            'All 47 Kenya counties supported',
            'Role-based staff access control',
            'Full audit trail & compliance',
            'Billing, SMS & document management',
          ].map(f => (
            <div key={f} className="auth-feature"><div className="auth-feature-dot" />{f}</div>
          ))}
        </div>
      </div>

      {/* Form panel */}
      <div className="auth-panel">
        <div className="auth-form-wrap" style={{ maxWidth: 500 }}>
          <div className="auth-form-title">Register your facility</div>
          <div className="auth-form-sub">Step {step + 1} of {STEPS.length} — {STEPS[step]}</div>

          {/* Progress stepper */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 28, marginTop: 4 }}>
            {STEPS.map((label, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, fontWeight: 700, flexShrink: 0,
                    background: i < step ? 'var(--green)' : i === step ? 'var(--accent)' : 'var(--border)',
                    color: i <= step ? 'white' : 'var(--muted)',
                    transition: 'all 0.3s',
                  }}>
                    {i < step ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} style={{ width: 14, height: 14 }}><polyline points="20 6 9 17 4 12"/></svg>
                    ) : i + 1}
                  </div>
                  <span style={{ fontSize: 10.5, color: i === step ? 'var(--accent)' : 'var(--muted)', fontWeight: i === step ? 600 : 400, whiteSpace: 'nowrap' }}>{label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div style={{ flex: 1, height: 2, background: i < step ? 'var(--green)' : 'var(--border)', margin: '0 6px', marginBottom: 18, transition: 'background 0.3s' }} />
                )}
              </div>
            ))}
          </div>

          {/* Global error */}
          {error && (
            <div className="auth-error" style={{ marginBottom: 16 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 16, height: 16, flexShrink: 0 }}><circle cx={12} cy={12} r={10}/><line x1={12} y1={8} x2={12} y2={12}/><line x1={12} y1={16} x2={12.01} y2={16}/></svg>
              {error}
            </div>
          )}

          {/* ── STEP 1: Facility Info ── */}
          {step === 0 && (
            <form onSubmit={nextStep1}>
              <div style={{ marginBottom: 8, fontWeight: 600, fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Facility Details</div>
              <div className="form-grid" style={{ marginBottom: 8 }}>
                <div className="form-group form-full">
                  <label className="form-label">Facility / Mortuary Name *</label>
                  <input className="form-input" placeholder="e.g. Nairobi County Mortuary" {...form1.register('facility_name')} />
                  {err1('facility_name')}
                </div>
                <div className="form-group">
                  <label className="form-label">Facility Type *</label>
                  <select className="form-select" {...form1.register('facility_type')}>
                    <option value="">Select type</option>
                    {FACILITY_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                  {err1('facility_type')}
                </div>
                <div className="form-group">
                  <label className="form-label">Body Capacity</label>
                  <input className="form-input" type="number" min={1} max={500} placeholder="e.g. 50" {...form1.register('capacity')} />
                  {err1('capacity')}
                </div>
                <div className="form-group">
                  <label className="form-label">County *</label>
                  <select className="form-select" {...form1.register('county')}>
                    <option value="">Select county</option>
                    {COUNTIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                  {err1('county')}
                </div>
                <div className="form-group">
                  <label className="form-label">Sub-County</label>
                  <input className="form-input" placeholder="e.g. Westlands" {...form1.register('sub_county')} />
                </div>
                <div className="form-group form-full">
                  <label className="form-label">Physical Address *</label>
                  <input className="form-input" placeholder="e.g. Kenyatta Avenue, Nairobi" {...form1.register('physical_address')} />
                  {err1('physical_address')}
                </div>
                <div className="form-group">
                  <label className="form-label">Facility Phone *</label>
                  <input className="form-input" type="tel" placeholder="+254 20 000 0000" {...form1.register('facility_phone')} />
                  {err1('facility_phone')}
                </div>
              </div>

              <div style={{ marginBottom: 8, fontWeight: 600, fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 16 }}>Licensing (Optional)</div>
              <div className="form-grid" style={{ marginBottom: 20 }}>
                <div className="form-group">
                  <label className="form-label">KMPDC Licence No.</label>
                  <input className="form-input" placeholder="e.g. KMPDC/FH/2025/001" {...form1.register('kmpdc_number')} />
                  <span style={{ fontSize: 11, color: 'var(--muted)', marginTop: 3, display: 'block' }}>Kenya Medical Practitioners & Dentists Council</span>
                </div>
                <div className="form-group">
                  <label className="form-label">County Health Licence No.</label>
                  <input className="form-input" placeholder="e.g. NBI/H/2025/1234" {...form1.register('license_number')} />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', height: 46, fontSize: '0.95rem' }}>
                Continue — Owner Details →
              </button>
            </form>
          )}

          {/* ── STEP 2: Owner Details ── */}
          {step === 1 && (
            <form onSubmit={nextStep2}>
              <div style={{ marginBottom: 8, fontWeight: 600, fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Owner / Administrator</div>
              <div className="form-grid" style={{ marginBottom: 20 }}>
                <div className="form-group" style={{ gridColumn: 'span 1' }}>
                  <label className="form-label">Title</label>
                  <select className="form-select" {...form2.register('owner_title')}>
                    <option value="">—</option>
                    {TITLES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">First Name *</label>
                  <input className="form-input" placeholder="First name" {...form2.register('owner_first_name')} />
                  {err2('owner_first_name')}
                </div>
                <div className="form-group form-full">
                  <label className="form-label">Last Name *</label>
                  <input className="form-input" placeholder="Last name" {...form2.register('owner_last_name')} />
                  {err2('owner_last_name')}
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input className="form-input" type="email" autoComplete="email" placeholder="you@facility.com" {...form2.register('email')} />
                  {err2('email')}
                </div>
                <div className="form-group">
                  <label className="form-label">Personal Phone *</label>
                  <input className="form-input" type="tel" placeholder="+254 700 000 000" {...form2.register('phone')} />
                  {err2('phone')}
                </div>
              </div>

              <div style={{ background: 'var(--light)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '12px 14px', fontSize: 12.5, color: 'var(--muted)', marginBottom: 20 }}>
                <strong style={{ color: 'var(--text)' }}>You will be the facility owner.</strong> You can add staff members, assign roles, and manage all system settings after registration.
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-ghost" style={{ flex: 1, height: 46 }} onClick={() => setStep(0)}>← Back</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2, height: 46, fontSize: '0.95rem' }}>Continue — Security →</button>
              </div>
            </form>
          )}

          {/* ── STEP 3: Password & Terms ── */}
          {step === 2 && (
            <form onSubmit={handleFinalSubmit}>
              <div style={{ marginBottom: 8, fontWeight: 600, fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Set Your Password</div>
              <div className="form-grid" style={{ marginBottom: 20 }}>
                <div className="form-group form-full">
                  <label className="form-label">Password *</label>
                  <div className="password-wrap">
                    <input className="form-input" type={showPw ? 'text' : 'password'} autoComplete="new-password" placeholder="Min. 8 chars, 1 uppercase, 1 number" {...form3.register('password')} />
                    <button type="button" className="password-toggle" onClick={() => setShowPw(p => !p)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        {showPw
                          ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1={1} y1={1} x2={23} y2={23}/></>
                          : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx={12} cy={12} r={3}/></>}
                      </svg>
                    </button>
                  </div>
                  {pw && (
                    <div style={{ marginTop: 6 }}>
                      <div style={{ height: 4, borderRadius: 2, background: 'var(--border)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${strength.score * 25}%`, background: strength.color, borderRadius: 2, transition: 'all 0.3s' }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                        <span style={{ fontSize: 11, color: strength.color, fontWeight: 600 }}>{strength.label}</span>
                        <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                          {[/[A-Z]/.test(pw) && '✓ Uppercase', /[0-9]/.test(pw) && '✓ Number', /[^A-Za-z0-9]/.test(pw) && '✓ Symbol'].filter(Boolean).join(' · ')}
                        </span>
                      </div>
                    </div>
                  )}
                  {err3('password')}
                </div>
                <div className="form-group form-full">
                  <label className="form-label">Confirm Password *</label>
                  <input className="form-input" type={showPw ? 'text' : 'password'} autoComplete="new-password" placeholder="Repeat password" {...form3.register('confirm_password')} />
                  {err3('confirm_password')}
                </div>
              </div>

              {/* Summary card */}
              {data1 && data2 && (
                <div style={{ background: 'var(--light)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '14px 16px', marginBottom: 20, fontSize: 13 }}>
                  <div style={{ fontWeight: 600, marginBottom: 8 }}>Registration Summary</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 16px', color: 'var(--muted)' }}>
                    <div><span style={{ color: 'var(--text)' }}>{data1.facility_name}</span></div>
                    <div><span style={{ color: 'var(--text)' }}>{data1.facility_type}</span></div>
                    <div>{data1.county} County</div>
                    <div>{data1.physical_address}</div>
                    <div><span style={{ color: 'var(--text)' }}>{data2.owner_title} {data2.owner_first_name} {data2.owner_last_name}</span></div>
                    <div>{data2.email}</div>
                  </div>
                  <button type="button" style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: 12, cursor: 'pointer', marginTop: 6, padding: 0 }} onClick={() => setStep(0)}>Edit details</button>
                </div>
              )}

              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: '0.875rem', cursor: 'pointer', marginBottom: 20 }}>
                <input type="checkbox" {...form3.register('agreed')} style={{ accentColor: 'var(--accent)', marginTop: 2, flexShrink: 0 }} />
                <span style={{ color: 'var(--muted)', lineHeight: 1.5 }}>
                  I agree to the <a href="#" style={{ color: 'var(--accent)' }}>Terms of Service</a> and confirm I am authorised to register this facility under Kenya's Health Act and KMPDC regulations.
                </span>
              </label>
              {err3('agreed')}

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-ghost" style={{ flex: 1, height: 46 }} onClick={() => setStep(1)}>← Back</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2, height: 46, fontSize: '0.95rem' }} disabled={isLoading}>
                  {isLoading
                    ? <><span className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Creating account…</>
                    : 'Register Facility'}
                </button>
              </div>
            </form>
          )}

          <div className="auth-footer-link" style={{ marginTop: 20 }}>
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
