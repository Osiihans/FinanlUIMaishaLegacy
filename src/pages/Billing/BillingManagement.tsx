import { useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { InvoiceStatusBadge } from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'
import { FiltersBar, SearchInput } from '../../components/ui/FiltersBar'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../hooks/useToast'
import { usePermissions } from '../../hooks/usePermissions'
import { useFinance } from '../../hooks/useFinance'
import { CreateInvoiceModal, RecordPaymentModal, ClaimModal, PaymentPlanModal, InvoiceViewModal } from './BillingModals'
import type { Invoice } from '../../types'

export default function BillingManagement() {
  const { showToast } = useToast()
  const { isFull } = usePermissions()
  const finance = useFinance()
  const { invoices, payments, claims, plans, services, totalRevenue, totalOutstanding, overdueInvoices, pendingClaims, pendingClaimsAmount, updateClaimStatus, markInstalment } = finance

  const [approveClaimId, setApproveClaimId] = useState<string | null>(null)
  const [approveAmt, setApproveAmt] = useState('')
  const approvingClaim = claims.find(c => c.id === approveClaimId)
  const [modal, setModal] = useState<'invoice' | 'payment' | 'claim' | 'plan' | null>(null)
  const [activeTab, setActiveTab] = useState('invoices')
  const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null)
  const [payInvoice, setPayInvoice] = useState<Invoice | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const filteredInvoices = invoices.filter(inv => {
    const q = search.toLowerCase()
    return (!q || inv.invoice_number.toLowerCase().includes(q) || inv.family_name.toLowerCase().includes(q) || inv.case_number.toLowerCase().includes(q))
      && (!statusFilter || inv.status === statusFilter)
  })

  const handleExport = () => {
    const rows = [['Invoice #', 'Family', 'Case', 'Total', 'Paid', 'Balance', 'Status', 'Due Date'],
      ...filteredInvoices.map(i => [i.invoice_number, i.family_name, i.case_number, String(i.total_amount), String(i.paid_amount), String(i.balance), i.status, i.due_date])]
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'billing.csv'; a.click()
    showToast('Exported', 'success')
  }

  // ── Tabs ──────────────────────────────────────────
  const invoiceTab = (
    <>
      <FiltersBar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search invoices, family, case…" />
        <select className="filter-input" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option><option>Draft</option><option>Sent</option><option>Partial</option><option>Paid</option><option>Overdue</option><option>Cancelled</option>
        </select>
        {(search || statusFilter) && <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setStatusFilter('') }}>Clear</button>}
      </FiltersBar>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Invoice #</th><th>Family / Case</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th><th>Due</th><th>Actions</th></tr></thead>
          <tbody>
            {filteredInvoices.length === 0 ? (
              <tr><td colSpan={8}><div className="empty-state"><div className="empty-title">No invoices found</div></div></td></tr>
            ) : filteredInvoices.map(inv => (
              <tr key={inv.id} style={{ cursor: 'pointer' }} onClick={() => setViewInvoice(inv)}>
                <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{inv.invoice_number}</span></td>
                <td>
                  <div style={{ fontWeight: 500, fontSize: 13 }}>{inv.family_name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{inv.case_number || '—'}</div>
                </td>
                <td style={{ fontWeight: 600 }}>KES {inv.total_amount.toLocaleString()}</td>
                <td style={{ color: 'var(--green)', fontSize: 12.5 }}>KES {inv.paid_amount.toLocaleString()}</td>
                <td style={{ color: inv.balance > 0 ? 'var(--red)' : 'var(--muted)', fontWeight: inv.balance > 0 ? 600 : 400 }}>KES {inv.balance.toLocaleString()}</td>
                <td onClick={e => e.stopPropagation()}><InvoiceStatusBadge status={inv.status} /></td>
                <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{inv.due_date}</td>
                <td onClick={e => e.stopPropagation()}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className="btn btn-sm btn-secondary" onClick={() => setViewInvoice(inv)}>View</button>
                    {isFull('billing') && inv.balance > 0 && <button className="btn btn-sm btn-primary" onClick={() => { setPayInvoice(inv) }}>Pay</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )

  const paymentsTab = (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Receipt #</th><th>Invoice</th><th>Case</th><th>Amount</th><th>Method</th><th>Reference</th><th>Date</th><th>Received By</th></tr></thead>
        <tbody>
          {payments.map(p => (
            <tr key={p.id}>
              <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{p.receipt_number}</span></td>
              <td><span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{p.invoice_number}</span></td>
              <td><span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{p.case_number || '—'}</span></td>
              <td style={{ fontWeight: 600, color: 'var(--green)' }}>KES {p.amount.toLocaleString()}</td>
              <td><span className="badge badge-blue">{p.payment_method}</span></td>
              <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{p.reference_number || '—'}</td>
              <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{p.payment_date}</td>
              <td style={{ fontSize: 12.5 }}>{p.received_by}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const claimsTab = (
    <>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
        {isFull('billing') && <button className="btn btn-primary btn-sm" onClick={() => setModal('claim')}>+ New Claim</button>}
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Claim #</th><th>Case</th><th>Provider</th><th>Policy</th><th>Claimed</th><th>Approved</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {claims.map(c => (
              <tr key={c.id}>
                <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{c.claim_number}</span></td>
                <td><span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{c.case_number || '—'}</span></td>
                <td style={{ fontWeight: 500 }}>{c.provider}</td>
                <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{c.policy_number || '—'}</td>
                <td style={{ fontWeight: 600 }}>KES {c.claim_amount.toLocaleString()}</td>
                <td style={{ color: 'var(--green)' }}>{c.approved_amount ? `KES ${c.approved_amount.toLocaleString()}` : '—'}</td>
                <td><span className={`badge ${c.status === 'Paid' ? 'badge-green' : c.status === 'Approved' ? 'badge-blue' : c.status === 'Rejected' ? 'badge-red' : 'badge-amber'}`}>{c.status}</span></td>
                <td>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {isFull('billing') && c.status === 'Submitted' && <button className="btn btn-sm btn-secondary" onClick={() => updateClaimStatus(c.id, 'Under Review')}>Review</button>}
                    {isFull('billing') && c.status === 'Under Review' && <button className="btn btn-sm btn-primary" onClick={() => { setApproveClaimId(c.id); setApproveAmt(String(c.claim_amount)) }}>Approve</button>}
                    {isFull('billing') && c.status === 'Approved' && <button className="btn btn-sm btn-primary" onClick={() => { updateClaimStatus(c.id, 'Paid'); showToast('Claim marked as paid', 'success') }}>Mark Paid</button>}
                    {isFull('billing') && (c.status === 'Submitted' || c.status === 'Under Review') && <button className="btn btn-sm btn-danger" onClick={() => { updateClaimStatus(c.id, 'Rejected'); showToast('Claim rejected', 'warning') }}>Reject</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )

  const plansTab = (
    <>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
        {isFull('billing') && <button className="btn btn-primary btn-sm" onClick={() => setModal('plan')}>+ New Plan</button>}
      </div>
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {plans.map(plan => (
          <div key={plan.id} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{plan.family_name}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{plan.case_number || '—'} · {plan.frequency} · {plan.number_of_installments} instalments</div>
              </div>
              <span className={`badge ${plan.status === 'Active' ? 'badge-green' : plan.status === 'Completed' ? 'badge-blue' : 'badge-red'}`}>{plan.status}</span>
            </div>
            <div style={{ display: 'flex', gap: 20, fontSize: 13, marginBottom: 14, flexWrap: 'wrap' }}>
              {[['Total', `KES ${plan.total_amount.toLocaleString()}`], ['Deposit', `KES ${plan.down_payment.toLocaleString()}`], ['Remaining', `KES ${plan.remaining_amount.toLocaleString()}`], ['Per Instalment', `KES ${plan.installment_amount.toLocaleString()}`]].map(([l, v]) => (
                <div key={l}><div style={{ color: 'var(--muted)', fontSize: 11 }}>{l}</div><div style={{ fontWeight: 600 }}>{v}</div></div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {plan.installments.map((inst, i) => (
                <div key={inst.id} onClick={() => isFull('billing') && inst.status === 'Pending' && markInstalment(plan.id, inst.id)}
                  style={{ flex: '1 1 80px', minWidth: 80, padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: inst.status === 'Paid' ? 'var(--stat-green-bg)' : inst.status === 'Overdue' ? 'var(--stat-red-bg)' : 'var(--light)', border: `1px solid ${inst.status === 'Paid' ? 'var(--badge-green-bg)' : inst.status === 'Overdue' ? 'var(--badge-red-bg)' : 'var(--border)'}`, fontSize: 11.5, textAlign: 'center', cursor: isFull('billing') && inst.status === 'Pending' ? 'pointer' : 'default', transition: 'all 0.15s' }}>
                  <div style={{ fontWeight: 600, color: inst.status === 'Paid' ? 'var(--green)' : inst.status === 'Overdue' ? 'var(--red)' : 'var(--muted)' }}>#{i + 1}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>{inst.due_date}</div>
                  <div style={{ fontWeight: 600 }}>KES {inst.amount.toLocaleString()}</div>
                  <div style={{ fontSize: 10, color: inst.status === 'Paid' ? 'var(--green)' : inst.status === 'Overdue' ? 'var(--red)' : 'var(--accent)' }}>{inst.status === 'Pending' ? 'Tap to pay' : inst.status}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  )

  const servicesTab = (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Service</th><th>Category</th><th>Unit Price (KES)</th><th>Tax</th><th>Description</th></tr></thead>
        <tbody>
          {services.map(s => (
            <tr key={s.id}>
              <td style={{ fontWeight: 500 }}>{s.name}</td>
              <td><span className="badge badge-blue">{s.category}</span></td>
              <td style={{ fontWeight: 600 }}>KES {s.unit_price.toLocaleString()}</td>
              <td style={{ color: 'var(--muted)' }}>{s.tax_rate}%</td>
              <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{s.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const tabs = [
    { id: 'invoices', label: 'Invoices', count: invoices.length, content: invoiceTab },
    { id: 'payments', label: 'Payments', count: payments.length, content: paymentsTab },
    { id: 'claims', label: 'Insurance', count: claims.length, content: claimsTab },
    { id: 'plans', label: 'Payment Plans', count: plans.length, content: plansTab },
    { id: 'services', label: 'Services', count: services.length, content: servicesTab },
  ]

  return (
    <>
      <PageHeader
        title="Billing & Finance"
        subtitle="Invoices, payments, insurance claims and payment plans"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Billing' }]}
        actions={
          <>
            <button className="btn btn-ghost btn-sm" onClick={handleExport}>Export CSV</button>
            {isFull('billing') && <button className="btn btn-secondary" onClick={() => setModal('plan')}>Payment Plan</button>}
            {isFull('billing') && <button className="btn btn-secondary" onClick={() => setModal('claim')}>Insurance Claim</button>}
            {isFull('billing') && <button className="btn btn-primary" onClick={() => setModal('invoice')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
              Create Invoice
            </button>}
          </>
        }
      />

      {/* Summary stats */}
      <div className="stats-grid mb-20" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))' }}>
        <StatCard label="Total Revenue" value={`KES ${(totalRevenue / 1000).toFixed(0)}K`} color="green" onClick={() => { setActiveTab('payments'); setStatusFilter('') }} />
        <StatCard label="Outstanding" value={`KES ${(totalOutstanding / 1000).toFixed(0)}K`} deltaType="down" color="red" onClick={() => { setActiveTab('invoices'); setStatusFilter('Overdue') }} />
        <StatCard label="Overdue Invoices" value={overdueInvoices.length} color="amber" onClick={() => { setActiveTab('invoices'); setStatusFilter('Overdue') }} />
        <StatCard label="Pending Claims" value={pendingClaims.length} delta={`KES ${(pendingClaimsAmount / 1000).toFixed(0)}K`} color="purple" onClick={() => setActiveTab('claims')} />
        <StatCard label="Active Plans" value={plans.filter(p => p.status === 'Active').length} color="blue" onClick={() => setActiveTab('plans')} />
        <StatCard label="Total Invoices" value={invoices.length} color="teal" onClick={() => { setActiveTab('invoices'); setStatusFilter('') }} />
      </div>

      <div className="card">
        <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* Modals */}
      <Modal isOpen={modal === 'invoice'} onClose={() => setModal(null)} title="Create Invoice" size="lg">
        <CreateInvoiceModal onClose={() => setModal(null)} finance={finance} />
      </Modal>

      <Modal isOpen={!!viewInvoice && !payInvoice} onClose={() => setViewInvoice(null)} title={`Invoice — ${viewInvoice?.invoice_number ?? ''}`} size="md">
        {viewInvoice && <InvoiceViewModal inv={viewInvoice} onClose={() => setViewInvoice(null)} onRecordPayment={() => { setPayInvoice(viewInvoice); setViewInvoice(null) }} />}
      </Modal>

      <Modal isOpen={!!payInvoice} onClose={() => setPayInvoice(null)} title={`Record Payment — ${payInvoice?.invoice_number ?? ''}`} size="sm">
        {payInvoice && <RecordPaymentModal invoice={payInvoice} onClose={() => setPayInvoice(null)} finance={finance} />}
      </Modal>

      <Modal isOpen={modal === 'claim'} onClose={() => setModal(null)} title="Submit Insurance Claim" size="md">
        <ClaimModal onClose={() => setModal(null)} finance={finance} />
      </Modal>

      <Modal isOpen={modal === 'plan'} onClose={() => setModal(null)} title="Create Payment Plan" size="md">
        <PaymentPlanModal onClose={() => setModal(null)} finance={finance} />
      </Modal>

      {/* Approve Claim Modal */}
      <Modal isOpen={!!approveClaimId} onClose={() => setApproveClaimId(null)} title="Approve Insurance Claim" size="sm">
        {approvingClaim && (
          <div className="form-grid">
            <div className="form-group form-full">
              <div style={{ background: 'var(--light)', borderRadius: 'var(--radius-sm)', padding: '12px 14px', marginBottom: 8 }}>
                <div style={{ fontWeight: 600 }}>{approvingClaim.provider}</div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{approvingClaim.claim_number} · Claimed: KES {approvingClaim.claim_amount.toLocaleString()}</div>
              </div>
            </div>
            <div className="form-group form-full">
              <label className="form-label">Approved Amount (KES) *</label>
              <input className="form-input" type="number" value={approveAmt} onChange={e => setApproveAmt(e.target.value)} />
            </div>
            <div className="form-footer form-full">
              <button className="btn btn-ghost" onClick={() => setApproveClaimId(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => {
                const amt = Number(approveAmt)
                if (!amt) return
                updateClaimStatus(approvingClaim.id, 'Approved', amt)
                showToast('Claim approved', 'success')
                setApproveClaimId(null)
              }}>Confirm Approval</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
