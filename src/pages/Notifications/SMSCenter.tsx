import { usePermissions } from '../../hooks/usePermissions'
import { useState, useEffect } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { useSMS, type MessageChannel } from '../../hooks/useSMS'
import { sampleCases, getFullName } from '../../data/sampleData'

const TEMPLATES = [
  { label: 'Admission Notice', fn: (kinName: string, deceasedName: string, caseNum: string) => `Dear ${kinName}, we confirm that ${deceasedName} (Case: ${caseNum}) has been admitted to our facility. We will keep you updated.` },
  { label: 'Ready for Release', fn: (kinName: string, deceasedName: string) => `Dear ${kinName}, ${deceasedName} is now ready for release. Please visit with your ID and authorization documents.` },
  { label: 'Invoice Reminder', fn: (kinName: string) => `Dear ${kinName}, you have an outstanding invoice due. Please contact us to arrange payment.` },
  { label: 'Status Update', fn: (kinName: string, deceasedName: string) => `Dear ${kinName}, there is an update regarding ${deceasedName}. Please contact us for details.` },
]

const allKin = sampleCases.flatMap(c => c.next_of_keen_info.map(k => ({ ...k, caseName: getFullName(c), caseNumber: c.case_number })))

const WA_ICON = (
  <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 15, height: 15 }}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
)

export default function SMSCenter() {
  const { send, getLog } = useSMS()
  const { isFull } = usePermissions()
  const [log, setLog] = useState(getLog())
  const [form, setForm] = useState({ kinId: '', message: '', channel: 'SMS' as MessageChannel })
  const [sending, setSending] = useState(false)
  const [logFilter, setLogFilter] = useState<'All' | MessageChannel>('All')

  useEffect(() => { setLog(getLog()) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const selectedKin = allKin.find(k => k.id === form.kinId)

  const applyTemplate = (t: typeof TEMPLATES[0]) => {
    if (!selectedKin) return
    setForm(p => ({ ...p, message: t.fn(selectedKin.full_name, selectedKin.caseName, selectedKin.caseNumber) }))
  }

  const handleSend = async () => {
    if (!selectedKin || !form.message.trim()) return
    setSending(true)
    await send(selectedKin.phone_number, selectedKin.full_name, form.message, form.channel)
    setLog(getLog())
    setForm(p => ({ ...p, message: '' }))
    setSending(false)
  }

  const today = new Date().toDateString()
  const sentToday = log.filter(l => new Date(l.timestamp).toDateString() === today).length
  const smsSent = log.filter(l => l.channel === 'SMS').length
  const waSent = log.filter(l => l.channel === 'WhatsApp').length

  const filteredLog = logFilter === 'All' ? log : log.filter(l => l.channel === logFilter)

  return (
    <>
      <PageHeader
        title="Communications Center"
        subtitle="Send SMS and WhatsApp messages to families and track history"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Communications' }]}
      />

      <div className="stats-grid mb-20" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
        <StatCard label="Sent Today" value={sentToday} color="green" onClick={() => setLogFilter('All')} />
        <StatCard label="SMS Sent" value={smsSent} color="blue" onClick={() => setLogFilter('SMS')} />
        <StatCard label="WhatsApp Sent" value={waSent} color="teal" onClick={() => setLogFilter('WhatsApp')} />
        <StatCard label="Contacts" value={allKin.length} color="purple" onClick={() => setLogFilter('All')} />
      </div>

      <div className="grid-2 mb-20">
        {/* Compose */}
        <div className="card">
          <div className="card-header"><div className="card-title">Compose Message</div></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Channel toggle */}
            <div className="form-group">
              <label className="form-label">Send Via *</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {(['SMS', 'WhatsApp'] as MessageChannel[]).map(ch => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setForm(p => ({ ...p, channel: ch }))}
                    style={{
                      flex: 1, height: 40, borderRadius: 'var(--radius-sm)', border: '2px solid',
                      borderColor: form.channel === ch ? (ch === 'WhatsApp' ? '#25d366' : 'var(--accent)') : 'var(--border)',
                      background: form.channel === ch ? (ch === 'WhatsApp' ? '#f0fdf4' : 'var(--accent-dim)') : 'var(--light)',
                      color: form.channel === ch ? (ch === 'WhatsApp' ? '#15803d' : 'var(--accent)') : 'var(--muted)',
                      fontWeight: 600, fontSize: 13.5, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                      transition: 'all 0.15s',
                    }}
                  >
                    {ch === 'WhatsApp' ? WA_ICON : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 15, height: 15 }}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    )}
                    {ch}
                  </button>
                ))}
              </div>
              {form.channel === 'WhatsApp' && !import.meta.env.VITE_WA_TOKEN && (
                <div style={{ fontSize: 11.5, color: 'var(--amber)', marginTop: 5 }}>
                  ⚠ WhatsApp API not configured — will open wa.me link instead
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Recipient *</label>
              <select className="form-select" value={form.kinId} onChange={e => setForm(p => ({ ...p, kinId: e.target.value }))}>
                <option value="">Select family contact…</option>
                {allKin.map(k => <option key={k.id} value={k.id}>{k.full_name} — {k.caseNumber} ({k.phone_number})</option>)}
              </select>
            </div>

            <div>
              <div className="form-label" style={{ marginBottom: 8 }}>Quick Templates</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {TEMPLATES.map(t => (
                  <button key={t.label} className="btn btn-ghost btn-sm" onClick={() => applyTemplate(t)} disabled={!selectedKin}>{t.label}</button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Message *</label>
              <textarea className="form-textarea" style={{ minHeight: 100 }} placeholder="Type your message…" value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} />
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>{form.message.length} characters</div>
            </div>

            {selectedKin && (
              <div style={{ background: 'var(--light)', borderRadius: 'var(--radius-sm)', padding: '10px 12px', fontSize: 12.5 }}>
                <div style={{ fontWeight: 600 }}>{selectedKin.full_name}</div>
                <div style={{ color: 'var(--muted)' }}>{selectedKin.phone_number} · {selectedKin.caseNumber}</div>
              </div>
            )}

            {isFull('notifications') && <button
              className="btn btn-primary"
              onClick={handleSend}
              disabled={!selectedKin || !form.message.trim() || sending}
              style={{ background: form.channel === 'WhatsApp' ? 'linear-gradient(135deg,#25d366,#128c7e)' : undefined }}
            >
              {sending ? <><span className="loading-spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Sending…</> : (
                form.channel === 'WhatsApp'
                  ? <>{WA_ICON} Send WhatsApp</>
                  : <><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 15, height: 15 }}><line x1={22} y1={2} x2={11} y2={13}/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Send SMS</>
              )}
            </button>}
          </div>
        </div>

        {/* Log */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Message History</div>
              <div className="card-sub">{log.length} total messages</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['All', 'SMS', 'WhatsApp'] as const).map(f => (
                <button key={f} className={`btn btn-sm ${logFilter === f ? 'btn-secondary' : 'btn-ghost'}`} onClick={() => setLogFilter(f)}>{f}</button>
              ))}
            </div>
          </div>
          <div style={{ maxHeight: 460, overflowY: 'auto' }}>
            {filteredLog.length === 0 ? (
              <div className="empty-state" style={{ padding: 40 }}>
                <div className="empty-title">No messages yet</div>
                <div className="empty-sub">Sent messages will appear here</div>
              </div>
            ) : filteredLog.map(l => (
              <div key={l.id} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{l.name}</span>
                      <span className={`badge ${l.channel === 'WhatsApp' ? 'badge-green' : 'badge-blue'}`} style={{ fontSize: 10.5 }}>
                        {l.channel === 'WhatsApp' ? WA_ICON : null}{l.channel}
                      </span>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 4 }}>{l.to}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text)', lineHeight: 1.4 }}>{l.message}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <span className={`badge ${l.status === 'sent' ? 'badge-green' : 'badge-red'}`}>{l.status}</span>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{new Date(l.timestamp).toLocaleString()}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
