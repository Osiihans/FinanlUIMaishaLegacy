import type {
  PersonalInfo,
  AutopsyCase,
  ColdRoom,
  StaffMember,
  Vehicle,
  Invoice,
  Payment,
  InsuranceClaim,
  PaymentPlan,
  InventoryItem,
  Notification,
  AuditLogEntry,
  ScheduleEvent,
  ReleaseRecord,
  Document,
  TransportRequest,
  PreparationRecord,
} from '../types'

// ─── CASES ────────────────────────────────────────
export const sampleCases: PersonalInfo[] = [
  {
    id: '1',
    case_number: 'ML2026/041',
    first_name: 'James',
    middle_name: 'Ngugi',
    last_name: 'Kariuki',
    gender: 'Male',
    age_person: '67',
    date_of_death: '2026-03-20',
    status: 'In Preparation',
    priority: 'Normal',
    admitted_at: '2026-03-20T08:00:00',
    days_in_care: 4,
    is_approximate_date_of_death: false,
    is_approximate_age: false,
    identifications_docs: [],
    residence_info: [],
    medical_info: [
      {
        id: 'm1', personal_info_id: '1',
        primary_cause_of_death: 'Cardiac Arrest', manner_of_death: 'Natural',
        certifying_doctor: 'Dr. Ochieng', created_at: '', updated_at: '',
        icd_10_code: 'I46.9'
      }
    ],
    body_delivery_info: [],
    body_condition_physical_desc: [],
    legal_autopsy_info: [],
    special_requirements: [],
    next_of_keen_info: [
      {
        id: 'k1', personal_info_id: '1',
        full_name: 'Grace Wanjiku Kariuki', relationship: 'Spouse',
        phone_number: '+254 712 345 678', email: 'grace.k@gmail.com',
        authority_level: 'Primary', is_primary_contact: true,
        can_authorize_release: true, can_make_burial_decisions: true,
        can_sign_documents: true, is_emergency_contact: true,
        created_at: '', updated_at: ''
      }
    ],
    storage_assignment: [{ id: 'sa1', personal_info_id: '1', cold_room_id: 'cr1', slot_id: 's3', cold_room_name: 'Room A', slot_number: 'A-3', assigned_at: '2026-03-20', created_at: '', updated_at: '' }],
    initial_documents: [],
    created_at: '2026-03-20T08:00:00',
    updated_at: '2026-03-24T10:00:00',
  },
  {
    id: '2',
    case_number: 'ML2026/042',
    first_name: 'Mary',
    middle_name: 'Wanjiku',
    last_name: 'Mwangi',
    gender: 'Female',
    age_person: '54',
    date_of_death: '2026-03-21',
    status: 'Awaiting Autopsy',
    priority: 'High',
    admitted_at: '2026-03-21T10:00:00',
    days_in_care: 3,
    is_approximate_date_of_death: false,
    is_approximate_age: false,
    identifications_docs: [],
    residence_info: [],
    medical_info: [],
    body_delivery_info: [],
    body_condition_physical_desc: [],
    legal_autopsy_info: [],
    special_requirements: [],
    next_of_keen_info: [
      {
        id: 'k2', personal_info_id: '2',
        full_name: 'Peter Kiprotich Mwangi', relationship: 'Child',
        phone_number: '+254 733 456 789',
        authority_level: 'Primary', is_primary_contact: true,
        can_authorize_release: true, can_make_burial_decisions: true,
        can_sign_documents: true, is_emergency_contact: true,
        created_at: '', updated_at: ''
      }
    ],
    storage_assignment: [{ id: 'sa2', personal_info_id: '2', cold_room_id: 'cr2', slot_id: 's1', cold_room_name: 'Room B', slot_number: 'B-1', assigned_at: '2026-03-21', created_at: '', updated_at: '' }],
    initial_documents: [],
    created_at: '2026-03-21T10:00:00',
    updated_at: '2026-03-24T10:00:00',
  },
  {
    id: '3',
    case_number: 'ML2026/043',
    first_name: 'John',
    middle_name: 'Kamau',
    last_name: 'Njoroge',
    gender: 'Male',
    age_person: '82',
    date_of_death: '2026-03-22',
    status: 'Released',
    priority: 'Normal',
    admitted_at: '2026-03-22T09:00:00',
    days_in_care: 2,
    is_approximate_date_of_death: false,
    is_approximate_age: false,
    identifications_docs: [],
    residence_info: [],
    medical_info: [],
    body_delivery_info: [],
    body_condition_physical_desc: [],
    legal_autopsy_info: [],
    special_requirements: [],
    next_of_keen_info: [
      {
        id: 'k3', personal_info_id: '3',
        full_name: 'Alice Wangui Kamau', relationship: 'Child',
        phone_number: '+254 744 567 890',
        authority_level: 'Primary', is_primary_contact: true,
        can_authorize_release: true, can_make_burial_decisions: true,
        can_sign_documents: true, is_emergency_contact: true,
        created_at: '', updated_at: ''
      }
    ],
    storage_assignment: [],
    initial_documents: [],
    created_at: '2026-03-22T09:00:00',
    updated_at: '2026-03-24T14:22:00',
  },
  {
    id: '4',
    case_number: 'ML2026/044',
    first_name: 'Agnes',
    middle_name: 'Auma',
    last_name: 'Ochieng',
    gender: 'Female',
    age_person: '38',
    date_of_death: '2026-03-22',
    status: 'Admitted',
    priority: 'Urgent',
    admitted_at: '2026-03-22T08:11:00',
    days_in_care: 2,
    is_approximate_date_of_death: false,
    is_approximate_age: false,
    identifications_docs: [],
    residence_info: [],
    medical_info: [],
    body_delivery_info: [],
    body_condition_physical_desc: [],
    legal_autopsy_info: [],
    special_requirements: [],
    next_of_keen_info: [
      {
        id: 'k4', personal_info_id: '4',
        full_name: 'Victor Aluoch Ochieng', relationship: 'Sibling',
        phone_number: '+254 722 567 890',
        authority_level: 'Primary', is_primary_contact: true,
        can_authorize_release: true, can_make_burial_decisions: true,
        can_sign_documents: true, is_emergency_contact: true,
        created_at: '', updated_at: ''
      }
    ],
    storage_assignment: [{ id: 'sa4', personal_info_id: '4', cold_room_id: 'cr3', slot_id: 's2', cold_room_name: 'Room C', slot_number: 'C-2', assigned_at: '2026-03-22', created_at: '', updated_at: '' }],
    initial_documents: [],
    created_at: '2026-03-22T08:11:00',
    updated_at: '2026-03-24T10:00:00',
  },
  {
    id: '5',
    case_number: 'ML2026/045',
    first_name: 'Samuel',
    middle_name: 'Kipchoge',
    last_name: 'Bett',
    gender: 'Male',
    age_person: '45',
    date_of_death: '2026-03-23',
    status: 'Embalming',
    priority: 'Normal',
    admitted_at: '2026-03-23T07:30:00',
    days_in_care: 1,
    is_approximate_date_of_death: false,
    is_approximate_age: false,
    identifications_docs: [],
    residence_info: [],
    medical_info: [],
    body_delivery_info: [],
    body_condition_physical_desc: [],
    legal_autopsy_info: [],
    special_requirements: [],
    next_of_keen_info: [
      {
        id: 'k5', personal_info_id: '5',
        full_name: 'Ruth Chebet Bett', relationship: 'Spouse',
        phone_number: '+254 700 678 901', email: 'ruth.bett@gmail.com',
        authority_level: 'Primary', is_primary_contact: true,
        can_authorize_release: true, can_make_burial_decisions: true,
        can_sign_documents: true, is_emergency_contact: true,
        created_at: '', updated_at: ''
      }
    ],
    storage_assignment: [{ id: 'sa5', personal_info_id: '5', cold_room_id: 'cr1', slot_id: 's5', cold_room_name: 'Room A', slot_number: 'A-5', assigned_at: '2026-03-23', created_at: '', updated_at: '' }],
    initial_documents: [],
    created_at: '2026-03-23T07:30:00',
    updated_at: '2026-03-24T10:00:00',
  },
  {
    id: '6',
    case_number: 'ML2026/046',
    first_name: 'Fatuma',
    middle_name: 'Hassan',
    last_name: 'Omar',
    gender: 'Female',
    age_person: '29',
    date_of_death: '2026-03-23',
    status: 'Awaiting Autopsy',
    priority: 'High',
    admitted_at: '2026-03-23T08:11:00',
    days_in_care: 1,
    is_approximate_date_of_death: false,
    is_approximate_age: false,
    identifications_docs: [],
    residence_info: [],
    medical_info: [],
    body_delivery_info: [],
    body_condition_physical_desc: [],
    legal_autopsy_info: [],
    special_requirements: [],
    next_of_keen_info: [
      {
        id: 'k6', personal_info_id: '6',
        full_name: 'Hassan Omar Khalif', relationship: 'Parent',
        phone_number: '+254 755 789 012',
        authority_level: 'Primary', is_primary_contact: true,
        can_authorize_release: true, can_make_burial_decisions: true,
        can_sign_documents: true, is_emergency_contact: true,
        created_at: '', updated_at: ''
      }
    ],
    storage_assignment: [{ id: 'sa6', personal_info_id: '6', cold_room_id: 'cr2', slot_id: 's4', cold_room_name: 'Room B', slot_number: 'B-4', assigned_at: '2026-03-23', created_at: '', updated_at: '' }],
    initial_documents: [],
    created_at: '2026-03-23T08:11:00',
    updated_at: '2026-03-24T10:00:00',
  },
]

// ─── COLD ROOMS ───────────────────────────────────
export const sampleColdRooms: ColdRoom[] = [
  {
    id: 'cr1', name: 'Room A', room_number: 'A',
    capacity: 10, current_occupancy: 8,
    temperature_celsius: 2.1,
    temperature_threshold_min: -3, temperature_threshold_max: 2.0,
    status: 'Operational',
    last_maintenance: '2026-03-01', last_calibration: '2026-03-18',
    created_at: '', updated_at: '',
  },
  {
    id: 'cr2', name: 'Room B', room_number: 'B',
    capacity: 10, current_occupancy: 6,
    temperature_celsius: -1.5,
    temperature_threshold_min: -3, temperature_threshold_max: 2.0,
    status: 'Operational',
    last_maintenance: '2026-02-15', last_calibration: '2026-03-10',
    created_at: '', updated_at: '',
  },
  {
    id: 'cr3', name: 'Room C', room_number: 'C',
    capacity: 10, current_occupancy: 5,
    temperature_celsius: -2.5,
    temperature_threshold_min: -3, temperature_threshold_max: 2.0,
    status: 'Operational',
    last_maintenance: '2026-03-05', last_calibration: '2026-03-20',
    created_at: '', updated_at: '',
  },
  {
    id: 'cr4', name: 'Room D', room_number: 'D',
    capacity: 10, current_occupancy: 5,
    temperature_celsius: -3.0,
    temperature_threshold_min: -3, temperature_threshold_max: 2.0,
    status: 'Operational',
    last_maintenance: '2026-03-10', last_calibration: '2026-03-22',
    created_at: '', updated_at: '',
  },
]

// ─── AUTOPSY ──────────────────────────────────────
export const sampleAutopsyCases: AutopsyCase[] = [
  {
    id: 'a1', autopsy_number: 'A-2026-089',
    personal_info_id: '6', case_number: 'ML2026/046',
    deceased_name: 'Fatuma Hassan Omar',
    requested_by: 'Dr. M. Kariuki', requested_date: '2026-03-23',
    scheduled_date: '2026-03-25', scheduled_time: '09:00',
    pathologist_id: 'st1', pathologist_name: 'Dr. M. Kariuki',
    status: 'Scheduled', priority: 'High',
    manner_of_death: 'Unknown', autopsy_type: 'Forensic',
    specimens: [], created_at: '', updated_at: '',
  },
  {
    id: 'a2', autopsy_number: 'A-2026-088',
    personal_info_id: '2', case_number: 'ML2026/042',
    deceased_name: 'Mary Wanjiku Mwangi',
    requested_by: 'Dr. S. Wanjiku', requested_date: '2026-03-22',
    scheduled_date: '2026-03-24', scheduled_time: '14:00',
    pathologist_id: 'st2', pathologist_name: 'Dr. S. Wanjiku',
    status: 'In Progress', priority: 'Normal',
    manner_of_death: 'Natural', autopsy_type: 'Clinical',
    specimens: [], created_at: '', updated_at: '',
  },
  {
    id: 'a3', autopsy_number: 'A-2026-087',
    personal_info_id: '7', case_number: 'ML2026/039',
    deceased_name: 'Otieno Odhiambo',
    requested_by: 'Dr. P. Ochieng', requested_date: '2026-03-19',
    scheduled_date: '2026-03-22', scheduled_time: '11:00',
    pathologist_id: 'st3', pathologist_name: 'Dr. P. Ochieng',
    status: 'Report Draft', priority: 'Normal',
    manner_of_death: 'Accident', autopsy_type: 'Forensic',
    specimens: [], created_at: '', updated_at: '',
  },
]

// ─── STAFF ────────────────────────────────────────
export const sampleStaff: StaffMember[] = [
  { id: 'st1', employee_number: 'EMP-001', first_name: 'Martin', last_name: 'Kariuki', email: 'm.kariuki@lazaro.co.ke', phone: '+254 721 001 001', role: 'Senior Pathologist', department: 'Pathology', status: 'Active', hire_date: '2018-04-01', shift: 'Day', created_at: '', updated_at: '' },
  { id: 'st2', employee_number: 'EMP-002', first_name: 'Susan', last_name: 'Wanjiku', email: 's.wanjiku@lazaro.co.ke', phone: '+254 722 002 002', role: 'Pathologist', department: 'Pathology', status: 'Active', hire_date: '2020-07-15', shift: 'Day', created_at: '', updated_at: '' },
  { id: 'st3', employee_number: 'EMP-003', first_name: 'Paul', last_name: 'Ochieng', email: 'p.ochieng@lazaro.co.ke', phone: '+254 733 003 003', role: 'Pathologist', department: 'Pathology', status: 'Active', hire_date: '2021-02-01', shift: 'Day', created_at: '', updated_at: '' },
  { id: 'st4', employee_number: 'EMP-004', first_name: 'Amos', last_name: 'Odhiambo', phone: '+254 733 003 003', role: 'Mortuary Technician', department: 'Mortuary Tech', status: 'On Leave', hire_date: '2019-09-01', shift: 'Rotating', created_at: '', updated_at: '' },
  { id: 'st5', employee_number: 'EMP-005', first_name: 'Faith', last_name: 'Njeri', email: 'f.njeri@lazaro.co.ke', phone: '+254 744 004 004', role: 'Administrative Officer', department: 'Admin', status: 'Active', hire_date: '2022-01-10', shift: 'Day', created_at: '', updated_at: '' },
  { id: 'st6', employee_number: 'EMP-006', first_name: 'James', last_name: 'Maina', phone: '+254 755 005 005', role: 'Senior Driver', department: 'Transport', status: 'Active', hire_date: '2017-06-01', shift: 'Day', created_at: '', updated_at: '' },
]

// ─── VEHICLES ─────────────────────────────────────
export const sampleVehicles: Vehicle[] = [
  { id: 'v1', registration_number: 'KCA 123A', make: 'Mercedes-Benz', model: 'Sprinter', year: 2020, type: 'Hearse', status: 'Available', assigned_driver_id: 'st6', assigned_driver_name: 'James Maina', current_mileage: 48220, last_service_date: '2026-02-15', created_at: '', updated_at: '' },
  { id: 'v2', registration_number: 'KCB 456B', make: 'Toyota', model: 'HiAce', year: 2019, type: 'Ambulance', status: 'In Use', assigned_driver_name: 'Peter Njoroge', current_mileage: 92450, last_service_date: '2026-01-28', created_at: '', updated_at: '' },
  { id: 'v3', registration_number: 'KCC 789C', make: 'Toyota', model: 'HiAce', year: 2021, type: 'Van', status: 'Available', current_mileage: 34100, last_service_date: '2026-03-01', created_at: '', updated_at: '' },
  { id: 'v4', registration_number: 'KCD 012D', make: 'Toyota', model: 'Corolla', year: 2018, type: 'Family Car', status: 'Maintenance', assigned_driver_name: 'Grace Wanjiku', current_mileage: 121400, last_service_date: '2026-03-22', created_at: '', updated_at: '' },
]

// ─── INVOICES ─────────────────────────────────────
export const sampleInvoices: Invoice[] = [
  { id: 'inv1', invoice_number: 'INV-2026-102', personal_info_id: '1', case_number: 'ML2026/041', family_name: 'Grace Kariuki', invoice_date: '2026-03-20', due_date: '2026-03-17', status: 'Overdue', subtotal: 43750, tax_total: 1250, discount: 0, total_amount: 45000, paid_amount: 0, balance: 45000, line_items: [], created_by: 'Faith Njeri', created_at: '', updated_at: '' },
  { id: 'inv2', invoice_number: 'INV-2026-101', personal_info_id: '3', case_number: 'ML2026/040', family_name: 'Otieno Family', invoice_date: '2026-03-18', due_date: '2026-03-20', status: 'Paid', subtotal: 27885, tax_total: 615, discount: 0, total_amount: 28500, paid_amount: 28500, balance: 0, line_items: [], created_by: 'Faith Njeri', created_at: '', updated_at: '' },
  { id: 'inv3', invoice_number: 'INV-2026-100', personal_info_id: '7', case_number: 'ML2026/039', family_name: 'Mwangi Family', invoice_date: '2026-03-19', due_date: '2026-03-28', status: 'Partial', subtotal: 83000, tax_total: 2000, discount: 0, total_amount: 85000, paid_amount: 50000, balance: 35000, line_items: [], created_by: 'Faith Njeri', created_at: '', updated_at: '' },
]

// ─── INVENTORY ────────────────────────────────────
export const sampleInventory: InventoryItem[] = [
  { id: 'i1', name: 'Formaldehyde Solution 10%', category: 'Chemicals', quantity: 2, unit: 'Litres', reorder_point: 10, status: 'Critical', expiry_date: '2026-06-15', created_at: '', updated_at: '' },
  { id: 'i2', name: 'Surgical Gloves (L)', category: 'PPE', quantity: 15, unit: 'Boxes', reorder_point: 20, status: 'Low', expiry_date: '2027-01-01', created_at: '', updated_at: '' },
  { id: 'i3', name: 'Embalming Fluid', category: 'Chemicals', quantity: 18, unit: 'Litres', reorder_point: 20, status: 'Low', expiry_date: '2026-04-17', created_at: '', updated_at: '' },
  { id: 'i4', name: 'Body Bags (Adult)', category: 'Consumables', quantity: 45, unit: 'Units', reorder_point: 20, status: 'Adequate', created_at: '', updated_at: '' },
  { id: 'i5', name: 'Disposable Aprons', category: 'PPE', quantity: 200, unit: 'Units', reorder_point: 100, status: 'Adequate', created_at: '', updated_at: '' },
  { id: 'i6', name: 'Scalpel Blades #22', category: 'Medical Supplies', quantity: 80, unit: 'Units', reorder_point: 50, status: 'Adequate', expiry_date: '2028-01-01', created_at: '', updated_at: '' },
  { id: 'i7', name: 'Surgical Gloves (M)', category: 'PPE', quantity: 30, unit: 'Boxes', reorder_point: 20, status: 'Adequate', created_at: '', updated_at: '' },
  { id: 'i8', name: 'Disinfectant (5L)', category: 'Chemicals', quantity: 8, unit: 'Cans', reorder_point: 10, status: 'Low', expiry_date: '2026-09-01', created_at: '', updated_at: '' },
]

// ─── NOTIFICATIONS ────────────────────────────────
export const sampleNotifications: Notification[] = [
  { id: 'n1', type: 'alert', title: 'Temperature Alert', message: 'Cold Room A is at 2.1°C — threshold exceeded', module: 'Cold Room', is_read: false, created_at: '2026-03-24T14:00:00' },
  { id: 'n2', type: 'warning', title: 'Autopsy Confirmation Needed', message: 'Autopsy A-2026-089 scheduled for 09:00 tomorrow — pathologist confirmation needed', module: 'Autopsy', is_read: false, created_at: '2026-03-24T13:30:00' },
  { id: 'n3', type: 'warning', title: 'Invoice Overdue', message: 'Invoice INV-2026-102 overdue by 7 days — KES 45,000', module: 'Billing', is_read: false, created_at: '2026-03-24T12:00:00' },
  { id: 'n4', type: 'success', title: 'Body Released', message: 'Case ML2026/043 — Body released successfully to Kamau family', module: 'Release', is_read: true, created_at: '2026-03-24T10:22:00' },
  { id: 'n5', type: 'info', title: 'New Family Contact', message: 'New family contact registered for case ML2026/041', module: 'Family', is_read: true, created_at: '2026-03-23T15:42:00' },
]

// ─── AUDIT LOG ────────────────────────────────────
export const sampleAuditLog: AuditLogEntry[] = [
  { id: 'al1', timestamp: '2026-03-24T14:22:41', user_name: 'Dr. M. Kariuki', action: 'RELEASE', module: 'Case Management', record_id: '3', record_reference: 'ML2026/043', ip_address: '192.168.1.12', details: 'Body released to Kamau family. Authorized by Dr. Kariuki' },
  { id: 'al2', timestamp: '2026-03-24T11:15:08', user_name: 'Dr. S. Wanjiku', action: 'UPDATE', module: 'Autopsy', record_id: 'a2', record_reference: 'A-2026-088', ip_address: '192.168.1.14', details: 'Autopsy report finalized and uploaded' },
  { id: 'al3', timestamp: '2026-03-24T09:40:22', user_name: 'System', action: 'ALERT', module: 'Cold Room', record_id: 'cr1', record_reference: 'Room A', ip_address: '—', details: 'Temperature threshold exceeded: 2.1°C' },
  { id: 'al4', timestamp: '2026-03-24T08:11:05', user_name: 'Faith Njeri', action: 'CREATE', module: 'Case Management', record_id: '6', record_reference: 'ML2026/046', ip_address: '192.168.1.20', details: 'New case admitted: Fatuma Hassan Omar' },
  { id: 'al5', timestamp: '2026-03-23T16:55:33', user_name: 'Dr. M. Kariuki', action: 'LOGIN', module: 'Auth', ip_address: '192.168.1.12', details: 'Successful login from workstation WS-01' },
  { id: 'al6', timestamp: '2026-03-23T15:30:11', user_name: 'Faith Njeri', action: 'INVOICE', module: 'Billing', record_id: 'inv1', record_reference: 'INV-2026-102', ip_address: '192.168.1.20', details: 'Invoice created for ML2026/041 — KES 45,000' },
  { id: 'al7', timestamp: '2026-03-23T12:00:00', user_name: 'System', action: 'BACKUP', module: 'System', ip_address: '—', details: 'Automated daily backup completed successfully' },
]

// ─── SCHEDULE ─────────────────────────────────────
export const sampleScheduleEvents: ScheduleEvent[] = [
  { id: 'se1', title: 'Morning Handover Briefing', event_type: 'Admin', date: '2026-03-24', start_time: '08:00', end_time: '08:30', status: 'Completed', created_at: '' },
  { id: 'se2', title: 'Autopsy A-2026-089 — Fatuma Hassan Omar', event_type: 'Autopsy', date: '2026-03-25', start_time: '09:00', personal_info_id: '6', case_number: 'ML2026/046', status: 'Scheduled', created_at: '' },
  { id: 'se3', title: 'Transport: ML2026/044 — Nairobi Hospital → Mortuary', event_type: 'Transport', date: '2026-03-24', start_time: '11:30', status: 'In Progress', created_at: '' },
  { id: 'se4', title: 'Body Release: ML2026/043 — Kamau Family', event_type: 'Release', date: '2026-03-24', start_time: '14:00', status: 'Completed', created_at: '' },
  { id: 'se5', title: 'Cold Room Maintenance Check', event_type: 'Maintenance', date: '2026-03-24', start_time: '15:30', status: 'Scheduled', created_at: '' },
  { id: 'se6', title: 'Monthly Staff Payroll Processing', event_type: 'Finance', date: '2026-03-31', start_time: '09:00', status: 'Scheduled', created_at: '' },
]

// ─── RELEASE RECORDS ──────────────────────────────
export const sampleReleaseRecords: ReleaseRecord[] = [
  {
    id: 'r1', personal_info_id: '1', case_number: 'ML2026/041',
    deceased_name: 'James Ngugi Kariuki',
    released_to: 'Grace Wanjiku Kariuki', relationship: 'Spouse',
    next_of_kin_id: 'k1', authorized_by: 'Dr. M. Kariuki',
    stage: 'Ready for Release', days_in_care: 4,
    document_checklist: [
      { id: 'rd1', release_id: 'r1', document_type: 'Death Certificate', is_required: true, is_provided: true },
      { id: 'rd2', release_id: 'r1', document_type: 'Medical Cause of Death Certificate', is_required: true, is_provided: true },
      { id: 'rd3', release_id: 'r1', document_type: 'Burial/Cremation Permit', is_required: true, is_provided: false },
      { id: 'rd4', release_id: 'r1', document_type: 'Next of Kin Identity Verification', is_required: true, is_provided: true },
      { id: 'rd5', release_id: 'r1', document_type: 'Release Authorization Form', is_required: true, is_provided: false },
    ],
    created_at: '', updated_at: '',
  },
  {
    id: 'r2', personal_info_id: '5', case_number: 'ML2026/045',
    deceased_name: 'Samuel Kipchoge Bett',
    released_to: 'Ruth Chebet Bett', relationship: 'Spouse',
    next_of_kin_id: 'k5', authorized_by: '',
    stage: 'Docs Pending', days_in_care: 1,
    document_checklist: [
      { id: 'rd6', release_id: 'r2', document_type: 'Death Certificate', is_required: true, is_provided: true },
      { id: 'rd7', release_id: 'r2', document_type: 'Burial Permit', is_required: true, is_provided: false },
      { id: 'rd8', release_id: 'r2', document_type: 'Next of Kin Identity Verification', is_required: true, is_provided: true },
    ],
    created_at: '', updated_at: '',
  },
]

// ─── DOCUMENTS ────────────────────────────────────
export const sampleDocuments: Document[] = [
  { id: 'd1', personal_info_id: '1', case_number: 'ML2026/041', name: 'Death Certificate — James Ngugi', document_type: 'Death Certificate', issued_by: 'Nairobi County Hospital', issued_date: '2026-03-21', status: 'Verified', uploaded_by: 'Faith Njeri', created_at: '', updated_at: '' },
  { id: 'd2', personal_info_id: '3', case_number: 'ML2026/043', name: 'Burial Permit — John Kamau', document_type: 'Burial Permit', issued_by: 'Nairobi County', issued_date: '2026-03-23', status: 'Verified', uploaded_by: 'Faith Njeri', created_at: '', updated_at: '' },
  { id: 'd3', personal_info_id: '2', case_number: 'ML2026/042', name: 'Autopsy Report — A-2026-088', document_type: 'Autopsy Report', issued_by: 'Dr. S. Wanjiku', issued_date: '2026-03-24', status: 'Draft', uploaded_by: 'Dr. S. Wanjiku', created_at: '', updated_at: '' },
  { id: 'd4', personal_info_id: '4', case_number: 'ML2026/044', name: 'Police Abstract — Agnes Ochieng', document_type: 'Police Abstract', issued_by: 'Nairobi Police', issued_date: '2026-03-23', status: 'Pending Review', uploaded_by: 'Faith Njeri', created_at: '', updated_at: '' },
]

// ─── PREPARATION ──────────────────────────────────
export const samplePreparation: PreparationRecord[] = [
  {
    id: 'pr1', personal_info_id: '1', case_number: 'ML2026/041',
    deceased_name: 'James Ngugi Kariuki',
    services_required: ['Embalming', 'Dressing', 'Viewing Prep'],
    assigned_technician_name: 'Amos Odhiambo',
    status: 'In Progress', target_date: '2026-03-25',
    checklist: [],
    created_at: '', updated_at: '',
  },
  {
    id: 'pr2', personal_info_id: '4', case_number: 'ML2026/044',
    deceased_name: 'Agnes Auma Ochieng',
    services_required: ['Basic Preparation', 'Dressing'],
    status: 'Awaiting', target_date: '2026-03-25',
    checklist: [],
    created_at: '', updated_at: '',
  },
  {
    id: 'pr3', personal_info_id: '5', case_number: 'ML2026/045',
    deceased_name: 'Samuel Kipchoge Bett',
    services_required: ['Embalming'],
    assigned_technician_name: 'Tech. Mwangi',
    status: 'Completed', target_date: '2026-03-24',
    checklist: [],
    created_at: '', updated_at: '',
  },
]

// ─── TRANSPORT REQUESTS ───────────────────────────
export const sampleTransportRequests: TransportRequest[] = [
  { id: 'tr1', request_number: 'TR-2026-015', personal_info_id: '4', case_number: 'ML2026/044', request_type: 'Body Collection', from_location: 'Nairobi Hospital', to_location: 'Nairobi County Mortuary', requested_date: '2026-03-24', requested_time: '11:00', assigned_vehicle: 'KCB 456B', assigned_driver: 'Peter Njoroge', status: 'In Transit', requested_by: 'Faith Njeri', created_at: '', updated_at: '' },
  { id: 'tr2', request_number: 'TR-2026-014', request_type: 'Family Transport', from_location: 'Mortuary', to_location: 'Westlands', requested_date: '2026-03-25', requested_time: '10:00', status: 'Pending', requested_by: 'Dr. M. Kariuki', created_at: '', updated_at: '' },
]

// ─── PAYMENTS ─────────────────────────────────────
export const samplePayments: Payment[] = [
  { id: 'pay1', invoice_id: 'inv2', invoice_number: 'INV-2026-101', case_number: 'ML2026/040', amount: 28500, payment_date: '2026-03-20', payment_method: 'MPesa', reference_number: 'QHJ7K2L9', received_by: 'Faith Njeri', receipt_number: 'RCP-2026-089', created_at: '2026-03-20T10:15:00' },
  { id: 'pay2', invoice_id: 'inv3', invoice_number: 'INV-2026-099', case_number: 'ML2026/039', amount: 15000, payment_date: '2026-03-19', payment_method: 'Cash', reference_number: '', received_by: 'Faith Njeri', receipt_number: 'RCP-2026-088', created_at: '2026-03-19T14:30:00' },
  { id: 'pay3', invoice_id: 'inv4', invoice_number: 'INV-2026-098', case_number: 'ML2026/038', amount: 32000, payment_date: '2026-03-18', payment_method: 'Bank Transfer', reference_number: 'BTR-20250318-001', received_by: 'Dr. M. Kariuki', receipt_number: 'RCP-2026-087', created_at: '2026-03-18T09:00:00' },
  { id: 'pay4', invoice_id: 'inv5', invoice_number: 'INV-2026-097', case_number: 'ML2026/037', amount: 8500, payment_date: '2026-03-17', payment_method: 'MPesa', reference_number: 'PLM3N8Q1', received_by: 'Faith Njeri', receipt_number: 'RCP-2026-086', created_at: '2026-03-17T16:45:00' },
]

// ─── INSURANCE CLAIMS ─────────────────────────────
export const sampleClaims: InsuranceClaim[] = [
  { id: 'cl1', claim_number: 'CLM-2026-009', personal_info_id: '1', case_number: 'ML2026/041', provider: 'Jubilee Insurance', policy_number: 'JUB-POL-00123', claim_amount: 45000, approved_amount: 40000, status: 'Approved', submitted_date: '2026-03-21', approved_date: '2026-03-23', created_at: '', updated_at: '' },
  { id: 'cl2', claim_number: 'CLM-2026-008', personal_info_id: '2', case_number: 'ML2026/042', provider: 'AAR Insurance', policy_number: 'AAR-POL-00456', claim_amount: 28000, status: 'Under Review', submitted_date: '2026-03-20', created_at: '', updated_at: '' },
  { id: 'cl3', claim_number: 'CLM-2026-007', personal_info_id: '3', case_number: 'ML2026/040', provider: 'NHIF', policy_number: 'NHIF-00789', claim_amount: 15000, approved_amount: 12000, status: 'Paid', submitted_date: '2026-03-15', approved_date: '2026-03-17', paid_date: '2026-03-19', created_at: '', updated_at: '' },
]

// ─── PAYMENT PLANS ────────────────────────────────
export const samplePaymentPlans: PaymentPlan[] = [
  { id: 'pp1', invoice_id: 'inv1', case_number: 'ML2026/041', family_name: 'Grace Kariuki', total_amount: 45000, down_payment: 10000, remaining_amount: 35000, number_of_installments: 3, installment_amount: 11667, start_date: '2026-04-01', frequency: 'Monthly', status: 'Active', installments: [
    { id: 'pi1', plan_id: 'pp1', due_date: '2026-04-01', amount: 11667, status: 'Pending' },
    { id: 'pi2', plan_id: 'pp1', due_date: '2026-05-01', amount: 11667, status: 'Pending' },
    { id: 'pi3', plan_id: 'pp1', due_date: '2026-06-01', amount: 11666, status: 'Pending' },
  ], created_at: '', updated_at: '' },
  { id: 'pp2', invoice_id: 'inv6', case_number: 'ML2026/036', family_name: 'Omondi Family', total_amount: 60000, down_payment: 20000, remaining_amount: 40000, number_of_installments: 4, installment_amount: 10000, start_date: '2026-03-01', frequency: 'Monthly', status: 'Active', installments: [
    { id: 'pi4', plan_id: 'pp2', due_date: '2026-03-01', amount: 10000, paid_amount: 10000, paid_date: '2026-03-01', status: 'Paid' },
    { id: 'pi5', plan_id: 'pp2', due_date: '2026-04-01', amount: 10000, status: 'Pending' },
  ], created_at: '', updated_at: '' },
]

// ─── SERVICE ITEMS ────────────────────────────────
export const sampleServiceItems = [
  { id: 'svc1', name: 'Cold Storage (per day)', category: 'Storage', unit_price: 1500, tax_rate: 0, description: 'Daily cold room storage fee' },
  { id: 'svc2', name: 'Embalming', category: 'Preparation', unit_price: 15000, tax_rate: 0, description: 'Full embalming service' },
  { id: 'svc3', name: 'Autopsy (Medicolegal)', category: 'Clinical', unit_price: 45000, tax_rate: 0, description: 'Forensic/medicolegal autopsy' },
  { id: 'svc4', name: 'Body Transportation (local)', category: 'Transport', unit_price: 8000, tax_rate: 0, description: 'Within Nairobi county' },
  { id: 'svc5', name: 'Dressing & Cosmetics', category: 'Preparation', unit_price: 5000, tax_rate: 0, description: 'Full dressing and cosmetic preparation' },
  { id: 'svc6', name: 'Death Certificate (copy)', category: 'Documentation', unit_price: 500, tax_rate: 0, description: 'Certified copy of death certificate' },
  { id: 'svc7', name: 'Burial Permit', category: 'Documentation', unit_price: 1000, tax_rate: 0, description: 'County burial permit processing' },
  { id: 'svc8', name: 'Autopsy Report (copy)', category: 'Documentation', unit_price: 2000, tax_rate: 0, description: 'Certified copy of autopsy report' },
]

// ─── HELPER: full name ────────────────────────────
export function getFullName(c: Pick<PersonalInfo, 'first_name' | 'middle_name' | 'last_name'>): string {
  return [c.first_name, c.middle_name, c.last_name].filter(Boolean).join(' ')
}

export function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

export function computeDaysInCare(admitted_at: string): number {
  const admitted = new Date(admitted_at)
  const now = new Date()
  return Math.max(0, Math.floor((now.getTime() - admitted.getTime()) / (1000 * 60 * 60 * 24)))
}
