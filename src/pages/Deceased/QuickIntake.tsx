import PageHeader from '../../components/ui/PageHeader'
import FullIntakeForm from '../../components/forms/FullIntakeForm'
import { useNavigate } from 'react-router-dom'

const checklist = [
  'Identity documents collected (ID/Passport)',
  'Next of kin contact verified',
  'Death certificate / notification received',
  'Body condition documented',
  'Cold room slot assigned',
  'Admission fee / deposit collected',
  'Police abstract (if applicable)',
]

export default function QuickIntake() {
  const navigate = useNavigate()
  return (
    <>
      <PageHeader
        title="Full Intake Registration"
        subtitle="Complete deceased registration — all sections required"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'New Admission' }]}
      />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20, alignItems: 'start' }}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">New Deceased Registration</div>
              <div className="card-sub">Complete all 8 sections — use the stepper to navigate</div>
            </div>
            <span className="badge badge-red" style={{ flexShrink: 0 }}>
              <svg style={{ width: 8, height: 8, fill: 'var(--red)', borderRadius: '50%' }} viewBox="0 0 8 8"><circle cx={4} cy={4} r={4}/></svg>
              Urgent workflow
            </span>
          </div>
          <div className="card-body">
            <FullIntakeForm onSuccess={() => navigate('/case-tracker')} />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-header"><div className="card-title">Admission Checklist</div></div>
            <div className="card-body" style={{ paddingTop: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {checklist.map((item, i) => (
                  <label key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer', fontSize: 13 }}>
                    <input type="checkbox" style={{ marginTop: 2, accentColor: 'var(--accent)', flexShrink: 0 }} />
                    <span style={{ lineHeight: 1.4 }}>{item}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">Priority Guide</div></div>
            <div className="card-body" style={{ paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { label: 'Urgent', desc: 'Homicide / police case / decomposed', color: 'var(--red)', bg: '#fee2e2' },
                { label: 'High', desc: 'Infectious disease / foreign national', color: 'var(--amber)', bg: '#fef3c7' },
                { label: 'Normal', desc: 'Standard admission', color: 'var(--green)', bg: '#dcfce7' },
              ].map(p => (
                <div key={p.label} style={{ padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: p.bg, borderLeft: `3px solid ${p.color}` }}>
                  <div style={{ fontWeight: 700, fontSize: 12.5, color: p.color }}>{p.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{p.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

