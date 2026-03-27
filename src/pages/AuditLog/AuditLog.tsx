import { usePermissions } from '../../hooks/usePermissions'
import { useState, useMemo } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../hooks/useToast'
import { useAttendance } from '../../hooks/useAttendance'
import { sampleAuditLog } from '../../data/sampleData'
import type { AuditAction } from '../../types'
import { FiltersBar, SearchInput } from '../../components/ui/FiltersBar'

const actionColors: Record<AuditAction, string> = {
  CREATE: 'badge-blue', UPDATE: 'badge-amber', DELETE: 'badge-red',
  RELEASE: 'badge-green', LOGIN: 'badge-purple', LOGOUT: 'badge-gray',
  INVOICE: 'badge-blue', PAYMENT: 'badge-green', ALERT: 'badge-red',
  BACKUP: 'badge-gray', PRINT: 'badge-gray',
}

export default function AuditLog() {
  const { showToast } = useToast()
  const { isFull } = usePermissions()
  const { records: attendanceRecords } = useAttendance()
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('')
  const [userFilter, setUserFilter] = useState('')
  const [page, setPage] = useState(1)
  const [dateFilter, setDateFilter] = useState('')
  const [detailEntry, setDetailEntry] = useState<typeof allEntries[0] | null>(null)
  const [userModalOpen, setUserModalOpen] = useState(false)
  const PAGE_SIZE = 50

  // Merge real attendance login/logout events into the audit log
  const liveEntries = useMemo(() => {
    const entries: typeof sampleAuditLog = []
    attendanceRecords.forEach(r => {
      if (r.clock_in) entries.push({
        id: `att-in-${r.id}`,
        timestamp: r.clock_in,
        user_name: r.staff_name,
        action: 'LOGIN',
        module: 'Auth',
        details: `${r.staff_name} clocked in — ${r.status}`,
        record_reference: r.date,
        ip_address: undefined,
        user_agent: undefined,
      })
      if (r.clock_out) entries.push({
        id: `att-out-${r.id}`,
        timestamp: r.clock_out,
        user_name: r.staff_name,
        action: 'LOGOUT',
        module: 'Auth',
        details: `${r.staff_name} clocked out — ${r.duration_minutes != null ? `${Math.floor(r.duration_minutes / 60)}h ${r.duration_minutes % 60}m session` : ''}`,
        record_reference: r.date,
        ip_address: undefined,
        user_agent: undefined,
      })
    })
    return entries
  }, [attendanceRecords])

  const allEntries = useMemo(() =>
    [...liveEntries, ...sampleAuditLog].sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [liveEntries]
  )

  const filtered = allEntries.filter(log => {
    const q = search.toLowerCase()
    return (!q || log.user_name.toLowerCase().includes(q) || log.details.toLowerCase().includes(q) || (log.record_reference ?? '').toLowerCase().includes(q))
      && (!actionFilter || log.action === actionFilter)
      && (!userFilter || log.user_name === userFilter)
      && (!dateFilter || log.timestamp.startsWith(dateFilter))
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleExport = () => {
    const rows = [['Timestamp','User','Action','Module','Record','IP','Details'],
      ...filtered.map(l => [l.timestamp, l.user_name, l.action, l.module, l.record_reference ?? '', l.ip_address ?? '', l.details])]
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'audit-log.csv'; a.click()
    showToast('Audit log exported', 'success')
  }

  const uniqueUsers = Array.from(new Set(allEntries.map(l => l.user_name)))

  return (
    <>
      <PageHeader
        title="Audit Log"
        subtitle="Complete activity trail for compliance and accountability"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Audit Log' }]}
        actions={
          <>
            {isFull('audit-log') && <button className="btn btn-ghost btn-sm" onClick={handleExport}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1={12} y1={15} x2={12} y2={3}/></svg>
              Export CSV
            </button>}
            <button className="btn btn-secondary btn-sm" onClick={() => setUserModalOpen(true)}>Filter by User</button>
          </>
        }
      />

      <div className="stats-grid mb-24" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
        <StatCard label="Total Entries" value={allEntries.length} color="blue" onClick={() => { setSearch(''); setActionFilter(''); setUserFilter('') }} />
        <StatCard label="Today's Activity" value={allEntries.filter(l => l.timestamp.startsWith(new Date().toISOString().split('T')[0])).length} color="teal" onClick={() => { setSearch(''); setActionFilter(''); setUserFilter('') }} />
        <StatCard label="Alerts" value={allEntries.filter(l => l.action === 'ALERT').length} color="red" onClick={() => { setActionFilter('ALERT'); setSearch(''); setUserFilter('') }} />
        <StatCard label="Releases" value={allEntries.filter(l => l.action === 'RELEASE').length} color="green" onClick={() => { setActionFilter('RELEASE'); setSearch(''); setUserFilter('') }} />
        <StatCard label="Logins" value={allEntries.filter(l => l.action === 'LOGIN').length} color="purple" onClick={() => { setActionFilter('LOGIN'); setSearch(''); setUserFilter('') }} />
      </div>

      <div className="card">
        <FiltersBar>
          <SearchInput value={search} onChange={setSearch} placeholder="Search actions, users, cases…" width={300} />
          <select className="filter-input" value={actionFilter} onChange={e => setActionFilter(e.target.value)}>
            <option value="">All Actions</option><option>CREATE</option><option>UPDATE</option><option>DELETE</option><option>RELEASE</option><option>INVOICE</option><option>ALERT</option><option>LOGIN</option>
          </select>
          <select className="filter-input" value={userFilter} onChange={e => setUserFilter(e.target.value)}>
            <option value="">All Users</option>{uniqueUsers.map(u => <option key={u}>{u}</option>)}
          </select>
          <input className="filter-input" type="date" value={dateFilter} onChange={e => { setDateFilter(e.target.value); setPage(1) }} />
          {(search || actionFilter || userFilter || dateFilter) && <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setActionFilter(''); setUserFilter(''); setDateFilter(''); setPage(1) }}>Clear</button>}
        </FiltersBar>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Timestamp</th><th>User</th><th>Action</th><th>Module</th><th>Record</th><th>IP Address</th><th>Details</th></tr></thead>
            <tbody>
              {paginated.map(log => (
                <tr key={log.id} style={{ cursor: 'pointer' }} onClick={() => setDetailEntry(log)}>
                  <td style={{ fontFamily: 'monospace', fontSize: 11.5, color: 'var(--muted)' }}>{new Date(log.timestamp).toLocaleString('en-KE')}</td>
                  <td style={{ fontSize: 13, fontWeight: 500 }}>{log.user_name}</td>
                  <td><span className={`badge ${actionColors[log.action] ?? 'badge-gray'}`}>{log.action}</span></td>
                  <td style={{ fontSize: 12.5 }}>{log.module}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{log.record_reference ?? '—'}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: 11.5, color: 'var(--muted)' }}>{log.ip_address ?? '—'}</td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-pagination">
          <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>Showing {Math.min(paginated.length, PAGE_SIZE)} of {filtered.length} entries (page {page}/{totalPages})</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
              <button key={p} className={`btn btn-sm ${page === p ? 'btn-secondary' : 'btn-ghost'}`} onClick={() => setPage(p)}>{p}</button>
            ))}
            {totalPages > 5 && <span style={{ alignSelf: 'center', color: 'var(--muted)', fontSize: 12 }}>…</span>}
            <button className="btn btn-ghost btn-sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        </div>
      </div>

      {/* Entry detail modal */}
      <Modal isOpen={!!detailEntry} onClose={() => setDetailEntry(null)} title="Audit Entry Detail" size="sm">
        {detailEntry && (
          <div>
            {[
              ['Timestamp', new Date(detailEntry.timestamp).toLocaleString('en-KE')],
              ['User', detailEntry.user_name],
              ['Action', detailEntry.action],
              ['Module', detailEntry.module],
              ['Record', detailEntry.record_reference ?? '—'],
              ['IP Address', detailEntry.ip_address ?? '—'],
              ['Details', detailEntry.details],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--muted)', fontSize: 12, minWidth: 90, flexShrink: 0 }}>{l}</span>
                <span style={{ fontSize: 13, fontWeight: 500, wordBreak: 'break-word' }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-ghost" onClick={() => setDetailEntry(null)}>Close</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={userModalOpen} onClose={() => setUserModalOpen(false)} title="Filter by User" size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 300, overflowY: 'auto' }}>
          {uniqueUsers.map(u => (
            <label key={u} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'background 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--light)')}
              onMouseLeave={e => (e.currentTarget.style.background = '')}>
              <input type="radio" name="user" checked={userFilter === u} onChange={() => setUserFilter(u)} style={{ accentColor: 'var(--accent)' }} />
              <span style={{ fontSize: 13.5 }}>{u}</span>
            </label>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
          <button className="btn btn-ghost" onClick={() => { setUserFilter(''); setUserModalOpen(false) }}>Clear</button>
          <button className="btn btn-primary" onClick={() => setUserModalOpen(false)}>Apply</button>
        </div>
      </Modal>
    </>
  )
}
