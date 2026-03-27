import { useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import AlertRow from '../../components/ui/AlertRow'
import { StockStatusBadge } from '../../components/ui/Badge'
import ProgressBar from '../../components/ui/ProgressBar'
import Tabs from '../../components/ui/Tabs'
import { FiltersBar, SearchInput, SelectFilter } from '../../components/ui/FiltersBar'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../hooks/useToast'
import { usePermissions } from '../../hooks/usePermissions'
import { sampleInventory } from '../../data/sampleData'
import type { InventoryItem } from '../../types'

function AddItemForm({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  return (
    <div className="form-grid">
      <div className="form-group form-full"><label className="form-label">Item Name *</label><input className="form-input" placeholder="e.g. Surgical Gloves (L)" /></div>
      <div className="form-group"><label className="form-label">Category</label>
        <select className="form-select"><option>Chemicals</option><option>PPE</option><option>Medical Supplies</option><option>Consumables</option><option>Equipment</option></select>
      </div>
      <div className="form-group"><label className="form-label">Unit</label><input className="form-input" placeholder="e.g. Boxes, Litres, Units" /></div>
      <div className="form-group"><label className="form-label">Current Quantity *</label><input className="form-input" type="number" /></div>
      <div className="form-group"><label className="form-label">Reorder Point *</label><input className="form-input" type="number" /></div>
      <div className="form-group"><label className="form-label">Expiry Date</label><input className="form-input" type="date" /></div>
      <div className="form-group form-full"><label className="form-label">Supplier</label><input className="form-input" placeholder="Supplier name" /></div>
      <div className="form-footer form-full">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={onSave}>Add Item</button>
      </div>
    </div>
  )
}

export default function InventoryManagement() {
  const { showToast } = useToast()
  const { isFull } = usePermissions()
  const [addOpen, setAddOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [updateItem, setUpdateItem] = useState<InventoryItem | null>(null)
  const [orderItem, setOrderItem] = useState<InventoryItem | null>(null)
  const [movementOpen, setMovementOpen] = useState(false)
  const [poOpen, setPoOpen] = useState(false)

  const filtered = sampleInventory.filter(i => {
    const q = search.toLowerCase()
    return (!q || i.name.toLowerCase().includes(q)) && (!catFilter || i.category === catFilter)
  })

  const ItemGrid = ({ items }: { items: typeof sampleInventory }) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 14, padding: 20 }}>
      {items.map(item => {
        const pct = Math.min(item.quantity / item.reorder_point * 100, 100)
        const c = item.status === 'Critical' ? 'var(--red)' : item.status === 'Low' ? 'var(--amber)' : 'var(--green)'
        return (
          <div key={item.id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 16, boxShadow: 'var(--shadow)', transition: 'all 0.15s', cursor: 'pointer' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <div style={{ fontWeight: 600, fontSize: 13.5, flex: 1, marginRight: 8 }}>{item.name}</div>
              <StockStatusBadge status={item.status} />
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10 }}>{item.category}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, marginBottom: 4, color: c }}>
              {item.quantity} <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--muted)' }}>{item.unit}</span>
            </div>
            <ProgressBar value={item.quantity} max={item.reorder_point * 2} color={c} />
            <div style={{ fontSize: 11.5, color: 'var(--muted)', margin: '6px 0 12px' }}>
              Reorder at {item.reorder_point} {item.unit}
              {item.expiry_date && <> · Exp: {item.expiry_date}</>}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {isFull('inventory') && <>
                <button className="btn btn-sm btn-secondary" style={{ flex: 1 }} onClick={() => setUpdateItem(item)}>Update Stock</button>
                {(item.status === 'Critical' || item.status === 'Low')
                  ? <button className="btn btn-sm btn-primary" style={{ flex: 1 }} onClick={() => setOrderItem(item)}>Order</button>
                  : <button className="btn btn-sm btn-ghost" style={{ flex: 1 }} onClick={() => setUpdateItem(item)}>Details</button>}
              </>}
            </div>
          </div>
        )
      })}
    </div>
  )

  const expiringItems = sampleInventory.filter(i => {
    if (!i.expiry_date) return false
    const exp = new Date(i.expiry_date)
    const now = new Date()
    const diff = exp.getTime() - now.getTime()
    const days = diff / (1000 * 60 * 60 * 24)
    return days > 0 && days <= 30
  })

  const movements = [
    { date: '2026-03-27 09:15', item: 'Formaldehyde Solution 10%', type: 'Out', qty: 1, reason: 'Used in embalming — ML2026/041', by: 'Amos Odhiambo' },
    { date: '2026-03-26 14:30', item: 'Surgical Gloves (L)', type: 'Out', qty: 2, reason: 'Autopsy A-2026-088', by: 'Dr. S. Wanjiku' },
    { date: '2026-03-26 10:00', item: 'Body Bags (Adult)', type: 'In', qty: 20, reason: 'Received from supplier', by: 'Faith Njeri' },
    { date: '2026-03-25 16:45', item: 'Embalming Fluid', type: 'Out', qty: 3, reason: 'Used in preparation — ML2026/045', by: 'Amos Odhiambo' },
    { date: '2026-03-25 11:20', item: 'Disinfectant (5L)', type: 'Out', qty: 1, reason: 'Cold room cleaning', by: 'James Maina' },
  ]

  const purchaseOrders = [
    { po: 'PO-2026-012', supplier: 'MedSupply Kenya', items: 'Formaldehyde 10% × 20L, Embalming Fluid × 10L', total: 18500, status: 'Submitted', date: '2026-03-27' },
    { po: 'PO-2026-011', supplier: 'SafeGuard PPE Ltd', items: 'Surgical Gloves (L) × 50 boxes, Aprons × 200', total: 12000, status: 'Received', date: '2026-03-22' },
    { po: 'PO-2026-010', supplier: 'MedSupply Kenya', items: 'Scalpel Blades #22 × 100, Body Bags × 30', total: 9800, status: 'Approved', date: '2026-03-18' },
  ]

  const tabs = [
    { id: 'all', label: 'All Items', count: sampleInventory.length, content: <><FiltersBar><SearchInput value={search} onChange={setSearch} placeholder="Search items…" /><SelectFilter value={catFilter} onChange={setCatFilter} options={[{value:'Chemicals',label:'Chemicals'},{value:'PPE',label:'PPE'},{value:'Medical Supplies',label:'Medical Supplies'},{value:'Consumables',label:'Consumables'}]} placeholder="All Categories" />{(search || catFilter) && <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setCatFilter('') }}>Clear</button>}</FiltersBar><ItemGrid items={filtered} /></> },
    { id: 'critical', label: 'Critical / Low', count: sampleInventory.filter(i => i.status === 'Critical' || i.status === 'Low').length, content: <ItemGrid items={sampleInventory.filter(i => i.status === 'Critical' || i.status === 'Low')} /> },
    { id: 'expiring', label: 'Expiring', count: expiringItems.length, content: <ItemGrid items={expiringItems} /> },
    { id: 'movements', label: 'Stock Movements', content: (
      <div>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
          {isFull('inventory') && <button className="btn btn-primary btn-sm" onClick={() => setMovementOpen(true)}>Record Movement</button>}
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date / Time</th><th>Item</th><th>Type</th><th>Qty</th><th>Reason</th><th>Performed By</th></tr></thead>
            <tbody>
              {movements.map((m, i) => (
                <tr key={i}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{m.date}</td>
                  <td style={{ fontWeight: 500, fontSize: 13 }}>{m.item}</td>
                  <td><span className={`badge ${m.type === 'In' ? 'badge-green' : 'badge-amber'}`}>{m.type}</span></td>
                  <td style={{ fontWeight: 600 }}>{m.qty}</td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{m.reason}</td>
                  <td style={{ fontSize: 12.5 }}>{m.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )},
    { id: 'orders', label: 'Purchase Orders', content: (
      <div>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary btn-sm" onClick={() => setPoOpen(true)}>Create Purchase Order</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>PO Number</th><th>Supplier</th><th>Items</th><th>Total (KES)</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              {purchaseOrders.map((po, i) => (
                <tr key={i}>
                  <td><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{po.po}</span></td>
                  <td style={{ fontWeight: 500 }}>{po.supplier}</td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)', maxWidth: 200 }}>{po.items}</td>
                  <td style={{ fontWeight: 600 }}>KES {po.total.toLocaleString()}</td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{po.date}</td>
                  <td><span className={`badge ${po.status === 'Received' ? 'badge-green' : po.status === 'Approved' ? 'badge-blue' : 'badge-amber'}`}>{po.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )},
  ]

  return (
    <>
      <PageHeader
        title="Inventory Management"
        subtitle="Monitor supply levels, movements and reorder points"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Inventory' }]}
        actions={
          <>
            {isFull('inventory') && <button className="btn btn-ghost btn-sm" onClick={() => setPoOpen(true)}>Purchase Order</button>}
            {isFull('inventory') && <button className="btn btn-secondary" onClick={() => setMovementOpen(true)}>Record Movement</button>}
            {isFull('inventory') && (
              <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1={12} y1={5} x2={12} y2={19}/><line x1={5} y1={12} x2={19} y2={12}/></svg>
                Add Item
              </button>
            )}
          </>
        }
      />

      <div className="mb-16">
        <AlertRow variant="danger">
          <strong>Critical:</strong> Formaldehyde Solution 10% — only 2 units remaining (3 days supply).
          <button className="btn btn-danger btn-sm" style={{ marginLeft: 10 }} onClick={() => setPoOpen(true)}>Order Now</button>
        </AlertRow>
        <AlertRow variant="warn" className="mt-8">
          <strong>2 items</strong> below reorder point — Surgical Gloves (L) & Embalming Fluid.
        </AlertRow>
      </div>

      <div className="stats-grid mb-20" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))' }}>
        <StatCard label="Total Items" value={142} color="blue" onClick={() => { setActiveTab('all'); setSearch(''); setCatFilter('') }} />
        <StatCard label="Adequate" value={118} color="green" onClick={() => { setActiveTab('all'); setSearch(''); setCatFilter('') }} />
        <StatCard label="Low Stock" value={19} color="amber" onClick={() => setActiveTab('critical')} />
        <StatCard label="Critical" value={5} color="red" onClick={() => setActiveTab('critical')} />
        <StatCard label="Expiring Soon" value={8} color="purple" onClick={() => setActiveTab('expiring')} />
      </div>

      <div className="card"><Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} /></div>

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add Inventory Item">
        <AddItemForm onClose={() => setAddOpen(false)} onSave={() => { setAddOpen(false); showToast('Item added to inventory', 'success') }} />
      </Modal>

      <Modal isOpen={!!updateItem} onClose={() => setUpdateItem(null)} title={`Update Stock — ${updateItem?.name ?? ''}`} size="sm">
        <div className="form-grid">
          <div className="form-group form-full">
            <label className="form-label">Current Quantity</label>
            <input className="form-input" type="number" defaultValue={updateItem?.quantity} />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Adjustment Reason</label>
            <select className="form-select"><option>Received stock</option><option>Used in procedure</option><option>Damaged / expired</option><option>Manual correction</option></select>
          </div>
          <div className="form-group form-full">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" placeholder="Optional notes…" />
          </div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setUpdateItem(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setUpdateItem(null); showToast('Stock updated', 'success') }}>Save</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!orderItem} onClose={() => setOrderItem(null)} title={`Order — ${orderItem?.name ?? ''}`} size="sm">
        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Supplier</label><input className="form-input" defaultValue={orderItem?.supplier ?? ''} /></div>
          <div className="form-group"><label className="form-label">Quantity to Order</label><input className="form-input" type="number" defaultValue={orderItem?.reorder_point ?? 10} /></div>
          <div className="form-group"><label className="form-label">Unit Price (KES)</label><input className="form-input" type="number" /></div>
          <div className="form-group form-full"><label className="form-label">Expected Delivery</label><input className="form-input" type="date" /></div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setOrderItem(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setOrderItem(null); showToast('Purchase order placed', 'success') }}>Place Order</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={movementOpen} onClose={() => setMovementOpen(false)} title="Record Stock Movement" size="sm">
        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Item</label><select className="form-select">{sampleInventory.map(i => <option key={i.id}>{i.name}</option>)}</select></div>
          <div className="form-group"><label className="form-label">Movement Type</label><select className="form-select"><option>Inbound</option><option>Outbound</option><option>Adjustment</option></select></div>
          <div className="form-group"><label className="form-label">Quantity</label><input className="form-input" type="number" /></div>
          <div className="form-group form-full"><label className="form-label">Reason</label><input className="form-input" placeholder="e.g. Used in embalming, Received from supplier" /></div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setMovementOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setMovementOpen(false); showToast('Stock movement recorded', 'success') }}>Record</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={poOpen} onClose={() => setPoOpen(false)} title="Create Purchase Order">
        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Supplier *</label><input className="form-input" placeholder="Supplier name" /></div>
          <div className="form-group"><label className="form-label">Order Date</label><input className="form-input" type="date" /></div>
          <div className="form-group"><label className="form-label">Expected Delivery</label><input className="form-input" type="date" /></div>
          <div className="form-group form-full"><label className="form-label">Items</label><textarea className="form-textarea" placeholder="List items and quantities…" /></div>
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setPoOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setPoOpen(false); showToast('Purchase order created', 'success') }}>Create PO</button>
          </div>
        </div>
      </Modal>
    </>
  )
}
