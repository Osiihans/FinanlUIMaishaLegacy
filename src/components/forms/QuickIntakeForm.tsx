import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'

const schema = z.object({
  first_name: z.string().min(1, 'Required'),
  last_name: z.string().min(1, 'Required'),
  middle_name: z.string().optional(),
  gender: z.enum(['Male', 'Female', 'Other', 'Unknown'], { message: 'Required' }),
  date_of_death: z.string().min(1, 'Required'),
  time_of_death: z.string().optional(),
  manner_of_death: z.enum(['Natural', 'Accident', 'Homicide', 'Suicide', 'Unknown', 'Pending'], { message: 'Required' }),
  place_of_death: z.string().optional(),
  kin_name: z.string().min(1, 'Required'),
  kin_relationship: z.string().optional(),
  kin_phone: z.string().regex(/^\+?[\d\s\-]{9,15}$/, 'Invalid phone number'),
  cold_room: z.string(),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props { onSuccess?: () => void }

export default function QuickIntakeForm({ onSuccess }: Props) {
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { cold_room: 'auto' },
  })

  const onSubmit = async (_data: FormData) => {
    // TODO: call API with _data
    onSuccess?.()
    navigate('/case-tracker')
  }

  const err = (field: keyof FormData) => errors[field] && (
    <span style={{ color: 'var(--red)', fontSize: 11.5, marginTop: 3, display: 'block' }}>{errors[field]!.message}</span>
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">First Name *</label>
          <input className="form-input" placeholder="First name" {...register('first_name')} />
          {err('first_name')}
        </div>
        <div className="form-group">
          <label className="form-label">Last Name *</label>
          <input className="form-input" placeholder="Last name" {...register('last_name')} />
          {err('last_name')}
        </div>
        <div className="form-group">
          <label className="form-label">Middle Name</label>
          <input className="form-input" placeholder="Middle name" {...register('middle_name')} />
        </div>
        <div className="form-group">
          <label className="form-label">Gender *</label>
          <select className="form-select" {...register('gender')}>
            <option value="">Select gender</option>
            <option>Male</option><option>Female</option><option>Other</option><option>Unknown</option>
          </select>
          {err('gender')}
        </div>
        <div className="form-group">
          <label className="form-label">Date of Death *</label>
          <input className="form-input" type="date" {...register('date_of_death')} />
          {err('date_of_death')}
        </div>
        <div className="form-group">
          <label className="form-label">Time of Death</label>
          <input className="form-input" type="time" {...register('time_of_death')} />
        </div>
        <div className="form-group">
          <label className="form-label">Manner of Death *</label>
          <select className="form-select" {...register('manner_of_death')}>
            <option value="">Select</option>
            <option>Natural</option><option>Accident</option><option>Homicide</option>
            <option>Suicide</option><option>Unknown</option><option>Pending</option>
          </select>
          {err('manner_of_death')}
        </div>
        <div className="form-group">
          <label className="form-label">Place of Death</label>
          <input className="form-input" placeholder="Hospital, home, etc." {...register('place_of_death')} />
        </div>
        <div className="form-group">
          <label className="form-label">Next of Kin Name *</label>
          <input className="form-input" placeholder="Full name" {...register('kin_name')} />
          {err('kin_name')}
        </div>
        <div className="form-group">
          <label className="form-label">Relationship</label>
          <select className="form-select" {...register('kin_relationship')}>
            <option value="">Select</option>
            <option>Spouse</option><option>Parent</option><option>Child</option>
            <option>Sibling</option><option>Grandparent</option><option>Other</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Contact Phone *</label>
          <input className="form-input" type="tel" placeholder="+254 700 000 000" {...register('kin_phone')} />
          {err('kin_phone')}
        </div>
        <div className="form-group">
          <label className="form-label">Assign Cold Room</label>
          <select className="form-select" {...register('cold_room')}>
            <option value="auto">Auto-assign (recommended)</option>
            <option value="A">Room A</option><option value="B">Room B</option>
            <option value="C">Room C</option><option value="D">Room D</option>
          </select>
        </div>
        <div className="form-group form-full">
          <label className="form-label">Admission Notes</label>
          <textarea className="form-textarea" placeholder="Initial condition, documents received, special requirements…" {...register('notes')} />
        </div>
      </div>
      <div className="form-footer">
        <button type="button" className="btn btn-ghost" onClick={onSuccess}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="20 6 9 17 4 12"/></svg>
          Register Admission
        </button>
      </div>
    </form>
  )
}
