// ═══════════════════════════════════════════════════
// ROLES
// ═══════════════════════════════════════════════════
export type UserRole =
  | 'owner'
  | 'senior_pathologist'
  | 'pathologist'
  | 'technician'
  | 'admin_officer'
  | 'finance'
  | 'transport'
  | 'security'

export const ROLE_LABELS: Record<UserRole, string> = {
  owner: 'Owner / Director',
  senior_pathologist: 'Senior Pathologist',
  pathologist: 'Pathologist',
  technician: 'Mortuary Technician',
  admin_officer: 'Administrative Officer',
  finance: 'Finance Officer',
  transport: 'Transport Officer',
  security: 'Security Officer',
}

export const ROLE_DEPARTMENTS: Record<UserRole, string> = {
  owner: 'Management',
  senior_pathologist: 'Pathology',
  pathologist: 'Pathology',
  technician: 'Mortuary Tech',
  admin_officer: 'Admin',
  finance: 'Finance',
  transport: 'Transport',
  security: 'Security',
}

// ═══════════════════════════════════════════════════
// MODULE ACCESS
// 'full' | 'view' | false
// ═══════════════════════════════════════════════════
export type AccessLevel = 'full' | 'view' | false

export interface ModulePermissions {
  dashboard: AccessLevel
  deceased: AccessLevel
  'case-tracker': AccessLevel
  autopsy: AccessLevel
  embalming: AccessLevel
  preparation: AccessLevel
  viewing: AccessLevel
  'cold-room': AccessLevel
  release: AccessLevel
  family: AccessLevel
  billing: AccessLevel
  inventory: AccessLevel
  transport: AccessLevel
  staff: AccessLevel
  documents: AccessLevel
  schedule: AccessLevel
  compliance: AccessLevel
  reports: AccessLevel
  'audit-log': AccessLevel
  settings: AccessLevel
  notifications: AccessLevel
}

const PERMISSIONS: Record<UserRole, ModulePermissions> = {
  // ── Owner / Director ── full access to everything
  owner: {
    dashboard: 'full', deceased: 'full', 'case-tracker': 'full',
    autopsy: 'full', embalming: 'full', preparation: 'full', viewing: 'full',
    'cold-room': 'full', release: 'full', family: 'full', billing: 'full',
    inventory: 'full', transport: 'full', staff: 'full', documents: 'full',
    schedule: 'full', compliance: 'full', reports: 'full', 'audit-log': 'full',
    settings: 'full', notifications: 'full',
  },

  // ── Senior Pathologist ── clinical lead; full clinical + admin oversight; no settings
  senior_pathologist: {
    dashboard: 'full', deceased: 'full', 'case-tracker': 'full',
    autopsy: 'full', embalming: 'full', preparation: 'full', viewing: 'full',
    'cold-room': 'full', release: 'full', family: 'full', billing: 'view',
    inventory: 'full', transport: 'view', staff: 'view', documents: 'full',
    schedule: 'full', compliance: 'full', reports: 'full', 'audit-log': 'view',
    settings: false, notifications: 'full',
  },

  // ── Pathologist ── clinical work only; can write autopsies/documents; no billing/release/staff
  pathologist: {
    dashboard: 'full', deceased: 'view', 'case-tracker': 'full',
    autopsy: 'full', embalming: 'view', preparation: 'view', viewing: false,
    'cold-room': 'view', release: false, family: 'view', billing: false,
    inventory: 'view', transport: false, staff: false, documents: 'full',
    schedule: 'full', compliance: 'view', reports: 'view', 'audit-log': false,
    settings: false, notifications: false,
  },

  // ── Mortuary Technician ── hands-on body work; embalming, preparation, cold room, viewing; no billing/release/staff
  technician: {
    dashboard: 'full', deceased: 'view', 'case-tracker': 'full',
    autopsy: false, embalming: 'full', preparation: 'full', viewing: 'full',
    'cold-room': 'full', release: false, family: false, billing: false,
    inventory: 'full', transport: false, staff: false, documents: 'view',
    schedule: 'view', compliance: false, reports: false, 'audit-log': false,
    settings: false, notifications: false,
  },

  // ── Admin Officer ── front-desk & coordination; intake, family, release, viewing, schedule, docs; no clinical
  admin_officer: {
    dashboard: 'full', deceased: 'full', 'case-tracker': 'full',
    autopsy: false, embalming: false, preparation: false, viewing: 'full',
    'cold-room': 'view', release: 'full', family: 'full', billing: 'full',
    inventory: 'view', transport: 'full', staff: false, documents: 'full',
    schedule: 'full', compliance: 'full', reports: 'view', 'audit-log': false,
    settings: false, notifications: 'full',
  },

  // ── Finance Officer ── billing, invoices, payments, reports only; view-only on cases
  finance: {
    dashboard: 'full', deceased: 'view', 'case-tracker': 'view',
    autopsy: false, embalming: false, preparation: false, viewing: false,
    'cold-room': false, release: false, family: 'view', billing: 'full',
    inventory: 'view', transport: false, staff: false, documents: 'view',
    schedule: false, compliance: 'view', reports: 'full', 'audit-log': false,
    settings: false, notifications: false,
  },

  // ── Transport Officer ── transport requests & schedule only; view cases for context
  transport: {
    dashboard: 'full', deceased: 'view', 'case-tracker': 'view',
    autopsy: false, embalming: false, preparation: false, viewing: false,
    'cold-room': false, release: false, family: false, billing: false,
    inventory: false, transport: 'full', staff: false, documents: false,
    schedule: 'view', compliance: false, reports: false, 'audit-log': false,
    settings: false, notifications: false,
  },

  // ── Security Officer ── gate control; view deceased list & release queue; view viewings for access control
  security: {
    dashboard: 'view', deceased: 'view', 'case-tracker': false,
    autopsy: false, embalming: false, preparation: false, viewing: 'view',
    'cold-room': false, release: 'view', family: false, billing: false,
    inventory: false, transport: false, staff: false, documents: false,
    schedule: false, compliance: false, reports: false, 'audit-log': false,
    settings: false, notifications: false,
  },
}

export function getPermissions(role: UserRole): ModulePermissions {
  return PERMISSIONS[role] ?? PERMISSIONS.security
}

export function canAccess(role: UserRole, module: keyof ModulePermissions): AccessLevel {
  return getPermissions(role)[module]
}

export function isOwnerOrAdmin(role: UserRole): boolean {
  return role === 'owner' || role === 'senior_pathologist'
}
