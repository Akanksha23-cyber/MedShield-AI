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
