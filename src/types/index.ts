// ═══════════════════════════════════════════════════
// ENUMS
// ═══════════════════════════════════════════════════

export type Gender = 'Male' | 'Female' | 'Other' | 'Unknown'

export type MaritalStatus = 'Single' | 'Married' | 'Widowed' | 'Divorced' | 'Unknown'

export type MannerOfDeath =
  | 'Natural'
  | 'Accident'
  | 'Homicide'
  | 'Suicide'
  | 'Unknown'
  | 'Pending'

export type CasePriority = 'Normal' | 'High' | 'Urgent'

export type CaseStatus =
  | 'Admitted'
  | 'In Preparation'
  | 'Awaiting Autopsy'
  | 'Embalming'
  | 'Released'
  | 'Awaiting Release'
  | 'Pending'
  | 'On Hold'

export type AutopsyStatus =
  | 'Requested'
  | 'Approved'
  | 'Scheduled'
  | 'In Progress'
  | 'Specimens Pending'
  | 'Report Draft'
  | 'Under Review'
  | 'Completed'
  | 'Released'

export type InvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Partial' | 'Overdue' | 'Cancelled'

export type ClaimStatus = 'Submitted' | 'Under Review' | 'Approved' | 'Rejected' | 'Paid'

export type VehicleStatus = 'Available' | 'In Use' | 'Maintenance' | 'Repair' | 'Retired'

export type VehicleType = 'Hearse' | 'Ambulance' | 'Van' | 'Family Car' | 'Truck' | 'Motorbike'

export type StaffStatus = 'Active' | 'On Leave' | 'Inactive' | 'Suspended'

export type DocumentStatus = 'Verified' | 'Pending Review' | 'Draft' | 'Expired' | 'Rejected'

export type DocumentType =
  | 'Death Certificate'
  | 'Burial Permit'
  | 'Autopsy Report'
  | 'Legal Document'
  | 'Insurance Form'
  | 'Police Abstract'
  | 'Medical Report'
  | 'Release Form'
  | 'Other'

export type RoomStatus = 'Operational' | 'Maintenance' | 'Offline'

export type StockStatus = 'Adequate' | 'Low' | 'Critical' | 'Out of Stock' | 'Expiring Soon'

export type AuditAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'RELEASE'
  | 'LOGIN'
  | 'LOGOUT'
  | 'INVOICE'
  | 'PAYMENT'
  | 'ALERT'
  | 'BACKUP'
  | 'PRINT'

export type RelationshipType =
  | 'Spouse'
  | 'Parent'
  | 'Child'
  | 'Sibling'
  | 'Grandparent'
  | 'Grandchild'
  | 'Uncle/Aunt'
  | 'Nephew/Niece'
  | 'Cousin'
  | 'Friend'
  | 'Other'

export type AuthorityLevel = 'Primary' | 'Secondary' | 'Limited'

export type PreparationStatus = 'Awaiting' | 'In Progress' | 'Completed' | 'On Hold'

export type TransportRequestStatus = 'Pending' | 'Assigned' | 'In Transit' | 'Completed' | 'Cancelled'

// ═══════════════════════════════════════════════════
// IDENTIFICATION & PERSONAL
// ═══════════════════════════════════════════════════

export interface IdentificationDoc {
  id: string
  personal_info_id: string
  national_id?: string
  passport_number?: string
  birth_certificate_number?: string
  death_certificate_number?: string
  created_at: string
  updated_at: string
}

export interface ResidenceInfo {
  id: string
  personal_info_id: string
  county: string
  sub_county: string
  ward?: string
  street_name?: string
  created_at: string
  updated_at: string
}

export interface PlaceOfDeath {
  id: string
  personal_info_id: string
  place_of_death: string
  location_or_facility: string
  county: string
  sub_county: string
  ward?: string
  location_details?: string
  created_at: string
  updated_at: string
}

// ═══════════════════════════════════════════════════
// MEDICAL
// ═══════════════════════════════════════════════════

export interface MedicalInfo {
  id: string
  personal_info_id: string
  primary_cause_of_death: string
  secondary_cause_of_death?: string
  icd_10_code?: string
  manner_of_death: MannerOfDeath
  certifying_doctor: string
  doctor_reg_no?: string
  hospital_name?: string
  created_at: string
  updated_at: string
}

export interface BodyCondition {
  id: string
  personal_info_id: string
  overall_condition: 'Good' | 'Fair' | 'Poor' | 'Decomposed'
  weight_kg?: number
  height_cm?: number
  distinguishing_marks?: string
  injuries_description?: string
  decomposition_level?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface LegalAutopsyInfo {
  id: string
  personal_info_id: string
  autopsy_required: boolean
  autopsy_type?: 'Forensic' | 'Clinical' | 'Academic'
  police_case_number?: string
  coroner_case_number?: string
  legal_hold: boolean
  legal_hold_reason?: string
  created_at: string
  updated_at: string
}

export interface SpecialRequirement {
  id: string
  personal_info_id: string
  requirement_type: string
  description: string
  priority: 'Low' | 'Normal' | 'High' | 'Critical'
  religious_considerations?: string
  cultural_considerations?: string
  created_at: string
  updated_at: string
}

// ═══════════════════════════════════════════════════
// NEXT OF KIN / FAMILY
// ═══════════════════════════════════════════════════

export interface NextOfKinInfo {
  id: string
  personal_info_id: string
  full_name: string
  relationship: RelationshipType
  relationship_detail?: string
  national_id_number?: string
  phone_number: string
  email?: string
  address?: string
  authority_level: AuthorityLevel
  is_primary_contact: boolean
  can_authorize_release: boolean
  can_make_burial_decisions: boolean
  can_sign_documents: boolean
  is_emergency_contact: boolean
  notification_preference?: 'Phone' | 'Email' | 'WhatsApp' | 'SMS'
  created_at: string
  updated_at: string
}

// ═══════════════════════════════════════════════════
// STORAGE
// ═══════════════════════════════════════════════════

export interface ColdRoom {
  id: string
  name: string
  room_number: string
  capacity: number
  current_occupancy: number
  temperature_celsius: number
  temperature_threshold_min: number
  temperature_threshold_max: number
  status: RoomStatus
  last_maintenance?: string
  last_calibration?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface StorageSlot {
  id: string
  cold_room_id: string
  slot_number: string
  row: number
  column: number
  is_occupied: boolean
  personal_info_id?: string
  assigned_at?: string
  created_at: string
  updated_at: string
}

export interface StorageAssignment {
  id: string
  personal_info_id: string
  cold_room_id: string
  slot_id: string
  cold_room_name: string
  slot_number: string
  assigned_at: string
  released_at?: string
  created_at: string
  updated_at: string
}

export interface TemperatureLog {
  id: string
  cold_room_id: string
  temperature_celsius: number
  recorded_at: string
  is_alert: boolean
  alert_message?: string
}

// ═══════════════════════════════════════════════════
// BODY DELIVERY
// ═══════════════════════════════════════════════════

export interface BodyDeliveryInfo {
  id: string
  personal_info_id: string
  delivered_by: string
  id_number?: string
  relationship_to_deceased?: string
  phone_number?: string
  delivery_date: string
  delivery_time?: string
  transport_type: string
  from_location: string
  police_escort: boolean
  police_officer_name?: string
  police_station?: string
  ob_number?: string
  notes?: string
  created_at: string
  updated_at: string
}

// ═══════════════════════════════════════════════════
// MAIN DECEASED / PERSONAL INFO
// ═══════════════════════════════════════════════════

export interface PersonalInfo {
  id: string
  case_number: string
  first_name: string
  middle_name?: string
  last_name: string
  alias?: string
  gender: Gender
  marital_status?: MaritalStatus
  religion?: string
  occupation?: string
  nationality?: string
  date_of_birth?: string
  date_of_death: string
  is_approximate_date_of_death: boolean
  time_of_death?: string
  is_approximate_age: boolean
  age_person?: string
  status: CaseStatus
  priority: CasePriority
  user_id?: string
  admitted_by?: string
  admitted_at: string
  days_in_care?: number

  // Nested relations
  identifications_docs: IdentificationDoc[]
  residence_info: ResidenceInfo[]
  medical_info: MedicalInfo[]
  body_delivery_info: BodyDeliveryInfo[]
  body_condition_physical_desc: BodyCondition[]
  legal_autopsy_info: LegalAutopsyInfo[]
  special_requirements: SpecialRequirement[]
  next_of_keen_info: NextOfKinInfo[]
  storage_assignment: StorageAssignment[]
  initial_documents: Document[]
  burial_items?: BurialItem[]

  created_at: string
  updated_at: string
}

export type PersonalInfoSummary = Pick<
  PersonalInfo,
  | 'id'
  | 'case_number'
  | 'first_name'
  | 'middle_name'
  | 'last_name'
  | 'gender'
  | 'date_of_death'
  | 'status'
  | 'priority'
  | 'admitted_at'
  | 'days_in_care'
  | 'age_person'
  | 'storage_assignment'
  | 'next_of_keen_info'
>

// ═══════════════════════════════════════════════════
// AUTOPSY
// ═══════════════════════════════════════════════════

export interface AutopsyCase {
  id: string
  autopsy_number: string
  personal_info_id: string
  case_number: string
  deceased_name: string
  requested_by: string
  requested_date: string
  approved_by?: string
  approved_date?: string
  scheduled_date?: string
  scheduled_time?: string
  pathologist_id?: string
  pathologist_name?: string
  assistant_pathologist?: string
  status: AutopsyStatus
  autopsy_type?: 'Forensic' | 'Clinical' | 'Academic'
  manner_of_death?: MannerOfDeath
  cause_of_death?: string
  report_url?: string
  report_finalized_at?: string
  priority: CasePriority
  notes?: string
  specimens: Specimen[]
  created_at: string
  updated_at: string
}

export interface Specimen {
  id: string
  autopsy_id: string
  type: string
  description?: string
  collected_at?: string
  collected_by?: string
  lab_reference?: string
  status: 'Collected' | 'Sent to Lab' | 'Results Pending' | 'Results Received'
  result_summary?: string
  created_at: string
}

// ═══════════════════════════════════════════════════
// PREPARATION
// ═══════════════════════════════════════════════════

export interface PreparationRecord {
  id: string
  personal_info_id: string
  case_number: string
  deceased_name: string
  services_required: string[]
  assigned_technician_id?: string
  assigned_technician_name?: string
  status: PreparationStatus
  started_at?: string
  completed_at?: string
  target_date?: string
  notes?: string
  checklist: PreparationChecklistItem[]
  created_at: string
  updated_at: string
}

export interface PreparationChecklistItem {
  id: string
  preparation_id: string
  task: string
  is_completed: boolean
  completed_by?: string
  completed_at?: string
}

// ═══════════════════════════════════════════════════
// RELEASE
// ═══════════════════════════════════════════════════

export interface ReleaseRecord {
  id: string
  personal_info_id: string
  case_number: string
  deceased_name: string
  released_to: string
  relationship: RelationshipType
  next_of_kin_id: string
  authorized_by: string
  released_at?: string
  stage: 'Docs Pending' | 'Authorization Pending' | 'Ready for Release' | 'Released'
  document_checklist: ReleaseDocument[]
  days_in_care: number
  notes?: string
  created_at: string
  updated_at: string
}

export interface ReleaseDocument {
  id: string
  release_id: string
  document_type: string
  is_required: boolean
  is_provided: boolean
  provided_at?: string
  notes?: string
}

// ═══════════════════════════════════════════════════
// BURIAL ITEMS
// ═══════════════════════════════════════════════════

export interface BurialItem {
  id: string
  personal_info_id: string
  item_name: string
  quantity: number
  is_returned: boolean
  returned_to?: string
  returned_at?: string
  notes?: string
  created_at: string
}

// ═══════════════════════════════════════════════════
// BILLING & FINANCE
// ═══════════════════════════════════════════════════

export interface ServiceItem {
  id: string
  name: string
  description?: string
  category: string
  unit_price: number
  unit: string
  tax_rate: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface InvoiceLineItem {
  id: string
  invoice_id: string
  service_item_id: string
  service_name: string
  description?: string
  quantity: number
  unit_price: number
  tax_rate: number
  tax_amount: number
  total: number
}

export interface Invoice {
  id: string
  invoice_number: string
  personal_info_id: string
  case_number: string
  family_name: string
  invoice_date: string
  due_date: string
  status: InvoiceStatus
  subtotal: number
  tax_total: number
  discount: number
  total_amount: number
  paid_amount: number
  balance: number
  payment_method?: string
  notes?: string
  line_items: InvoiceLineItem[]
  created_by: string
  created_at: string
  updated_at: string
}

export interface Payment {
  id: string
  invoice_id: string
  invoice_number: string
  case_number: string
  amount: number
  payment_date: string
  payment_method: 'Cash' | 'MPesa' | 'Bank Transfer' | 'Cheque' | 'Insurance' | 'Other'
  reference_number?: string
  received_by: string
  notes?: string
  receipt_number: string
  created_at: string
}

export interface InsuranceClaim {
  id: string
  claim_number: string
  personal_info_id: string
  case_number: string
  invoice_id?: string
  provider: string
  policy_number: string
  claim_amount: number
  approved_amount?: number
  status: ClaimStatus
  submitted_date: string
  approved_date?: string
  paid_date?: string
  rejection_reason?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface PaymentPlan {
  id: string
  invoice_id: string
  case_number: string
  family_name: string
  total_amount: number
  down_payment: number
  remaining_amount: number
  number_of_installments: number
  installment_amount: number
  start_date: string
  frequency: 'Weekly' | 'Bi-Weekly' | 'Monthly'
  installments: PaymentInstallment[]
  status: 'Active' | 'Completed' | 'Defaulted'
  created_at: string
  updated_at: string
}

export interface PaymentInstallment {
  id: string
  plan_id: string
  due_date: string
  amount: number
  paid_amount?: number
  paid_date?: string
  status: 'Pending' | 'Paid' | 'Overdue'
}

// ═══════════════════════════════════════════════════
// INVENTORY
// ═══════════════════════════════════════════════════

export interface InventoryItem {
  id: string
  name: string
  sku?: string
  category: string
  description?: string
  quantity: number
  unit: string
  reorder_point: number
  reorder_quantity?: number
  unit_cost?: number
  supplier?: string
  supplier_contact?: string
  expiry_date?: string
  batch_number?: string
  location?: string
  status: StockStatus
  created_at: string
  updated_at: string
}

export interface StockMovement {
  id: string
  item_id: string
  item_name: string
  type: 'In' | 'Out' | 'Adjustment' | 'Transfer' | 'Return'
  quantity: number
  quantity_before: number
  quantity_after: number
  reason?: string
  case_reference?: string
  performed_by: string
  performed_at: string
  notes?: string
}

export interface PurchaseOrder {
  id: string
  po_number: string
  supplier: string
  supplier_contact?: string
  items: PurchaseOrderItem[]
  total_cost: number
  status: 'Draft' | 'Submitted' | 'Approved' | 'Received' | 'Cancelled'
  ordered_date?: string
  expected_date?: string
  received_date?: string
  created_by: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface PurchaseOrderItem {
  id: string
  po_id: string
  item_id: string
  item_name: string
  quantity: number
  unit_price: number
  total: number
}

// ═══════════════════════════════════════════════════
// TRANSPORT
// ═══════════════════════════════════════════════════

export interface Vehicle {
  id: string
  registration_number: string
  make: string
  model: string
  year: number
  type: VehicleType
  color?: string
  capacity?: number
  status: VehicleStatus
  assigned_driver_id?: string
  assigned_driver_name?: string
  current_mileage: number
  last_service_date?: string
  next_service_due?: string
  insurance_expiry?: string
  inspection_expiry?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface Driver {
  id: string
  staff_id: string
  full_name: string
  phone: string
  email?: string
  license_number: string
  license_class: string
  license_expiry: string
  status: StaffStatus
  assigned_vehicle_id?: string
  assigned_vehicle?: string
  total_trips: number
  created_at: string
  updated_at: string
}

export interface TransportRequest {
  id: string
  request_number: string
  personal_info_id?: string
  case_number?: string
  request_type: 'Body Collection' | 'Body Transfer' | 'Family Transport' | 'Other'
  from_location: string
  to_location: string
  requested_date: string
  requested_time?: string
  assigned_vehicle_id?: string
  assigned_vehicle?: string
  assigned_driver_id?: string
  assigned_driver?: string
  status: TransportRequestStatus
  distance_km?: number
  actual_departure?: string
  actual_arrival?: string
  notes?: string
  requested_by: string
  created_at: string
  updated_at: string
}

// ═══════════════════════════════════════════════════
// STAFF
// ═══════════════════════════════════════════════════

export interface StaffMember {
  id: string
  employee_number: string
  first_name: string
  last_name: string
  email?: string
  phone: string
  role: string
  department: 'Pathology' | 'Mortuary Tech' | 'Admin' | 'Transport' | 'Security' | 'Other'
  status: StaffStatus
  hire_date: string
  qualification?: string
  registration_number?: string
  address?: string
  emergency_contact?: string
  shift?: 'Day' | 'Night' | 'Rotating'
  salary?: number
  created_at: string
  updated_at: string
}

export interface LeaveRequest {
  id: string
  staff_id: string
  staff_name: string
  type: 'Annual' | 'Sick' | 'Emergency' | 'Compassionate' | 'Maternity' | 'Paternity'
  start_date: string
  end_date: string
  days: number
  reason?: string
  status: 'Pending' | 'Approved' | 'Rejected'
  approved_by?: string
  created_at: string
}

// ═══════════════════════════════════════════════════
// ATTENDANCE
// ═══════════════════════════════════════════════════

export type AttendanceStatus = 'Present' | 'Late' | 'Absent' | 'Half Day' | 'On Leave'

export interface AttendanceRecord {
  id: string
  staff_id: string
  staff_name: string
  department: string
  role: string
  date: string           // YYYY-MM-DD
  clock_in?: string      // ISO timestamp
  clock_out?: string     // ISO timestamp
  duration_minutes?: number
  status: AttendanceStatus
  notes?: string
  recorded_by?: string   // 'system' | staff name
}

// ═══════════════════════════════════════════════════
// DOCUMENTS
// ═══════════════════════════════════════════════════

export interface Document {
  id: string
  personal_info_id?: string
  case_number?: string
  name: string
  document_type: DocumentType
  file_url?: string
  file_size?: number
  mime_type?: string
  issued_by?: string
  issued_date?: string
  expiry_date?: string
  status: DocumentStatus
  verified_by?: string
  verified_at?: string
  notes?: string
  uploaded_by: string
  created_at: string
  updated_at: string
}

// ═══════════════════════════════════════════════════
// SCHEDULE / EVENTS
// ═══════════════════════════════════════════════════

export interface ScheduleEvent {
  id: string
  title: string
  event_type: 'Autopsy' | 'Transport' | 'Release' | 'Admin' | 'Maintenance' | 'Finance' | 'Meeting'
  date: string
  start_time?: string
  end_time?: string
  assigned_to?: string
  personal_info_id?: string
  case_number?: string
  location?: string
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled'
  notes?: string
  created_at: string
}

// ═══════════════════════════════════════════════════
// AUDIT / NOTIFICATIONS
// ═══════════════════════════════════════════════════

export interface AuditLogEntry {
  id: string
  timestamp: string
  user_id?: string
  user_name: string
  action: AuditAction
  module: string
  record_id?: string
  record_reference?: string
  ip_address?: string
  user_agent?: string
  details: string
  changes?: Record<string, { from: unknown; to: unknown }>
}

export interface Notification {
  id: string
  type: 'alert' | 'info' | 'success' | 'warning'
  title: string
  message: string
  module?: string
  record_id?: string
  is_read: boolean
  created_at: string
}

// ═══════════════════════════════════════════════════
// APP STATE
// ═══════════════════════════════════════════════════

export interface AppState {
  sidebarCollapsed: boolean
  notifPanelOpen: boolean
  darkMode: boolean
  currentUser: CurrentUser | null
  notifications: Notification[]
}

export interface CurrentUser {
  id: string
  name: string
  initials: string
  role: string
  department: string
  avatar?: string
}

// ═══════════════════════════════════════════════════
// API RESPONSE WRAPPERS
// ═══════════════════════════════════════════════════

export interface ApiResponse<T> {
  data: T
  message?: string
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

export interface SelectOption {
  value: string
  label: string
}

// ═══════════════════════════════════════════════════
// FILTER / QUERY PARAMS
// ═══════════════════════════════════════════════════

export interface CaseFilters {
  search?: string
  status?: CaseStatus | ''
  priority?: CasePriority | ''
  room?: string
  date_from?: string
  date_to?: string
  page?: number
  per_page?: number
}

export interface InvoiceFilters {
  search?: string
  status?: InvoiceStatus | ''
  date_from?: string
  date_to?: string
  page?: number
}

export interface InventoryFilters {
  search?: string
  category?: string
  stock_status?: StockStatus | ''
}
