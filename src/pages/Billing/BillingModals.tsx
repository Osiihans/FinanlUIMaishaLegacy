import { useState } from 'react'
import { Document, Page, Text, View, StyleSheet, PDFDownloadLink } from '@react-pdf/renderer'
import { InvoiceStatusBadge } from '../../components/ui/Badge'
import { useToast } from '../../hooks/useToast'
import { sampleCases } from '../../data/sampleData'
import type { Invoice, InsuranceClaim, PaymentPlan } from '../../types'
import type { useFinance } from '../../hooks/useFinance'

type Finance = ReturnType<typeof useFinance>

// ── Invoice PDF ───────────────────────────────────
const pdfStyles = StyleSheet.create({
  page: { padding: 40, fontFamily: 'Helvetica', fontSize: 11, color: '#111' },
  title: { fontSize: 22, fontFamily: 'Helvetica-Bold', marginBottom: 4 },
  sub: { color: '#6b7280', fontSize: 10, marginBottom: 20 },
  th: { fontFamily: 'Helvetica-Bold', fontSize: 9, textTransform: 'uppercase', color: '#6b7280' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#e8ecf0' },
  total: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, width: 220 },
  grandTotal: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderTopWidth: 2, borderTopColor: '#111', marginTop: 4, width: 220 },
  footer: { marginTop: 32, color: '#9ca3af', fontSize: 9 },
})

function InvoicePDF({ inv }: { inv: Invoice }) {
  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.title}>INVOICE</Text>
        <Text style={pdfStyles.sub}>{inv.invoice_number} · Issued: {inv.invoice_date} · Due: {inv.due_date}</Text>
        <View style={{ marginBottom: 16 }}>
          <Text style={{ fontFamily: 'Helvetica-Bold', marginBottom: 4 }}>Bill To</Text>
          <Text>{inv.family_name}</Text>
          <Text style={{ color: '#6b7280' }}>Case: {inv.case_number || '—'}</Text>
        </View>
        <View style={{ marginBottom: 16 }}>
          <View style={[pdfStyles.row, { borderBottomWidth: 2, borderBottomColor: '#111' }]}>
            <Text style={[pdfStyles.th, { flex: 3 }]}>Description</Text>
            <Text style={[pdfStyles.th, { flex: 1, textAlign: 'right' }]}>Qty</Text>
            <Text style={[pdfStyles.th, { flex: 2, textAlign: 'right' }]}>Total</Text>
          </View>
          {inv.line_items?.length ? inv.line_items.map((l, i) => (
            <View key={i} style={pdfStyles.row}>
              <Text style={{ flex: 3 }}>{l.service_name}</Text>
              <Text style={{ flex: 1, textAlign: 'right' }}>{l.quantity}</Text>
              <Text style={{ flex: 2, textAlign: 'right' }}>KES {l.total.toLocaleString()}</Text>
            </View>
          )) : (
            <View style={pdfStyles.row}>
              <Text style={{ flex: 3 }}>Services rendered</Text>
              <Text style={{ flex: 2, textAlign: 'right' }}>KES {inv.total_amount.toLocaleString()}</Text>
            </View>
          )}
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <View style={pdfStyles.total}><Text style={{ color: '#6b7280' }}>Subtotal</Text><Text>KES {inv.subtotal.toLocaleString()}</Text></View>
          <View style={pdfStyles.total}><Text style={{ color: '#6b7280' }}>Paid</Text><Text style={{ color: '#15803d' }}>KES {inv.paid_amount.toLocaleString()}</Text></View>
          <View style={pdfStyles.grandTotal}>
            <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 13 }}>Balance Due</Text>
            <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 13, color: inv.balance > 0 ? '#ef4444' : '#15803d' }}>KES {inv.balance.toLocaleString()}</Text>
          </View>
        </View>
        <Text style={pdfStyles.footer}>Thank you for your business. Please make payment by {inv.due_date}. — Lazaro Mortuary</Text>
      </Page>
    </Document>
  )
}

// ── Create Invoice Modal ──────────────────────────
export function CreateInvoiceModal({ onClose, finance }: { onClose: () => void; finance: Finance }) {
  const { showToast } = useToast()
  const [lines, setLines] = useState([{ service: '', qty: 1, price: 0 }])
  const [form, setForm] = useState({ case_id: '', family_name: '', invoice_date: new Date().toISOString().split('T')[0], due_date: '', notes: '' })

  const total = lines.reduce((s, l) => s + l.qty * l.price, 0)

  const addLine = () => setLines(p => [...p, { service: '', qty: 1, price: 0 }])
  const setLine = (i: number, k: string, v: string | number) => setLines(p => p.map((l, idx) => idx === i ? { ...l, [k]: v } : l))
  const removeLine = (i: number) => setLines(p => p.filter((_, idx) => idx !== i))

  const handleSubmit = (draft = false) => {
    if (!form.family_name) { showToast('Family name is required', 'error'); return }
    const num = 'INV-' + Date.now().toString().slice(-6)
    finance.addInvoice({
      invoice_number: num,
      personal_info_id: form.case_id,
      case_number: sampleCases.find(c => c.id === form.case_id)?.case_number ?? '',
      family_name: form.family_name,
      invoice_date: form.invoice_date,
      due_date: form.due_date || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      status: draft ? 'Draft' : 'Sent',
      subtotal: total,
      tax_total: 0,
      discount: 0,
      total_amount: total,
      paid_amount: 0,
      balance: total,
      notes: form.notes,
      line_items: lines.map((l, i) => ({ id: 'li' + i, invoice_id: '', service_item_id: '', service_name: l.service, quantity: l.qty, unit_price: l.price, tax_rate: 0, tax_amount: 0, total: l.qty * l.price })),
      created_by: 'Current User',
    })
    showToast(draft ? 'Invoice saved as draft' : 'Invoice created and sent', 'success')
    onClose()
  }

  return (
    <div>
      <div className="form-grid" style={{ marginBottom: 16 }}>
        <div className="form-group">
          <label className="form-label">Linked Case</label>
          <select className="form-select" value={form.case_id} onChange={e => setForm(p => ({ ...p, case_id: e.target.value }))}>
            <option value="">No case linked</option>
            {sampleCases.map(c => <option key={c.id} value={c.id}>{c.case_number} — {c.first_name} {c.last_name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Family / Client Name *</label>
          <input className="form-input" placeholder="Billing name" value={form.family_name} onChange={e => setForm(p => ({ ...p, family_name: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Invoice Date</label>
          <input className="form-input" type="date" value={form.invoice_date} onChange={e => setForm(p => ({ ...p, invoice_date: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Due Date</label>
          <input className="form-input" type="date" value={form.due_date} onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))} />
        </div>
      </div>

      {/* Line items */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 10 }}>Services / Line Items</div>
        {lines.map((l, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 110px 36px', gap: 8, marginBottom: 8, alignItems: 'center' }}>
            <input className="form-input" placeholder="Service description" value={l.service} onChange={e => setLine(i, 'service', e.target.value)} />
            <input className="form-input" type="number" min={1} placeholder="Qty" value={l.qty} onChange={e => setLine(i, 'qty', Number(e.target.value))} />
            <input className="form-input" type="number" min={0} placeholder="Price (KES)" value={l.price || ''} onChange={e => setLine(i, 'price', Number(e.target.value))} />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeLine(i)} style={{ padding: '0 8px', color: 'var(--red)' }}>✕</button>
          </div>
        ))}
        <button type="button" className="btn btn-ghost btn-sm" onClick={addLine}>+ Add line</button>
      </div>

      {/* Total */}
      <div style={{ background: 'var(--light)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 600 }}>Total</span>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--accent)' }}>KES {total.toLocaleString()}</span>
      </div>

      <div className="form-group" style={{ marginBottom: 16 }}>
        <label className="form-label">Notes</label>
        <textarea className="form-textarea" placeholder="Payment instructions, notes…" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
      </div>

      <div className="modal-footer">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-secondary" onClick={() => handleSubmit(true)}>Save Draft</button>
        <button className="btn btn-primary" onClick={() => handleSubmit(false)}>Create Invoice</button>
      </div>
    </div>
  )
}

// ── Record Payment Modal ──────────────────────────
export function RecordPaymentModal({ invoice, onClose, finance }: { invoice: Invoice; onClose: () => void; finance: Finance }) {
  const { showToast } = useToast()
  const [form, setForm] = useState({ amount: invoice.balance, method: 'MPesa' as const, reference: '', date: new Date().toISOString().split('T')[0] })

  const handleSubmit = () => {
    if (form.amount <= 0) { showToast('Enter a valid amount', 'error'); return }
    finance.recordPayment({
      invoice_id: invoice.id,
      invoice_number: invoice.invoice_number,
      case_number: invoice.case_number,
      amount: form.amount,
      payment_date: form.date,
      payment_method: form.method,
      reference_number: form.reference,
      received_by: 'Current User',
      receipt_number: 'RCP-' + Date.now().toString().slice(-6),
    })
    showToast(`KES ${form.amount.toLocaleString()} recorded`, 'success')
    onClose()
  }

  return (
    <div>
      <div style={{ background: 'var(--light)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginBottom: 20 }}>
        <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{invoice.invoice_number} · {invoice.family_name}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
          <span>Total: <strong>KES {invoice.total_amount.toLocaleString()}</strong></span>
          <span>Balance: <strong style={{ color: 'var(--red)' }}>KES {invoice.balance.toLocaleString()}</strong></span>
        </div>
      </div>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Amount (KES) *</label>
          <input className="form-input" type="number" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: Number(e.target.value) }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Payment Date</label>
          <input className="form-input" type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Payment Method</label>
          <select className="form-select" value={form.method} onChange={e => setForm(p => ({ ...p, method: e.target.value as typeof form.method }))}>
            <option>Cash</option><option>MPesa</option><option>Bank Transfer</option><option>Cheque</option><option>Insurance</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Reference / Transaction #</label>
          <input className="form-input" placeholder="e.g. MPesa code" value={form.reference} onChange={e => setForm(p => ({ ...p, reference: e.target.value }))} />
        </div>
      </div>
      <div className="modal-footer">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSubmit}>Record Payment</button>
      </div>
    </div>
  )
}

// ── Submit Insurance Claim Modal ──────────────────
export function ClaimModal({ onClose, finance }: { onClose: () => void; finance: Finance }) {
  const { showToast } = useToast()
  const [form, setForm] = useState({ case_number: '', provider: '', policy_number: '', claim_amount: 0, notes: '' })

  const handleSubmit = () => {
    if (!form.provider || !form.claim_amount) { showToast('Fill in required fields', 'error'); return }
    finance.addClaim({
      claim_number: 'CLM-' + Date.now().toString().slice(-6),
      personal_info_id: '',
      case_number: form.case_number,
      provider: form.provider,
      policy_number: form.policy_number,
      claim_amount: form.claim_amount,
      status: 'Submitted',
      submitted_date: new Date().toISOString().split('T')[0],
      notes: form.notes,
    })
    showToast('Insurance claim submitted', 'success')
    onClose()
  }

  return (
    <div className="form-grid">
      <div className="form-group form-full">
        <label className="form-label">Linked Case</label>
        <select className="form-select" value={form.case_number} onChange={e => setForm(p => ({ ...p, case_number: e.target.value }))}>
          <option value="">Select case (optional)</option>
          {sampleCases.map(c => <option key={c.id} value={c.case_number}>{c.case_number} — {c.first_name} {c.last_name}</option>)}
        </select>
      </div>
      <div className="form-group"><label className="form-label">Insurance Provider *</label><input className="form-input" placeholder="e.g. Jubilee Insurance" value={form.provider} onChange={e => setForm(p => ({ ...p, provider: e.target.value }))} /></div>
      <div className="form-group"><label className="form-label">Policy Number</label><input className="form-input" placeholder="POL-XXXXXXXX" value={form.policy_number} onChange={e => setForm(p => ({ ...p, policy_number: e.target.value }))} /></div>
      <div className="form-group form-full"><label className="form-label">Claim Amount (KES) *</label><input className="form-input" type="number" value={form.claim_amount || ''} onChange={e => setForm(p => ({ ...p, claim_amount: Number(e.target.value) }))} /></div>
      <div className="form-group form-full"><label className="form-label">Description / Notes</label><textarea className="form-textarea" placeholder="Services being claimed…" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} /></div>
      <div className="form-footer form-full">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSubmit}>Submit Claim</button>
      </div>
    </div>
  )
}

// ── Create Payment Plan Modal ─────────────────────
export function PaymentPlanModal({ onClose, finance }: { onClose: () => void; finance: Finance }) {
  const { showToast } = useToast()
  const [form, setForm] = useState({ invoice_id: '', family_name: '', total_amount: 0, down_payment: 0, installments: 3, frequency: 'Monthly' as const, start_date: new Date().toISOString().split('T')[0] })

  const remaining = form.total_amount - form.down_payment
  const perInstalment = form.installments > 0 ? Math.ceil(remaining / form.installments) : 0

  const handleSubmit = () => {
    if (!form.family_name || form.total_amount <= 0) { showToast('Fill in required fields', 'error'); return }
    const installments = Array.from({ length: form.installments }, (_, i) => {
      const d = new Date(form.start_date)
      d.setMonth(d.getMonth() + i)
      return { id: 'pi' + Date.now() + i, plan_id: '', due_date: d.toISOString().split('T')[0], amount: i === form.installments - 1 ? remaining - perInstalment * (form.installments - 1) : perInstalment, status: 'Pending' as const }
    })
    finance.addPlan({
      invoice_id: form.invoice_id,
      case_number: finance.invoices.find(i => i.id === form.invoice_id)?.case_number ?? '',
      family_name: form.family_name,
      total_amount: form.total_amount,
      down_payment: form.down_payment,
      remaining_amount: remaining,
      number_of_installments: form.installments,
      installment_amount: perInstalment,
      start_date: form.start_date,
      frequency: form.frequency,
      status: 'Active',
      installments,
    })
    showToast('Payment plan created', 'success')
    onClose()
  }

  return (
    <div className="form-grid">
      <div className="form-group form-full">
        <label className="form-label">Linked Invoice</label>
        <select className="form-select" value={form.invoice_id} onChange={e => { const inv = finance.invoices.find(i => i.id === e.target.value); setForm(p => ({ ...p, invoice_id: e.target.value, family_name: inv?.family_name ?? p.family_name, total_amount: inv?.balance ?? p.total_amount })) }}>
          <option value="">Select invoice (optional)</option>
          {finance.invoices.filter(i => i.balance > 0).map(i => <option key={i.id} value={i.id}>{i.invoice_number} — {i.family_name} (KES {i.balance.toLocaleString()} balance)</option>)}
        </select>
      </div>
      <div className="form-group"><label className="form-label">Family / Client *</label><input className="form-input" value={form.family_name} onChange={e => setForm(p => ({ ...p, family_name: e.target.value }))} /></div>
      <div className="form-group"><label className="form-label">Total Amount (KES) *</label><input className="form-input" type="number" value={form.total_amount || ''} onChange={e => setForm(p => ({ ...p, total_amount: Number(e.target.value) }))} /></div>
      <div className="form-group"><label className="form-label">Down Payment (KES)</label><input className="form-input" type="number" value={form.down_payment || ''} onChange={e => setForm(p => ({ ...p, down_payment: Number(e.target.value) }))} /></div>
      <div className="form-group"><label className="form-label">Number of Instalments</label><input className="form-input" type="number" min={1} max={24} value={form.installments} onChange={e => setForm(p => ({ ...p, installments: Number(e.target.value) }))} /></div>
      <div className="form-group"><label className="form-label">Frequency</label><select className="form-select" value={form.frequency} onChange={e => setForm(p => ({ ...p, frequency: e.target.value as typeof form.frequency }))}><option>Weekly</option><option>Bi-Weekly</option><option>Monthly</option></select></div>
      <div className="form-group"><label className="form-label">Start Date</label><input className="form-input" type="date" value={form.start_date} onChange={e => setForm(p => ({ ...p, start_date: e.target.value }))} /></div>
      {form.total_amount > 0 && (
        <div className="form-group form-full">
          <div style={{ background: 'var(--accent-dim)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', display: 'flex', gap: 24, fontSize: 13 }}>
            <div><div style={{ color: 'var(--muted)', fontSize: 11.5 }}>Remaining after deposit</div><div style={{ fontWeight: 700 }}>KES {remaining.toLocaleString()}</div></div>
            <div><div style={{ color: 'var(--muted)', fontSize: 11.5 }}>Per instalment</div><div style={{ fontWeight: 700, color: 'var(--accent)' }}>KES {perInstalment.toLocaleString()}</div></div>
          </div>
        </div>
      )}
      <div className="form-footer form-full">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSubmit}>Create Plan</button>
      </div>
    </div>
  )
}

// ── Invoice View + Print ──────────────────────────
export function InvoiceViewModal({ inv, onClose, onRecordPayment }: { inv: Invoice; onClose: () => void; onRecordPayment: () => void }) {

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{inv.family_name}</div>
          <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{inv.case_number || 'No case linked'} · Due: {inv.due_date}</div>
        </div>
        <InvoiceStatusBadge status={inv.status} />
      </div>

      {/* Line items */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
        <thead><tr>
          <th style={{ textAlign: 'left', padding: '8px 0', fontSize: 11, color: 'var(--muted)', borderBottom: '1px solid var(--border)', textTransform: 'uppercase' }}>Description</th>
          <th style={{ textAlign: 'right', padding: '8px 0', fontSize: 11, color: 'var(--muted)', borderBottom: '1px solid var(--border)', textTransform: 'uppercase' }}>Amount</th>
        </tr></thead>
        <tbody>
          {inv.line_items?.length ? inv.line_items.map((l, i) => (
            <tr key={i}><td style={{ padding: '9px 0', borderBottom: '1px solid var(--border)', fontSize: 13.5 }}>{l.service_name} × {l.quantity}</td><td style={{ textAlign: 'right', padding: '9px 0', borderBottom: '1px solid var(--border)', fontWeight: 500 }}>KES {l.total.toLocaleString()}</td></tr>
          )) : <tr><td style={{ padding: '9px 0', borderBottom: '1px solid var(--border)' }}>Services rendered</td><td style={{ textAlign: 'right', padding: '9px 0', borderBottom: '1px solid var(--border)', fontWeight: 500 }}>KES {inv.total_amount.toLocaleString()}</td></tr>}
        </tbody>
      </table>

      {[['Total', `KES ${inv.total_amount.toLocaleString()}`, ''], ['Paid', `KES ${inv.paid_amount.toLocaleString()}`, 'var(--green)'], ['Balance Due', `KES ${inv.balance.toLocaleString()}`, inv.balance > 0 ? 'var(--red)' : 'var(--muted)']].map(([l, v, c]) => (
        <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
          <span style={{ color: 'var(--muted)' }}>{l}</span>
          <span style={{ fontWeight: 600, color: c || 'var(--text)' }}>{v}</span>
        </div>
      ))}

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20 }}>
        <button className="btn btn-ghost" onClick={onClose}>Close</button>
        <PDFDownloadLink document={<InvoicePDF inv={inv} />} fileName={`${inv.invoice_number}.pdf`} className="btn btn-secondary">
          {({ loading }) => loading ? 'Preparing…' : 'Download PDF'}
        </PDFDownloadLink>
        {inv.balance > 0 && <button className="btn btn-primary" onClick={onRecordPayment}>Record Payment</button>}
      </div>
    </div>
  )
}
