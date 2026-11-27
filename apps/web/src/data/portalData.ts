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

export interface RecordItem {
  id: string;
  hospitalId: string;
  hospitalName: string;
  title: string;
  doctor: string;
  date: string;
  status: 'Verified' | 'Released';
  summary: string;
}

export const HOSPITALS = [
  { id: 'greenfield', name: 'Greenfield Medical Centre' },
  { id: 'st-judes', name: 'St. Jude Community Hospital' },
] as const;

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
  {
    id: 'rx-4',
    hospitalId: 'st-judes',
    hospitalName: 'St. Jude Community Hospital',
    name: 'Outpatient maintenance prescription',
    doctor: 'Dr. Arjun Verma',
    dateRange: '12 Nov 2026 – 12 Dec 2026',
    status: 'Active',
    dosage: '1 tablet every morning',
    instructions: 'Routine maintenance schedule.',
    refillsRemaining: 1,
  },
];

export const MEDICAL_RECORDS: RecordItem[] = [
  {
    id: 'rec-1',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    title: 'General Consultation Summary',
    doctor: 'Dr. Neha Rao',
    date: '20 Nov 2026',
    status: 'Verified',
    summary: 'Routine outpatient review. Vitals stable, medication plan updated.',
  },
  {
    id: 'rec-2',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    title: 'Cardiology Follow-up Note',
    doctor: 'Dr. Mira Shah',
    date: '18 Nov 2026',
    status: 'Verified',
    summary: 'Blood pressure within target range. Continue current morning regimen.',
  },
];

export const DISCHARGE_SUMMARIES: RecordItem[] = [
  {
    id: 'dis-1',
    hospitalId: 'greenfield',
    hospitalName: 'Greenfield Medical Centre',
    title: 'Short-Stay Observation Discharge',
    doctor: 'Dr. Neha Rao',
    date: '15 Nov 2026',
    status: 'Released',
    summary: 'Discharged in stable condition with follow-up medication and 2-week review.',
  },
];
