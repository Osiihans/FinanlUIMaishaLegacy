// Shared types for the full intake form

export interface AttachedDoc {
  type: string
  file: File
  name: string
}

export interface IntakeFormData {
  // Step 1 — Personal Info
  first_name: string
  middle_name: string
  last_name: string
  alias: string
  gender: string
  marital_status: string
  date_of_birth: string
  date_of_death: string
  time_of_death: string
  is_approximate_date_of_death: boolean
  age_person: string
  is_approximate_age: boolean
  nationality: string
  religion: string
  occupation: string
  priority: string
  status: string

  // Step 2 — Identification Documents (numbers + file uploads)
  national_id: string
  passport_number: string
  birth_certificate_number: string
  death_certificate_number: string
  documents: AttachedDoc[]

  // Step 3 — Residence & Place of Death
  residence_county: string
  residence_sub_county: string
  residence_ward: string
  residence_street: string
  place_of_death: string
  death_location_facility: string
  death_county: string
  death_sub_county: string

  // Step 4 — Medical Info
  primary_cause_of_death: string
  secondary_cause_of_death: string
  icd_10_code: string
  manner_of_death: string
  certifying_doctor: string
  doctor_reg_no: string
  hospital_name: string

  // Step 5 — Body Delivery
  delivered_by: string
  deliverer_id_number: string
  deliverer_relationship: string
  deliverer_phone: string
  delivery_date: string
  delivery_time: string
  transport_type: string
  from_location: string
  police_escort: boolean
  police_officer_name: string
  police_station: string
  ob_number: string
  delivery_notes: string

  // Step 6 — Body Condition
  overall_condition: string
  weight_kg: string
  height_cm: string
  distinguishing_marks: string
  injuries_description: string
  decomposition_level: string
  condition_notes: string

  // Step 7 — Legal & Autopsy
  autopsy_required: boolean
  autopsy_type: string
  police_case_number: string
  coroner_case_number: string
  legal_hold: boolean
  legal_hold_reason: string

  // Step 7b — Special Requirements
  requirement_type: string
  requirement_description: string
  requirement_priority: string
  religious_considerations: string
  cultural_considerations: string

  // Step 8 — Next of Kin
  kin_full_name: string
  kin_relationship: string
  kin_national_id: string
  kin_phone: string
  kin_email: string
  kin_address: string
  kin_authority_level: string
  kin_is_primary: boolean
  kin_can_authorize_release: boolean
  kin_can_make_burial_decisions: boolean
  kin_can_sign_documents: boolean
  kin_notification_preference: string

  // Cold room
  cold_room: string
  admission_notes: string
}

export const defaultIntakeData: IntakeFormData = {
  first_name: '', middle_name: '', last_name: '', alias: '',
  gender: '', marital_status: '', date_of_birth: '', date_of_death: '',
  time_of_death: '', is_approximate_date_of_death: false, age_person: '',
  is_approximate_age: false, nationality: 'Kenyan', religion: '', occupation: '',
  priority: 'Normal', status: 'Admitted',
  national_id: '', passport_number: '', birth_certificate_number: '', death_certificate_number: '',
  documents: [],
  residence_county: '', residence_sub_county: '', residence_ward: '', residence_street: '',
  place_of_death: '', death_location_facility: '', death_county: '', death_sub_county: '',
  primary_cause_of_death: '', secondary_cause_of_death: '', icd_10_code: '',
  manner_of_death: '', certifying_doctor: '', doctor_reg_no: '', hospital_name: '',
  delivered_by: '', deliverer_id_number: '', deliverer_relationship: '', deliverer_phone: '',
  delivery_date: new Date().toISOString().split('T')[0], delivery_time: '',
  transport_type: '', from_location: '', police_escort: false,
  police_officer_name: '', police_station: '', ob_number: '', delivery_notes: '',
  overall_condition: '', weight_kg: '', height_cm: '', distinguishing_marks: '',
  injuries_description: '', decomposition_level: '', condition_notes: '',
  autopsy_required: false, autopsy_type: '', police_case_number: '',
  coroner_case_number: '', legal_hold: false, legal_hold_reason: '',
  requirement_type: '', requirement_description: '', requirement_priority: 'Normal',
  religious_considerations: '', cultural_considerations: '',
  kin_full_name: '', kin_relationship: '', kin_national_id: '', kin_phone: '',
  kin_email: '', kin_address: '', kin_authority_level: 'Primary',
  kin_is_primary: true, kin_can_authorize_release: true,
  kin_can_make_burial_decisions: true, kin_can_sign_documents: true,
  kin_notification_preference: 'Phone',
  cold_room: 'auto', admission_notes: '',
}

export const COUNTIES = [
  'Baringo','Bomet','Bungoma','Busia','Elgeyo Marakwet','Embu','Garissa',
  'Homa Bay','Isiolo','Kajiado','Kakamega','Kericho','Kiambu','Kilifi',
  'Kirinyaga','Kisii','Kisumu','Kitui','Kwale','Laikipia','Lamu','Machakos',
  'Makueni','Mandera','Marsabit','Meru','Migori','Mombasa',"Murang'a",
  'Nairobi','Nakuru','Nandi','Narok','Nyamira','Nyandarua','Nyeri',
  'Samburu','Siaya','Taita Taveta','Tana River','Tharaka Nithi','Trans Nzoia',
  'Turkana','Uasin Gishu','Vihiga','Wajir','West Pokot',
]
