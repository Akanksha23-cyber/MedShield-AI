export type UserRole =
  | 'PLATFORM_ADMIN'
  | 'HOSPITAL_ADMIN'
  | 'RECEPTIONIST'
  | 'WARD_STAFF'
  | 'DOCTOR'
  | 'NURSE'
  | 'LAB_TECH'
  | 'PATIENT'
  | 'CAREGIVER'
  | 'REFERRAL_DOCTOR'
  | 'RESEARCHER';

export type WorkspaceSectionId =
  | 'overview'
  | 'super-admin'
  | 'hospital-admin'
  | 'reception-ward'
  | 'doctor'
  | 'nurse-meds'
  | 'monitoring'
  | 'lab-ocr'
  | 'voice-handoff'
  | 'patient-portal'
  | 'referral-rag'
  | 'research';

export type HospitalApplicationStatus =
  | 'DRAFT'
  | 'UNDER_REVIEW'
  | 'CHANGES_REQUESTED'
  | 'APPROVED'
  | 'REJECTED';

export type HospitalStatus =
  | 'SETUP_PENDING'
  | 'ACTIVE'
  | 'RESTRICTED'
  | 'SUSPENDED';

export type BedStatus = 'AVAILABLE' | 'OCCUPIED' | 'CLEANING' | 'MAINTENANCE';

export type DoseStatus =
  | 'SCHEDULED'
  | 'RESERVED'
  | 'IN_PROGRESS'
  | 'ADMINISTERED'
  | 'BLOCKED'
  | 'CANCELLED';

export type AlertStatus = 'OPEN' | 'ACKNOWLEDGED' | 'ESCALATED' | 'RESOLVED';
export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ReportStatus =
  | 'PROCESSING'
  | 'NEEDS_VERIFICATION'
  | 'VERIFIED'
  | 'RELEASED'
  | 'AMENDED';

export type TelemetryFreshness = 'LIVE' | 'DELAYED' | 'STALE' | 'SIMULATED';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  hospitalId: string | null;
  status: 'ACTIVE' | 'SUSPENDED' | 'BANNED';
  title: string;
}

export interface HospitalApplication {
  id: string;
  legalName: string;
  businessReference: string;
  city: string;
  timezone: string;
  contactEmail: string;
  status: HospitalApplicationStatus;
  submittedAt: string;
  notes?: string;
}

export interface Hospital {
  id: string;
  name: string;
  city: string;
  timezone: string;
  status: HospitalStatus;
  departments: string[];
}

export interface Bed {
  id: string;
  hospitalId: string;
  ward: string;
  room: string;
  bedLabel: string;
  status: BedStatus;
  patientId: string | null;
}

export interface WardTask {
  id: string;
  hospitalId: string;
  ward: string;
  title: string;
  priority: 'ROUTINE' | 'URGENT';
  completed: boolean;
  assignedTo: string;
}

export interface IoTDevice {
  id: string;
  hospitalId: string;
  serial: string;
  type: 'ESP32_MAX30102' | 'SIMULATOR_NODE';
  bedId: string | null;
  freshness: TelemetryFreshness;
  batteryPct: number;
  lastSeen: string;
}

export interface Patient {
  id: string;
  hospitalId: string;
  mrn: string;
  name: string;
  age: number;
  sex: 'F' | 'M' | 'O';
  bloodGroup: string;
  allergies: string[];
  diagnosis: string;
  admissionId: string;
  ward: string;
  bedLabel: string;
  wristbandQr: string;
  attendingDoctor: string;
  admittedAt: string;
  discharged: boolean;
  dischargeSummary?: string;
}

export interface MedicationOrder {
  id: string;
  hospitalId: string;
  patientId: string;
  medicationName: string;
  barcode: string;
  dose: string;
  route: 'IV' | 'PO' | 'IM' | 'SC';
  frequency: string;
  prescribedBy: string;
  createdAt: string;
  interactionWarning?: string;
}

export interface DoseTask {
  id: string;
  orderId: string;
  patientId: string;
  hospitalId: string;
  medicationName: string;
  barcode: string;
  dose: string;
  route: string;
  scheduledFor: string;
  status: DoseStatus;
  reservedBy?: string;
  reservedAt?: string;
  administeredBy?: string;
  administeredAt?: string;
  lockReason?: string;
}

export interface VitalReading {
  id: string;
  patientId: string;
  hospitalId: string;
  deviceId: string;
  hr: number;
  spo2: number;
  tempC: number;
  rr: number;
  systolicBp: number;
  consciousness: 'Alert' | 'CVPU';
  news2Score: number;
  riskLevel: 'LOW' | 'LOW_MEDIUM' | 'MEDIUM' | 'HIGH';
  freshness: TelemetryFreshness;
  recordedAt: string;
}

export interface ClinicalAlert {
  id: string;
  patientId: string;
  hospitalId: string;
  title: string;
  detail: string;
  severity: AlertSeverity;
  status: AlertStatus;
  createdAt: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
}

export interface OcrField {
  key: string;
  label: string;
  extractedValue: string;
  sourceSnippet: string;
  confidence: number;
  verifiedValue: string;
  uncertain: boolean;
}

export interface LabReport {
  id: string;
  patientId: string;
  hospitalId: string;
  title: string;
  sourceType: 'DIGITAL_PDF' | 'PAPER_OCR';
  status: ReportStatus;
  uploadedAt: string;
  verifiedBy?: string;
  fields: OcrField[];
}

export interface VoiceNoteDraft {
  id: string;
  patientId: string;
  hospitalId: string;
  language: 'English' | 'Hindi' | 'Hinglish';
  transcript: string;
  structuredDraft: string;
  confirmed: boolean;
  author: string;
  createdAt: string;
}

export interface ShiftHandoff {
  id: string;
  patientId: string;
  hospitalId: string;
  situation: string;
  background: string;
  assessment: string;
  recommendation: string;
  outgoingNurse: string;
  incomingNurse?: string;
  acknowledgedAt?: string;
  createdAt: string;
}

export interface CaregiverGrant {
  id: string;
  patientId: string;
  caregiverName: string;
  relationship: string;
  scope: string;
  expiresAt: string;
  revoked: boolean;
}

export interface CorrectionRequest {
  id: string;
  patientId: string;
  field: string;
  reason: string;
  status: 'PENDING' | 'REVIEWED';
  createdAt: string;
}

export interface ReferralGrant {
  id: string;
  token: string;
  patientId: string;
  fromHospitalId: string;
  recipientEmail: string;
  recipientName: string;
  purpose: string;
  expiresAt: string;
  revoked: boolean;
  createdBy: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole;
  hospitalId: string | null;
  action: string;
  target: string;
  outcome: 'SUCCESS' | 'DENIED' | 'WARNING';
}
