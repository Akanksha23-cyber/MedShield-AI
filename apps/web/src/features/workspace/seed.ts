import { calculateNews2 } from './news2';
import type {
  AuditEvent,
  Bed,
  CaregiverGrant,
  ClinicalAlert,
  CorrectionRequest,
  DemoUser,
  DoseTask,
  Hospital,
  HospitalApplication,
  IoTDevice,
  LabReport,
  MedicationOrder,
  Patient,
  ReferralGrant,
  ShiftHandoff,
  VitalReading,
  VoiceNoteDraft,
  WardTask,
} from './types';

export const DEMO_USERS: DemoUser[] = [
  { id: 'u-super', name: 'Aarav Mehta', email: 'superadmin@medishield.demo', role: 'PLATFORM_ADMIN', hospitalId: null, status: 'ACTIVE', title: 'Platform Super Admin' },
  { id: 'u-hadmin', name: 'Priya Nair', email: 'admin@apex.demo', role: 'HOSPITAL_ADMIN', hospitalId: 'hosp-apex', status: 'ACTIVE', title: 'Hospital Admin · Apex General' },
  { id: 'u-recep', name: 'Rohan Verma', email: 'reception@apex.demo', role: 'RECEPTIONIST', hospitalId: 'hosp-apex', status: 'ACTIVE', title: 'Front Desk & Intake' },
  { id: 'u-ward', name: 'Suresh Yadav', email: 'ward@apex.demo', role: 'WARD_STAFF', hospitalId: 'hosp-apex', status: 'ACTIVE', title: 'Ward Operations · Ward 4B' },
  { id: 'u-doc', name: 'Dr. Kavita Rao', email: 'doctor@apex.demo', role: 'DOCTOR', hospitalId: 'hosp-apex', status: 'ACTIVE', title: 'Attending Physician · Internal Medicine' },
  { id: 'u-nurse', name: 'Ananya Sharma, RN', email: 'nurse@apex.demo', role: 'NURSE', hospitalId: 'hosp-apex', status: 'ACTIVE', title: 'Charge Nurse · Ward 4B' },
  { id: 'u-lab', name: 'Vikram Joshi', email: 'lab@apex.demo', role: 'LAB_TECH', hospitalId: 'hosp-apex', status: 'ACTIVE', title: 'Senior Lab Technologist' },
  { id: 'u-patient', name: 'Meera Kulkarni', email: 'meera.patient@demo.in', role: 'PATIENT', hospitalId: 'hosp-apex', status: 'ACTIVE', title: 'Patient Portal (Verified)' },
  { id: 'u-caregiver', name: 'Rajesh Kulkarni', email: 'rajesh.caregiver@demo.in', role: 'CAREGIVER', hospitalId: 'hosp-apex', status: 'ACTIVE', title: 'Authorized Caregiver' },
  { id: 'u-ref', name: 'Dr. Siddharth Sen', email: 'referral@citycardio.demo', role: 'REFERRAL_DOCTOR', hospitalId: 'hosp-sunrise', status: 'ACTIVE', title: 'Receiving Cardiologist' },
  { id: 'u-res', name: 'Akanksha Keshri', email: 'research@medishield.demo', role: 'RESEARCHER', hospitalId: null, status: 'ACTIVE', title: 'Clinical AI Researcher' },
];

export const INITIAL_HOSPITALS: Hospital[] = [
  {
    id: 'hosp-apex',
    name: 'Apex General Hospital (Demo)',
    city: 'Bengaluru',
    timezone: 'Asia/Kolkata',
    status: 'ACTIVE',
    departments: ['Internal Medicine', 'Cardiology', 'Critical Care', 'Pathology'],
  },
  {
    id: 'hosp-sunrise',
    name: 'Sunrise Care Institute (Demo)',
    city: 'Pune',
    timezone: 'Asia/Kolkata',
    status: 'SETUP_PENDING',
    departments: ['Emergency', 'General Ward'],
  },
];

export const INITIAL_APPLICATIONS: HospitalApplication[] = [
  {
    id: 'app-101',
    legalName: 'Navjeevan Trust Hospital',
    businessReference: 'REG-MH-2026-4410',
    city: 'Nagpur',
    timezone: 'Asia/Kolkata',
    contactEmail: 'onboarding@navjeevan.demo',
    status: 'UNDER_REVIEW',
    submittedAt: '2026-11-26 09:40 IST',
    notes: 'NABH provisional certificate uploaded for verification.',
  },
  {
    id: 'app-102',
    legalName: 'Metro Heart & Trauma Centre',
    businessReference: 'REG-KA-2026-8821',
    city: 'Mysuru',
    timezone: 'Asia/Kolkata',
    contactEmail: 'director@metroheart.demo',
    status: 'CHANGES_REQUESTED',
    submittedAt: '2026-11-24 16:15 IST',
    notes: 'Awaiting updated biomedical waste & pharmacy license reference.',
  },
];

export const INITIAL_BEDS: Bed[] = [
  { id: 'bed-401', hospitalId: 'hosp-apex', ward: 'Ward 4B', room: '401', bedLabel: '4B-01', status: 'OCCUPIED', patientId: 'pat-1' },
  { id: 'bed-402', hospitalId: 'hosp-apex', ward: 'Ward 4B', room: '402', bedLabel: '4B-02', status: 'OCCUPIED', patientId: 'pat-2' },
  { id: 'bed-403', hospitalId: 'hosp-apex', ward: 'Ward 4B', room: '403', bedLabel: '4B-03', status: 'AVAILABLE', patientId: null },
  { id: 'bed-404', hospitalId: 'hosp-apex', ward: 'Ward 4B', room: '404', bedLabel: '4B-04', status: 'CLEANING', patientId: null },
  { id: 'bed-icu1', hospitalId: 'hosp-apex', ward: 'ICU-A', room: '101', bedLabel: 'ICU-01', status: 'OCCUPIED', patientId: 'pat-3' },
  { id: 'bed-icu2', hospitalId: 'hosp-apex', ward: 'ICU-A', room: '102', bedLabel: 'ICU-02', status: 'MAINTENANCE', patientId: null },
  { id: 'bed-s1', hospitalId: 'hosp-sunrise', ward: 'General', room: '201', bedLabel: 'GEN-01', status: 'AVAILABLE', patientId: null },
];

export const INITIAL_WARD_TASKS: WardTask[] = [
  { id: 'wt-1', hospitalId: 'hosp-apex', ward: 'Ward 4B', title: 'Sanitize & reset Bed 4B-04 after discharge', priority: 'URGENT', completed: false, assignedTo: 'Suresh Yadav' },
  { id: 'wt-2', hospitalId: 'hosp-apex', ward: 'Ward 4B', title: 'Deliver portable pulse oximeter spare to Room 402', priority: 'ROUTINE', completed: false, assignedTo: 'Suresh Yadav' },
  { id: 'wt-3', hospitalId: 'hosp-apex', ward: 'ICU-A', title: 'Check oxygen manifold pressure gauge', priority: 'ROUTINE', completed: true, assignedTo: 'Suresh Yadav' },
];

export const INITIAL_DEVICES: IoTDevice[] = [
  { id: 'dev-esp-01', hospitalId: 'hosp-apex', serial: 'ESP32-MAX-4B01', type: 'ESP32_MAX30102', bedId: 'bed-401', freshness: 'LIVE', batteryPct: 92, lastSeen: 'Just now' },
  { id: 'dev-sim-02', hospitalId: 'hosp-apex', serial: 'SIM-NODE-4B02', type: 'SIMULATOR_NODE', bedId: 'bed-402', freshness: 'SIMULATED', batteryPct: 100, lastSeen: '2s ago' },
  { id: 'dev-esp-03', hospitalId: 'hosp-apex', serial: 'ESP32-MAX-ICU1', type: 'ESP32_MAX30102', bedId: 'bed-icu1', freshness: 'LIVE', batteryPct: 78, lastSeen: '1s ago' },
];

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'pat-1',
    hospitalId: 'hosp-apex',
    mrn: 'MRN-2026-0412',
    name: 'Meera Kulkarni',
    age: 58,
    sex: 'F',
    bloodGroup: 'O+',
    allergies: ['Penicillin'],
    diagnosis: 'Community-acquired pneumonia · Mild hypoxia',
    admissionId: 'ADM-8841',
    ward: 'Ward 4B',
    bedLabel: '4B-01',
    wristbandQr: 'MS-QR-PAT1-ADM8841',
    attendingDoctor: 'Dr. Kavita Rao',
    admittedAt: '2026-11-25 14:20 IST',
    discharged: false,
  },
  {
    id: 'pat-2',
    hospitalId: 'hosp-apex',
    mrn: 'MRN-2026-0419',
    name: 'Arjun Deshmukh',
    age: 64,
    sex: 'M',
    bloodGroup: 'B+',
    allergies: ['Sulfa drugs'],
    diagnosis: 'Type 2 Diabetes · Post-op glycemic stabilization',
    admissionId: 'ADM-8849',
    ward: 'Ward 4B',
    bedLabel: '4B-02',
    wristbandQr: 'MS-QR-PAT2-ADM8849',
    attendingDoctor: 'Dr. Kavita Rao',
    admittedAt: '2026-11-26 08:10 IST',
    discharged: false,
  },
  {
    id: 'pat-3',
    hospitalId: 'hosp-apex',
    mrn: 'MRN-2026-0398',
    name: 'Lakshmi Iyer',
    age: 71,
    sex: 'F',
    bloodGroup: 'A+',
    allergies: [],
    diagnosis: 'Acute decompensated heart failure · Telemetry watch',
    admissionId: 'ADM-8812',
    ward: 'ICU-A',
    bedLabel: 'ICU-01',
    wristbandQr: 'MS-QR-PAT3-ADM8812',
    attendingDoctor: 'Dr. Kavita Rao',
    admittedAt: '2026-11-24 21:05 IST',
    discharged: false,
  },
];

export const INITIAL_ORDERS: MedicationOrder[] = [
  {
    id: 'ord-1',
    hospitalId: 'hosp-apex',
    patientId: 'pat-1',
    medicationName: 'Azithromycin 500mg',
    barcode: 'MED-AZI-500',
    dose: '500 mg',
    route: 'IV',
    frequency: 'Q24H',
    prescribedBy: 'Dr. Kavita Rao',
    createdAt: '2026-11-27 08:00 IST',
  },
  {
    id: 'ord-2',
    hospitalId: 'hosp-apex',
    patientId: 'pat-2',
    medicationName: 'Insulin Glargine',
    barcode: 'MED-INS-10U',
    dose: '10 Units',
    route: 'SC',
    frequency: 'QHS',
    prescribedBy: 'Dr. Kavita Rao',
    createdAt: '2026-11-27 09:15 IST',
  },
  {
    id: 'ord-3',
    hospitalId: 'hosp-apex',
    patientId: 'pat-3',
    medicationName: 'Furosemide 40mg',
    barcode: 'MED-FUR-040',
    dose: '40 mg',
    route: 'IV',
    frequency: 'BID',
    prescribedBy: 'Dr. Kavita Rao',
    createdAt: '2026-11-27 07:30 IST',
  },
];

export const INITIAL_DOSES: DoseTask[] = [
  {
    id: 'dose-1',
    orderId: 'ord-1',
    patientId: 'pat-1',
    hospitalId: 'hosp-apex',
    medicationName: 'Azithromycin 500mg',
    barcode: 'MED-AZI-500',
    dose: '500 mg',
    route: 'IV',
    scheduledFor: '22:30 IST',
    status: 'SCHEDULED',
  },
  {
    id: 'dose-2',
    orderId: 'ord-2',
    patientId: 'pat-2',
    hospitalId: 'hosp-apex',
    medicationName: 'Insulin Glargine',
    barcode: 'MED-INS-10U',
    dose: '10 Units',
    route: 'SC',
    scheduledFor: '22:45 IST',
    status: 'SCHEDULED',
  },
  {
    id: 'dose-3',
    orderId: 'ord-3',
    patientId: 'pat-3',
    hospitalId: 'hosp-apex',
    medicationName: 'Furosemide 40mg',
    barcode: 'MED-FUR-040',
    dose: '40 mg',
    route: 'IV',
    scheduledFor: '20:00 IST',
    status: 'ADMINISTERED',
    administeredBy: 'Ananya Sharma, RN',
    administeredAt: '20:04 IST',
  },
];

function makeVital(
  id: string,
  patientId: string,
  deviceId: string,
  hr: number,
  spo2: number,
  tempC: number,
  rr: number,
  systolicBp: number,
  freshness: VitalReading['freshness'],
  recordedAt: string
): VitalReading {
  const n = calculateNews2({ hr, spo2, tempC, rr, systolicBp, consciousness: 'Alert' });
  return {
    id,
    patientId,
    hospitalId: 'hosp-apex',
    deviceId,
    hr,
    spo2,
    tempC,
    rr,
    systolicBp,
    consciousness: 'Alert',
    news2Score: n.score,
    riskLevel: n.riskLevel,
    freshness,
    recordedAt,
  };
}

export const INITIAL_VITALS: VitalReading[] = [
  makeVital('vit-1', 'pat-1', 'dev-esp-01', 84, 96, 37.2, 18, 122, 'LIVE', '22:24 IST'),
  makeVital('vit-2', 'pat-2', 'dev-sim-02', 76, 98, 36.8, 16, 128, 'SIMULATED', '22:24 IST'),
  makeVital('vit-3', 'pat-3', 'dev-esp-03', 114, 91, 37.6, 23, 102, 'LIVE', '22:25 IST'),
];

export const INITIAL_ALERTS: ClinicalAlert[] = [
  {
    id: 'alt-1',
    patientId: 'pat-3',
    hospitalId: 'hosp-apex',
    title: 'NEWS2 Score 7 (HIGH) · Desaturation & Tachycardia',
    detail: 'SpO2 91%, HR 114 bpm, RR 23/min on ESP32-MAX-ICU1. Immediate clinician review advised.',
    severity: 'CRITICAL',
    status: 'OPEN',
    createdAt: '22:25 IST',
  },
];

export const INITIAL_REPORTS: LabReport[] = [
  {
    id: 'rep-1',
    patientId: 'pat-1',
    hospitalId: 'hosp-apex',
    title: 'Complete Blood Count & CRP (Paper Scan OCR)',
    sourceType: 'PAPER_OCR',
    status: 'NEEDS_VERIFICATION',
    uploadedAt: '2026-11-27 18:40 IST',
    fields: [
      { key: 'wbc', label: 'WBC Count', extractedValue: '13.4 x10^9/L', sourceSnippet: 'WBC: 13.4 x10^9/L [H]', confidence: 0.98, verifiedValue: '13.4 x10^9/L', uncertain: false },
      { key: 'crp', label: 'C-Reactive Protein', extractedValue: '48.2 mg/L', sourceSnippet: 'CRP (quant): 48.? mg/L', confidence: 0.74, verifiedValue: '48.2 mg/L', uncertain: true },
      { key: 'hb', label: 'Hemoglobin', extractedValue: '11.8 g/dL', sourceSnippet: 'Hb: 11.8 g/dL', confidence: 0.96, verifiedValue: '11.8 g/dL', uncertain: false },
    ],
  },
  {
    id: 'rep-2',
    patientId: 'pat-1',
    hospitalId: 'hosp-apex',
    title: 'Chest X-Ray Radiology Summary (Digital)',
    sourceType: 'DIGITAL_PDF',
    status: 'RELEASED',
    uploadedAt: '2026-11-26 11:15 IST',
    verifiedBy: 'Dr. Kavita Rao',
    fields: [
      { key: 'impression', label: 'Impression', extractedValue: 'Right lower zone consolidation', sourceSnippet: 'Impression: Right lower zone consolidation, no effusion.', confidence: 0.99, verifiedValue: 'Right lower zone consolidation', uncertain: false },
    ],
  },
];

export const INITIAL_VOICE_NOTES: VoiceNoteDraft[] = [
  {
    id: 'vn-1',
    patientId: 'pat-1',
    hospitalId: 'hosp-apex',
    language: 'Hinglish',
    transcript: 'Meera ji ko subah se fever kam hai, SpO2 96% pe stable hai, IV Azithromycin next dose 22:30 pe scheduled hai.',
    structuredDraft: 'Patient Meera Kulkarni afebrile since morning; SpO2 stable at 96% on room air. Next IV Azithromycin 500mg scheduled for 22:30 IST.',
    confirmed: true,
    author: 'Ananya Sharma, RN',
    createdAt: '2026-11-27 21:10 IST',
  },
];

export const INITIAL_HANDOFFS: ShiftHandoff[] = [
  {
    id: 'ho-1',
    patientId: 'pat-1',
    hospitalId: 'hosp-apex',
    situation: 'Meera Kulkarni (58F, Bed 4B-01) admitted for CAP with mild hypoxia, currently stable.',
    background: 'Allergic to Penicillin. Started on IV Azithromycin 500mg Q24H.',
    assessment: 'NEWS2 Score 0 (LOW). CRP 48.2 mg/L pending lab tech verification.',
    recommendation: 'Administer 22:30 IST Azithromycin dose via dual-lock scan; recheck SpO2 at midnight.',
    outgoingNurse: 'Ananya Sharma, RN',
    createdAt: '2026-11-27 22:00 IST',
  },
];

export const INITIAL_CAREGIVER_GRANTS: CaregiverGrant[] = [
  {
    id: 'cg-1',
    patientId: 'pat-1',
    caregiverName: 'Rajesh Kulkarni',
    relationship: 'Spouse',
    scope: 'Released Lab Reports & Discharge Summary',
    expiresAt: '2026-12-05',
    revoked: false,
  },
];

export const INITIAL_CORRECTIONS: CorrectionRequest[] = [
  {
    id: 'cr-1',
    patientId: 'pat-1',
    field: 'Allergy list',
    reason: 'Please confirm Penicillin allergy severity is listed as anaphylaxis.',
    status: 'PENDING',
    createdAt: '2026-11-27 19:05 IST',
  },
];

export const INITIAL_REFERRALS: ReferralGrant[] = [
  {
    id: 'ref-1',
    token: 'REF-APEX-2026-9941',
    patientId: 'pat-1',
    fromHospitalId: 'hosp-apex',
    recipientEmail: 'referral@citycardio.demo',
    recipientName: 'Dr. Siddharth Sen',
    purpose: 'Pulmonology / Cardiology follow-up continuity',
    expiresAt: '2026-12-04',
    revoked: false,
    createdBy: 'Dr. Kavita Rao',
  },
  {
    id: 'ref-expired',
    token: 'REF-EXPIRED-0001',
    patientId: 'pat-2',
    fromHospitalId: 'hosp-apex',
    recipientEmail: 'referral@citycardio.demo',
    recipientName: 'Dr. Siddharth Sen',
    purpose: 'Expired follow-up test token',
    expiresAt: '2025-01-01',
    revoked: false,
    createdBy: 'Dr. Kavita Rao',
  },
];

export const INITIAL_AUDITS: AuditEvent[] = [
  { id: 'aud-1', timestamp: '22:25 IST', actor: 'ESP32-MAX-ICU1', role: 'WARD_STAFF', hospitalId: 'hosp-apex', action: 'ALERT_TRIGGERED', target: 'Lakshmi Iyer (NEWS2=7)', outcome: 'WARNING' },
  { id: 'aud-2', timestamp: '20:04 IST', actor: 'Ananya Sharma, RN', role: 'NURSE', hospitalId: 'hosp-apex', action: 'DOSE_ADMINISTERED', target: 'Furosemide 40mg · pat-3', outcome: 'SUCCESS' },
  { id: 'aud-3', timestamp: '18:40 IST', actor: 'Vikram Joshi', role: 'LAB_TECH', hospitalId: 'hosp-apex', action: 'REPORT_UPLOADED', target: 'CBC & CRP (OCR)', outcome: 'SUCCESS' },
];
