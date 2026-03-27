import { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { DocumentStatusBadge } from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'
import Modal from '../../components/ui/Modal'
import { FiltersBar, SearchInput, SelectFilter } from '../../components/ui/FiltersBar'
import { useToast } from '../../hooks/useToast'
import { usePermissions } from '../../hooks/usePermissions'
import { sampleDocuments } from '../../data/sampleData'
import type { Document } from '../../types'

export default function DocumentVault() {
  const { showToast } = useToast()
  const { isFull } = usePermissions()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [viewDoc, setViewDoc] = useState<Document | null>(null)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'], 'application/msword': ['.doc'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'], 'image/*': ['.jpg', '.jpeg', '.png'] },
    onDrop: (accepted) => {
      setUploadedFiles(accepted)
      showToast(`${accepted.length} file(s) selected`, 'info')
      setUploadOpen(true)
    },
  })

  const filtered = sampleDocuments.filter(d => {
    const q = search.toLowerCase()
    return (!q || d.name.toLowerCase().includes(q) || d.case_number?.toLowerCase().includes(q))
      && (!typeFilter || d.document_type === typeFilter)
  })

  const handleDownload = (doc: Document) => {
    showToast(`Downloading ${doc.name}…`, 'info')
  }

  const handlePrint = (doc: Document) => {
    const win = window.open('', '_blank')
    if (!win) return
    win.document.write(`<html><head><title>${doc.name}</title><style>body{font-family:system-ui;padding:40px}h1{font-size:20px}p{color:#666;font-size:13px}</style></head>
    <body><h1>${doc.name}</h1><p>Type: ${doc.document_type}</p><p>Case: ${doc.case_number ?? '—'}</p><p>Issued by: ${doc.issued_by}</p><p>Status: ${doc.status}</p></body></html>`)
    win.document.close()
    setTimeout(() => { win.print(); win.close() }, 300)
  }

  const docTable = (docs: typeof sampleDocuments) => (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Document</th><th>Type</th><th>Case</th><th>Uploaded</th><th>Issued By</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {docs.length === 0 ? (
            <tr><td colSpan={7}><div className="empty-state"><div className="empty-title">No documents found</div></div></td></tr>
          ) : docs.map(d => (
            <tr key={d.id} style={{ cursor: 'pointer' }} onClick={() => setViewDoc(d)}>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 32, height: 32, background: 'var(--light)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <svg style={{ width: 16, height: 16, fill: 'none', stroke: 'var(--muted)', strokeWidth: 1.5 }} viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </div>
                  <span style={{ fontWeight: 500, fontSize: 13 }}>{d.name}</span>
                </div>
              </td>
              <td><span className="badge badge-blue">{d.document_type}</span></td>
              <td><span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--muted)' }}>{d.case_number ?? '—'}</span></td>
              <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{d.created_at || '2026-03-27'}</td>
              <td style={{ fontSize: 12.5 }}>{d.issued_by}</td>
              <td><DocumentStatusBadge status={d.status} /></td>
              <td onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn btn-sm btn-secondary" onClick={() => setViewDoc(d)}>View</button>
                  <button className="btn btn-sm btn-ghost" onClick={() => handleDownload(d)}>↓</button>
                  <button className="btn btn-sm btn-ghost" onClick={() => handlePrint(d)}>⎙</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const filterBar = (
    <FiltersBar>
      <SearchInput value={search} onChange={setSearch} placeholder="Search documents…" />
      <SelectFilter value={typeFilter} onChange={setTypeFilter} options={[
        {value:'Death Certificate',label:'Death Certificate'},
        {value:'Burial Permit',label:'Burial Permit'},
        {value:'Autopsy Report',label:'Autopsy Report'},
        {value:'Legal Document',label:'Legal Document'},
        {value:'Insurance Form',label:'Insurance Form'},
      ]} placeholder="All Types" />
      {(search || typeFilter) && <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setTypeFilter('') }}>Clear</button>}
    </FiltersBar>
  )

  const tabs = [
    { id: 'all', label: 'All Documents', count: sampleDocuments.length, content: <>{filterBar}{docTable(filtered)}</> },
    { id: 'certs', label: 'Death Certificates', content: docTable(sampleDocuments.filter(d => d.document_type === 'Death Certificate')) },
    { id: 'permits', label: 'Burial Permits', content: docTable(sampleDocuments.filter(d => d.document_type === 'Burial Permit')) },
    { id: 'autopsy', label: 'Autopsy Reports', content: docTable(sampleDocuments.filter(d => d.document_type === 'Autopsy Report')) },
    { id: 'legal', label: 'Legal & Coroner', content: docTable(sampleDocuments.filter(d => d.document_type === 'Legal Document')) },
    { id: 'insurance', label: 'Insurance', content: docTable(sampleDocuments.filter(d => d.document_type === 'Insurance Form')) },
    { id: 'pending', label: 'Pending Review', count: sampleDocuments.filter(d => d.status === 'Pending Review' || d.status === 'Draft').length, content: docTable(sampleDocuments.filter(d => d.status === 'Pending Review' || d.status === 'Draft')) },
    { id: 'expiring', label: 'Expiring Soon', count: sampleDocuments.filter(d => d.status === 'Expired' || d.expiry_date).length, content: docTable(sampleDocuments.filter(d => d.status === 'Expired' || d.expiry_date)) },
  ]

  return (
    <>
      <PageHeader
        title="Document Vault"
        subtitle="Centralised document storage for all cases, certificates and permits"
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Documents' }]}
        actions={
          isFull('documents') && (
          <button className="btn btn-primary" onClick={() => setUploadOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1={12} y1={3} x2={12} y2={15}/></svg>
            Upload Document
          </button>
          )
        }
      />

      <div className="stats-grid mb-20" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
        <StatCard label="Total Documents" value={384} color="blue" onClick={() => { setActiveTab('all'); setSearch(''); setTypeFilter('') }} />
        <StatCard label="Verified" value={341} color="green" onClick={() => { setActiveTab('all'); setSearch(''); setTypeFilter('') }} />
        <StatCard label="Pending Review" value={28} color="amber" onClick={() => setActiveTab('pending')} />
        <StatCard label="Expiring Soon" value={15} color="red" onClick={() => setActiveTab('expiring')} />
      </div>

      {/* Drag-and-drop zone */}
      {isFull('documents') && (
      <div
        {...getRootProps()}
        style={{
          border: `2px dashed ${isDragActive ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: 'var(--radius)',
          padding: '24px',
          textAlign: 'center',
          marginBottom: 20,
          cursor: 'pointer',
          background: isDragActive ? 'var(--accent-dim)' : 'var(--light)',
          transition: 'all 0.2s',
          color: isDragActive ? 'var(--accent)' : 'var(--muted)',
        }}
      >
        <input {...getInputProps()} />
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} style={{ width: 32, height: 32, margin: '0 auto 8px', display: 'block' }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1={12} y1={3} x2={12} y2={15}/></svg>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{isDragActive ? 'Drop to upload' : 'Drag & drop files here'}</div>
        <div style={{ fontSize: 12.5, marginTop: 4 }}>or click to browse — PDF, DOCX, JPG supported</div>
      </div>
      )}

      <div className="card"><Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} /></div>

      {/* Upload Modal */}
      {isFull('documents') && (
      <Modal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload Document" size="md">
        <div className="form-grid">
          <div className="form-group form-full"><label className="form-label">Document Name *</label><input className="form-input" placeholder="e.g. Death Certificate — James Kariuki" defaultValue={uploadedFiles[0]?.name ?? ''} /></div>
          <div className="form-group"><label className="form-label">Document Type *</label>
            <select className="form-select"><option>Death Certificate</option><option>Burial Permit</option><option>Autopsy Report</option><option>Legal Document</option><option>Insurance Form</option><option>Police Abstract</option><option>Medical Report</option><option>Release Form</option></select>
          </div>
          <div className="form-group"><label className="form-label">Linked Case</label>
            <select className="form-select"><option value="">None</option><option>ML2026/041</option><option>ML2026/042</option><option>ML2026/046</option></select>
          </div>
          <div className="form-group"><label className="form-label">Issued By</label><input className="form-input" placeholder="Issuing authority or person" /></div>
          <div className="form-group"><label className="form-label">Issue Date</label><input className="form-input" type="date" /></div>
          <div className="form-group"><label className="form-label">Expiry Date</label><input className="form-input" type="date" /></div>
          {uploadedFiles.length > 0 && (
            <div className="form-group form-full">
              <label className="form-label">Selected Files</label>
              <div style={{ background: 'var(--light)', borderRadius: 'var(--radius-sm)', padding: '10px 14px' }}>
                {uploadedFiles.map((f, i) => (
                  <div key={i} style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between' }}>
                    <span>{f.name}</span>
                    <span style={{ color: 'var(--muted)' }}>{(f.size / 1024).toFixed(0)} KB</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="form-footer form-full">
            <button className="btn btn-ghost" onClick={() => setUploadOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { setUploadOpen(false); setUploadedFiles([]); showToast('Document uploaded successfully', 'success') }}>Upload</button>
          </div>
        </div>
      </Modal>
      )}

      {/* View Document Modal */}
      <Modal isOpen={!!viewDoc} onClose={() => setViewDoc(null)} title={viewDoc?.name ?? ''} size="md">
        {viewDoc && (
          <div>
            <div style={{ background: 'var(--light)', borderRadius: 'var(--radius)', padding: '40px 20px', textAlign: 'center', marginBottom: 20 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth={1.5} style={{ width: 48, height: 48, margin: '0 auto 12px', display: 'block' }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1={16} y1={13} x2={8} y2={13}/><line x1={16} y1={17} x2={8} y2={17}/><polyline points="10 9 9 9 8 9"/></svg>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{viewDoc.name}</div>
              <DocumentStatusBadge status={viewDoc.status} />
            </div>
            {[
              ['Type', viewDoc.document_type],
              ['Case', viewDoc.case_number ?? '—'],
              ['Issued By', viewDoc.issued_by],
              ['Status', viewDoc.status],
              ['Uploaded', viewDoc.created_at || '2026-03-27'],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--muted)', fontSize: 12.5 }}>{l}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-ghost" onClick={() => setViewDoc(null)}>Close</button>
              <button className="btn btn-secondary" onClick={() => handlePrint(viewDoc)}>Print</button>
              <button className="btn btn-primary" onClick={() => handleDownload(viewDoc)}>Download</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
