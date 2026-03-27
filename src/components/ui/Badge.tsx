import type { CaseStatus, AutopsyStatus, InvoiceStatus, StockStatus, CasePriority, VehicleStatus, DocumentStatus, StaffStatus } from '../../types'

type BadgeVariant = 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'gray' | 'teal' | 'orange'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}

export function Badge({ children, variant = 'gray', className = '' }: BadgeProps) {
  return (
    <span className={`badge badge-${variant} ${className}`}>
      {children}
    </span>
  )
}

// ─── Auto-coloured status helpers ─────────────────

export function CaseStatusBadge({ status }: { status: CaseStatus }) {
  const map: Record<CaseStatus, BadgeVariant> = {
    'Admitted': 'blue',
    'In Preparation': 'amber',
    'Awaiting Autopsy': 'purple',
    'Embalming': 'orange',
    'Released': 'green',
    'Awaiting Release': 'teal',
    'Pending': 'gray',
    'On Hold': 'gray',
  }
  return <Badge variant={map[status] ?? 'gray'}>{status}</Badge>
}

export function PriorityBadge({ priority }: { priority: CasePriority }) {
  const map: Record<CasePriority, BadgeVariant> = {
    Normal: 'gray',
    High: 'amber',
    Urgent: 'red',
  }
  return <Badge variant={map[priority]}>{priority}</Badge>
}

export function AutopsyStatusBadge({ status }: { status: AutopsyStatus }) {
  const map: Record<AutopsyStatus, BadgeVariant> = {
    'Requested': 'gray',
    'Approved': 'blue',
    'Scheduled': 'teal',
    'In Progress': 'blue',
    'Specimens Pending': 'amber',
    'Report Draft': 'amber',
    'Under Review': 'purple',
    'Completed': 'green',
    'Released': 'green',
  }
  return <Badge variant={map[status] ?? 'gray'}>{status}</Badge>
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const map: Record<InvoiceStatus, BadgeVariant> = {
    Draft: 'gray',
    Sent: 'blue',
    Paid: 'green',
    Partial: 'amber',
    Overdue: 'red',
    Cancelled: 'gray',
  }
  return <Badge variant={map[status]}>{status}</Badge>
}

export function StockStatusBadge({ status }: { status: StockStatus }) {
  const map: Record<StockStatus, BadgeVariant> = {
    Adequate: 'green',
    Low: 'amber',
    Critical: 'red',
    'Out of Stock': 'red',
    'Expiring Soon': 'orange',
  }
  return <Badge variant={map[status]}>{status}</Badge>
}

export function VehicleStatusBadge({ status }: { status: VehicleStatus }) {
  const map: Record<VehicleStatus, BadgeVariant> = {
    Available: 'green',
    'In Use': 'amber',
    Maintenance: 'red',
    Repair: 'red',
    Retired: 'gray',
  }
  return <Badge variant={map[status]}>{status}</Badge>
}

export function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  const map: Record<DocumentStatus, BadgeVariant> = {
    Verified: 'green',
    'Pending Review': 'amber',
    Draft: 'gray',
    Expired: 'red',
    Rejected: 'red',
  }
  return <Badge variant={map[status]}>{status}</Badge>
}

export function StaffStatusBadge({ status }: { status: StaffStatus }) {
  const map: Record<StaffStatus, BadgeVariant> = {
    Active: 'green',
    'On Leave': 'amber',
    Inactive: 'gray',
    Suspended: 'red',
  }
  return <Badge variant={map[status]}>{status}</Badge>
}
