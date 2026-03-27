import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { sampleCases, sampleInvoices, sampleAutopsyCases, sampleStaff } from '../../data/sampleData'

const admissionData = [
  { month: 'Jan', count: 23 }, { month: 'Feb', count: 26 }, { month: 'Mar', count: 27 },
  { month: 'Apr', count: 0 }, { month: 'May', count: 0 }, { month: 'Jun', count: 0 },
  { month: 'Jul', count: 0 }, { month: 'Aug', count: 0 }, { month: 'Sep', count: 0 },
  { month: 'Oct', count: 0 }, { month: 'Nov', count: 0 }, { month: 'Dec', count: 0 },
]

const causeData = [
  { name: 'Natural', value: 42, color: 'var(--green)' },
  { name: 'Accident', value: 21, color: 'var(--amber)' },
  { name: 'Unknown', value: 13, color: '#94a3b8' },
  { name: 'Homicide', value: 7, color: 'var(--red)' },
  { name: 'Suicide', value: 4, color: 'var(--purple)' },
]

const reportsList = [
  { name: 'Monthly Admissions Report', desc: 'Summary of all admissions, releases and pending cases', module: 'deceased' },
  { name: 'Financial Statement', desc: 'Revenue, collections, outstanding balances by service', module: 'billing' },
  { name: 'Cold Room Capacity Report', desc: 'Occupancy rates, temperature logs and alerts', module: 'cold-room' },
  { name: 'Autopsy Case Summary', desc: 'All autopsy cases, status, and pathologist assignment', module: 'autopsy' },
  { name: 'Staff Productivity Report', desc: 'Case assignments, completion rates per staff member', module: 'staff' },
  { name: 'Inventory Consumption Report', desc: 'Stock movements, consumption patterns, reorder analysis', module: 'inventory' },
  { name: 'County Health Compliance Report', desc: 'Regulatory reporting for county health authorities', module: 'compliance' },
  { name: 'Embalming & Chemical Usage', desc: 'Embalming procedures and chemical consumption log', module: 'embalming' },
  { name: 'Release & Handover Report', desc: 'All body releases with authorization and family details', module: 'release' },
  { name: 'Transport & Fleet Report', desc: 'Vehicle usage, trips and driver performance', module: 'transport' },
]

export default function ReportsAnalytics() {
  const navigate = useNavigate()
  const printRef = useRef<HTMLDivElement>(null)

  // Derived from real data
  const totalAdmissions = admissionData.reduce((s, m) => s + m.count, 0)
  const totalRevenue = sampleInvoices.reduce((s, i) => s + i.paid_amount, 0)
  const activeStaff = sampleStaff.filter(s => s.status === 'Active').length
  const autopsyRate = Math.round((sampleAutopsyCases.length / sampleCases.length) * 100)

  const handlePrint = () => {
    const content = printRef.current?.innerHTML ?? ''
    const win = window.open('', '_blank')
    if (!win) return
    win.document.write(`<html><head><title>Lazaro Mortuary — Reports</title>
      <style>body{font-family:system-ui,sans-serif;padding:32px;color:#111}table{width:100%;border-collapse:collapse}th{text-align:left;padding:8px 12px;background:#f4f6f9;font-size:11px;text-transform:uppercase;border-bottom:2px solid #e8ecf0}td{padding:10px 12px;border-bottom:1px solid #e8ecf0;font-size:13px}.no-print{display:none}</style>
      </head><body>${content}</body></html>`)
    win.document.close()
    setTimeout(() => { win.print(); win.close() }, 300)
  }

  const handleExportCSV = (reportName: string) => {
    let rows: string[][] = [['Report', reportName], ['Generated', new Date().toLocaleString()], ['']]
    if (reportName.includes('Admissions')) {
      rows = [['Month', 'Admissions'], ...admissionData.map(d => [d.month, String(d.count)])]
    } else if (reportName.includes('Financial')) {
      rows = [['Invoice #', 'Case', 'Family', 'Total', 'Paid', 'Balance', 'Status'],
        ...sampleInvoices.map(i => [i.invoice_number, i.case_number, i.family_name, String(i.total_amount), String(i.paid_amount), String(i.balance), i.status])]
    } else if (reportName.includes('Autopsy')) {
      rows = [['Autopsy #', 'Case', 'Deceased', 'Pathologist', 'Status', 'Priority'],
        ...sampleAutopsyCases.map(a => [a.autopsy_number, a.case_number, a.deceased_name, a.pathologist_name ?? '', a.status, a.priority])]
    } else if (reportName.includes('Staff')) {
      rows = [['Employee #', 'Name', 'Role', 'Department', 'Status', 'Shift'],
        ...sampleStaff.map(s => [s.employee_number, `${s.first_name} ${s.last_name}`, s.role, s.department, s.status, s.shift ?? 'Day'])]
    }
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = `${reportName.replace(/\s+/g, '-').toLowerCase()}.csv`
    a.click()
  }

  return (
    <>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Operational insights, financial summaries and compliance reporting"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Reports' }]}
        actions={
          <>
            <select className="filter-input"><option>Last 30 days</option><option>Last 90 days</option><option>This year</option></select>
            <button className="btn btn-ghost btn-sm" onClick={() => handleExportCSV('All Reports')}>Export CSV</button>
            <button className="btn btn-secondary btn-sm" onClick={handlePrint}>Print</button>
          </>
        }
      />

      <div ref={printRef}>
        <div className="stats-grid mb-24" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
          <StatCard label="Total Admissions (YTD)" value={totalAdmissions} delta="↑ 12% vs 2025" deltaType="up" color="blue" onClick={() => navigate('/deceased')} />
          <StatCard label="Revenue (YTD)" value={`KES ${Math.round(totalRevenue/1000)}K`} delta="↑ 18%" deltaType="up" color="green" onClick={() => navigate('/billing')} />
          <StatCard label="Active Staff" value={activeStaff} delta="All departments" deltaType="neutral" color="amber" onClick={() => navigate('/staff')} />
          <StatCard label="Autopsy Rate" value={`${autopsyRate}%`} delta="Within county avg" deltaType="neutral" color="purple" onClick={() => navigate('/autopsy')} />
        </div>

        <div className="grid-2 mb-20">
          <div className="card">
            <div className="card-header"><div className="card-title">Monthly Admissions (2026)</div><div className="card-sub">Year to date trend</div></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={admissionData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.04)' }} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Bar dataKey="count" name="Admissions" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">Cause of Death Distribution</div><div className="card-sub">This year, all cases</div></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={causeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`} labelLine={false}>
                    {causeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Generate Reports</div>
            <div className="card-sub">Click any report to generate and download</div>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {reportsList.map(r => (
                <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--accent)'; (e.currentTarget as HTMLDivElement).style.background = 'var(--accent-dim)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLDivElement).style.background = '' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={1.8} style={{ width: 18, height: 18 }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: 13.5 }}>{r.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{r.desc}</div>
                  </div>
                  <div className="no-print" style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm btn-ghost" onClick={() => navigate('/' + r.module)}>View</button>
                    <button className="btn btn-sm btn-ghost" onClick={handlePrint}>Print</button>
                    <button className="btn btn-sm btn-secondary" onClick={() => handleExportCSV(r.name)}>CSV</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
