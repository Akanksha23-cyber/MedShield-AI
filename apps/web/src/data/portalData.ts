export type NavSectionId =
  | 'dashboard'
  | 'medical-records'
  | 'lab-reports'
  | 'medications'
  | 'health-vitals'
  | 'hospital-visits'
  | 'discharge-summaries'
  | 'referrals'
  | 'ai-assistant'
  | 'family-caregivers'
  | 'privacy-consent'
  | 'settings'
  | 'help-support';

export type RecordCategory =
  | 'Medical History'
  | 'Lab Reports'
  | 'Prescriptions'
  | 'Imaging & Scans'
  | 'Discharge Summaries'
  | 'Vaccinations'
  | 'Other Documents';

export interface MedicalDocument {
  id: string;
  releaseId?: string;
  sourceVersion?: number;
  documentName: string;
  category: RecordCategory;
  hospitalId: string;
  hospitalName: string;
  doctor: string;
  date: string; // YYYY-MM-DD
  dateLabel: string;
  source: 'Digital PDF' | 'Hospital EHR' | 'Lab System' | 'Scanned OCR';
  verificationStatus: 'Verified' | 'Pending Review';
  summary: string;
}

export interface PortalLink {
  id: string;
  hospitalId: string;
  hospitalName: string;
  status: 'ACTIVE' | 'REVOKED' | 'SUSPENDED';
  displayName: string;
  mrn: string;
  verifiedAt: string;
  version: number;
}

export interface EncounterSummary {
  id: string;
  hospitalId: string;
  hospitalName: string;
  status: 'DISCHARGED' | 'OUTPATIENT';
  admittedAt: string;
  clinician: string;
  summary: string;
}

export interface SharingGrant {
  id: string;
  type: 'REFERRAL' | 'CONTINUITY_OF_CARE';
  status: 'ACTIVE' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN' | 'REVOKED';
  recipient: string;
  scope: string[];
  purpose: string;
  expiresAt: string;
  version: number;
}

export interface CaregiverGrant {
  id: string;
  recipientEmail: string;
  relationship: string;
  authorityBasis: 'PATIENT_CONSENT' | 'INSTITUTIONAL_PROXY';
  scope: string[];
  status: 'PENDING' | 'ACTIVE' | 'REVOKED' | 'EXPIRED' | 'REJECTED';
  expiresAt: string;
  reason: string;
  version: number;
}

export interface CorrectionRequest {
  id: string;
  category: 'DEMOGRAPHICS' | 'CLINICAL_RECORD' | 'ALLERGY' | 'MEDICATION';
  targetId: string;
  targetLabel: string;
  description: string;
  status: 'OPEN' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'RESOLVED';
  version: number;
  createdAt: string;
}

export interface PatientUploadedDocument {
  id: string;
  title: string;
  category: RecordCategory;
  reportedHospitalName: string;
  documentDate: string;
  description: string;
  status: 'PENDING_REVIEW' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';
  version: number;
}

export interface PortalNotification {
  id: string;
  notificationType: string;
  title: string;
  genericMessage: string;
  targetRoute: NavSectionId;
  timestamp: string;
  readAt: string | null;
}

export interface PrescriptionItem {
  id: string;
  hospitalId: string;
  hospitalName: string;
  name: string;
  doctor: string;
  dateRange: string;
  status: 'Active' | 'Completed';
  dosage: string;
  instructions: string;
  refillsRemaining: number;
}

export const PATIENT_PROFILE = {
  name: 'Aarav Mehta',
  initials: 'AM',
  patientId: 'DEMO-001',
  age: '34 years',
  bloodGroup: 'O+',
  recordedAllergies: 'Pollen',
  knownConditions: 'Not recorded',
  updatedAt: 'Updated 20 Nov 2026',
};

export const HOSPITALS = [
  { id: 'greenfield', name: 'Greenfield Medical Centre' },
  { id: 'st-judes', name: 'St. Jude Community Hospital' },
] as const;

export const MEDICAL_DOCUMENTS: MedicalDocument[] = [
  {
    id: 'doc-1',
    documentName: 'Outpatient Consultation Note',
    category: 'Medical History',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    doctor: 'Dr. Neha Rao',
    date: '2026-11-20',
    dateLabel: '20 Nov 2026',
    source: 'Hospital EHR',
    verificationStatus: 'Verified',
    summary: 'Routine outpatient review. Vitals stable, seasonal allergy noted.',
  },
  {
    id: 'doc-2',
    documentName: 'Complete Blood Count (CBC)',
    category: 'Lab Reports',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    doctor: 'Dr. Neha Rao',
    date: '2026-11-19',
    dateLabel: '19 Nov 2026',
    source: 'Lab System',
    verificationStatus: 'Verified',
    summary: 'Hemoglobin 14.2 g/dL, WBC 6,800/uL, Platelets 240,000/uL — within reference range.',
  },
  {
    id: 'doc-3',
    documentName: 'Cardiology Follow-up Summary',
    category: 'Medical History',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    doctor: 'Dr. Mira Shah',
    date: '2026-11-18',
    dateLabel: '18 Nov 2026',
    source: 'Hospital EHR',
    verificationStatus: 'Verified',
    summary: 'Resting ECG normal sinus rhythm. Blood pressure within target.',
  },
  {
    id: 'doc-4',
    documentName: 'Example prescription A',
    category: 'Prescriptions',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    doctor: 'Dr. Neha Rao',
    date: '2026-11-20',
    dateLabel: '20 Nov 2026',
    source: 'Hospital EHR',
    verificationStatus: 'Verified',
    summary: '1 tablet twice daily after meals for 14 days.',
  },
  {
    id: 'doc-5',
    documentName: 'Chest X-Ray (PA View)',
    category: 'Imaging & Scans',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    doctor: 'Dr. Mira Shah',
    date: '2026-11-16',
    dateLabel: '16 Nov 2026',
    source: 'Digital PDF',
    verificationStatus: 'Verified',
    summary: 'Clear lung fields, normal cardiac silhouette.',
  },
  {
    id: 'doc-6',
    documentName: 'Short-Stay Observation Discharge',
    category: 'Discharge Summaries',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    doctor: 'Dr. Neha Rao',
    date: '2026-11-15',
    dateLabel: '15 Nov 2026',
    source: 'Hospital EHR',
    verificationStatus: 'Verified',
    summary: 'Discharged in stable condition with follow-up in 2 weeks.',
  },
  {
    id: 'doc-7',
    documentName: 'Lipid Profile Panel',
    category: 'Lab Reports',
    hospitalId: 'st-judes',
    hospitalName: 'St. Jude Community Hospital',
    doctor: 'Dr. Arjun Verma',
    date: '2026-11-12',
    dateLabel: '12 Nov 2026',
    source: 'Lab System',
    verificationStatus: 'Verified',
    summary: 'Total cholesterol 178 mg/dL, LDL 102 mg/dL, HDL 52 mg/dL.',
  },
  {
    id: 'doc-8',
    documentName: 'Comprehensive Metabolic Panel',
    category: 'Lab Reports',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    doctor: 'Dr. Neha Rao',
    date: '2026-11-10',
    dateLabel: '10 Nov 2026',
    source: 'Lab System',
    verificationStatus: 'Verified',
    summary: 'Electrolytes, renal, and hepatic markers normal.',
  },
  {
    id: 'doc-9',
    documentName: 'Abdominal Ultrasound',
    category: 'Imaging & Scans',
    hospitalId: 'st-judes',
    hospitalName: 'St. Jude Community Hospital',
    doctor: 'Dr. Arjun Verma',
    date: '2026-11-08',
    dateLabel: '8 Nov 2026',
    source: 'Digital PDF',
    verificationStatus: 'Verified',
    summary: 'Normal liver, gallbladder, and renal appearance.',
  },
  {
    id: 'doc-10',
    documentName: 'Annual Influenza Vaccination',
    category: 'Vaccinations',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    doctor: 'Dr. Neha Rao',
    date: '2026-11-05',
    dateLabel: '5 Nov 2026',
    source: 'Hospital EHR',
    verificationStatus: 'Verified',
    summary: 'Quadrivalent seasonal influenza vaccine administered.',
  },
  {
    id: 'doc-11',
    documentName: 'HbA1c Glycated Hemoglobin',
    category: 'Lab Reports',
    hospitalId: 'st-judes',
    hospitalName: 'St. Jude Community Hospital',
    doctor: 'Dr. Arjun Verma',
    date: '2026-11-02',
    dateLabel: '2 Nov 2026',
    source: 'Scanned OCR',
    verificationStatus: 'Pending Review',
    summary: 'HbA1c 5.4% — awaiting final clinician sign-off.',
  },
  {
    id: 'doc-12',
    documentName: 'Initial Intake & Allergy History',
    category: 'Medical History',
    hospitalId: 'st-judes',
    hospitalName: 'St. Jude Community Hospital',
    doctor: 'Dr. Arjun Verma',
    date: '2026-10-28',
    dateLabel: '28 Oct 2026',
    source: 'Hospital EHR',
    verificationStatus: 'Verified',
    summary: 'Baseline medical history recorded. Mild pollen allergy documented.',
  },
  {
    id: 'doc-13',
    documentName: 'Insurance Pre-Authorization Form',
    category: 'Other Documents',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    doctor: 'Dr. Neha Rao',
    date: '2026-10-24',
    dateLabel: '24 Oct 2026',
    source: 'Digital PDF',
    verificationStatus: 'Verified',
    summary: 'Approved outpatient diagnostic coverage document.',
  },
  {
    id: 'doc-14',
    documentName: 'Signed Consent & Privacy Notice',
    category: 'Other Documents',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    doctor: 'Dr. Neha Rao',
    date: '2026-10-20',
    dateLabel: '20 Oct 2026',
    source: 'Digital PDF',
    verificationStatus: 'Verified',
    summary: 'Patient portal data access consent signed.',
  },
];

export const PRESCRIPTIONS: PrescriptionItem[] = [
  {
    id: 'rx-1',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    name: 'Example prescription A',
    doctor: 'Dr. Neha Rao',
    dateRange: '20 Nov 2026 – 4 Dec 2026',
    status: 'Active',
    dosage: '1 tablet twice daily after meals',
    instructions: 'Continue full 14-day course. Avoid taking on an empty stomach.',
    refillsRemaining: 1,
  },
  {
    id: 'rx-2',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    name: 'Example prescription B',
    doctor: 'Dr. Mira Shah',
    dateRange: '18 Nov 2026 – 2 Dec 2026',
    status: 'Active',
    dosage: '1 capsule once daily in the morning',
    instructions: 'Take with a full glass of water. Monitor blood pressure weekly.',
    refillsRemaining: 2,
  },
  {
    id: 'rx-3',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    name: 'Follow-up prescription',
    doctor: 'Dr. Neha Rao',
    dateRange: '8 Nov 2026 – 15 Nov 2026',
    status: 'Completed',
    dosage: '1 tablet once nightly',
    instructions: 'Short 7-day supportive course completed without adverse reactions.',
    refillsRemaining: 0,
  },
];

export const PORTAL_LINKS: PortalLink[] = [
  {
    id: 'plink_01',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    status: 'ACTIVE',
    displayName: 'Aarav Mehta',
    mrn: 'MRN-GF-001',
    verifiedAt: '20 Oct 2026',
    version: 1,
  },
  {
    id: 'plink_02',
    hospitalId: 'st-judes',
    hospitalName: 'St. Jude Community Hospital',
    status: 'ACTIVE',
    displayName: 'Aarav Mehta',
    mrn: 'MRN-SJ-042',
    verifiedAt: '05 Nov 2026',
    version: 1,
  },
];

export const ENCOUNTER_SUMMARIES: EncounterSummary[] = [
  {
    id: 'enc_01',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    status: 'OUTPATIENT',
    admittedAt: '20 Nov 2026 · 09:00',
    clinician: 'Dr. Neha Rao',
    summary: 'Released outpatient consultation summary. Vitals stable; seasonal pollen allergy documented.',
  },
  {
    id: 'enc_02',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    status: 'DISCHARGED',
    admittedAt: '15 Nov 2026 · 14:30',
    clinician: 'Dr. Neha Rao',
    summary: 'Short-stay observation discharge summary released. Follow-up scheduled in 2 weeks.',
  },
];

export const INITIAL_SHARING_GRANTS: SharingGrant[] = [
  {
    id: 'grant_01',
    type: 'REFERRAL',
    status: 'ACTIVE',
    recipient: 'St. Jude Community Hospital',
    scope: ['DISCHARGE_SUMMARY', 'LAB_REPORTS'],
    purpose: 'CONTINUITY_OF_CARE',
    expiresAt: '31 Dec 2026',
    version: 1,
  },
];

export const INITIAL_CAREGIVER_GRANTS: CaregiverGrant[] = [
  {
    id: 'cg_01',
    recipientEmail: 'caregiver@example.test',
    relationship: 'Spouse',
    authorityBasis: 'PATIENT_CONSENT',
    scope: ['RELEASED_SUMMARIES'],
    status: 'PENDING',
    expiresAt: '31 Dec 2026',
    reason: 'Patient requested support',
    version: 1,
  },
];

export const INITIAL_CORRECTION_REQUESTS: CorrectionRequest[] = [
  {
    id: 'cor_01',
    category: 'DEMOGRAPHICS',
    targetId: 'DEMO-001',
    targetLabel: 'Patient Health Profile',
    description: 'Confirm emergency contact phone number formatting.',
    status: 'OPEN',
    version: 1,
    createdAt: '19 Nov 2026',
  },
];

export const INITIAL_UPLOADED_DOCUMENTS: PatientUploadedDocument[] = [
  {
    id: 'up_01',
    title: 'Prior Eye Clinic Prescription',
    category: 'Other Documents',
    reportedHospitalName: 'City Vision Clinic',
    documentDate: '2026-10-12',
    description: 'Submitted for clinician verification before release.',
    status: 'PENDING_REVIEW',
    version: 1,
  },
];

export const PORTAL_NOTIFICATIONS: PortalNotification[] = [
  {
    id: 'notif-1',
    notificationType: 'RECORD_RELEASE',
    title: 'New released summary available in your portal',
    genericMessage: 'A new verified document has been released to your account.',
    targetRoute: 'medical-records',
    timestamp: '20 Nov 2026 · 09:15',
    readAt: null,
  },
  {
    id: 'notif-2',
    notificationType: 'CAREGIVER_GRANT',
    title: 'Caregiver access invitation status updated',
    genericMessage: 'Check Family & Caregivers for current grant status.',
    targetRoute: 'family-caregivers',
    timestamp: '19 Nov 2026 · 16:40',
    readAt: null,
  },
];
