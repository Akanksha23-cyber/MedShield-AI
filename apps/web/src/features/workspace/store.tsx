import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { calculateNews2 } from './news2';
import {
  DEMO_USERS,
  INITIAL_ALERTS,
  INITIAL_APPLICATIONS,
  INITIAL_AUDITS,
  INITIAL_BEDS,
  INITIAL_CAREGIVER_GRANTS,
  INITIAL_CORRECTIONS,
  INITIAL_DEVICES,
  INITIAL_DOSES,
  INITIAL_HANDOFFS,
  INITIAL_HOSPITALS,
  INITIAL_ORDERS,
  INITIAL_PATIENTS,
  INITIAL_REFERRALS,
  INITIAL_REPORTS,
  INITIAL_VITALS,
  INITIAL_VOICE_NOTES,
  INITIAL_WARD_TASKS,
} from './seed';
import type {
  AuditEvent,
  Bed,
  BedStatus,
  CaregiverGrant,
  ClinicalAlert,
  CorrectionRequest,
  DemoUser,
  DoseTask,
  Hospital,
  HospitalApplication,
  HospitalApplicationStatus,
  HospitalStatus,
  IoTDevice,
  LabReport,
  MedicationOrder,
  Patient,
  ReferralGrant,
  ShiftHandoff,
  UserRole,
  VitalReading,
  VoiceNoteDraft,
  WardTask,
} from './types';

function nowIst(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} IST`;
}

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export interface ActionResult {
  ok: boolean;
  message: string;
}

export interface RagAnswer {
  answer: string;
  citations: string[];
  abstained: boolean;
}

interface WorkspaceState {
  currentUser: DemoUser;
  users: DemoUser[];
  hospitals: Hospital[];
  applications: HospitalApplication[];
  beds: Bed[];
  wardTasks: WardTask[];
  devices: IoTDevice[];
  patients: Patient[];
  orders: MedicationOrder[];
  doses: DoseTask[];
  vitals: VitalReading[];
  alerts: ClinicalAlert[];
  reports: LabReport[];
  voiceNotes: VoiceNoteDraft[];
  handoffs: ShiftHandoff[];
  caregiverGrants: CaregiverGrant[];
  corrections: CorrectionRequest[];
  referrals: ReferralGrant[];
  audits: AuditEvent[];
  simulatorRunning: boolean;
}

interface WorkspaceContextValue extends WorkspaceState {
  switchRole: (role: UserRole) => void;
  signInWithEmail: (email: string) => ActionResult;
  submitHospitalApplication: (input: {
    legalName: string;
    businessReference: string;
    city: string;
    timezone: string;
    contactEmail: string;
  }) => ActionResult;
  reviewApplication: (id: string, status: HospitalApplicationStatus, notes?: string) => void;
  setHospitalStatus: (id: string, status: HospitalStatus) => void;
  toggleUserBan: (userId: string) => void;
  setBedStatus: (bedId: string, status: BedStatus) => void;
  toggleWardTask: (taskId: string) => void;
  registerAndAdmitPatient: (input: {
    name: string;
    age: number;
    sex: 'F' | 'M' | 'O';
    bloodGroup: string;
    allergies: string;
    diagnosis: string;
    bedId: string;
  }) => ActionResult;
  createMedicationOrder: (input: {
    patientId: string;
    medicationName: string;
    dose: string;
    route: 'IV' | 'PO' | 'IM' | 'SC';
    frequency: string;
  }) => ActionResult;
  signDischarge: (patientId: string, summary: string) => ActionResult;
  reserveDose: (doseId: string, scannedPatientQr: string, scannedMedBarcode: string, nurseName?: string) => ActionResult;
  confirmDose: (doseId: string) => ActionResult;
  resetDose: (doseId: string) => void;
  setSimulatorRunning: (running: boolean) => void;
  injectDeterioration: (patientId: string) => void;
  recordManualVitals: (patientId: string, hr: number, spo2: number, tempC: number, rr: number, systolicBp: number) => void;
  updateAlertStatus: (alertId: string, status: 'ACKNOWLEDGED' | 'ESCALATED' | 'RESOLVED') => void;
  verifyReport: (reportId: string, editedFields: Record<string, string>, release: boolean) => void;
  uploadMockReport: (patientId: string, title: string, sourceType: 'DIGITAL_PDF' | 'PAPER_OCR') => void;
  addVoiceNote: (patientId: string, language: 'English' | 'Hindi' | 'Hinglish', transcript: string) => void;
  confirmVoiceNote: (noteId: string) => void;
  createHandoff: (patientId: string, sbar: { situation: string; background: string; assessment: string; recommendation: string }) => void;
  acknowledgeHandoff: (handoffId: string) => void;
  createCaregiverGrant: (patientId: string, caregiverName: string, relationship: string, scope: string, expiresAt: string) => void;
  revokeCaregiverGrant: (grantId: string) => void;
  submitCorrection: (patientId: string, field: string, reason: string) => void;
  createReferral: (patientId: string, recipientEmail: string, recipientName: string, purpose: string) => ReferralGrant;
  revokeReferral: (referralId: string) => void;
  redeemReferral: (token: string) => { ok: boolean; message: string; grant?: ReferralGrant; patient?: Patient };
  askScopedRag: (patientId: string, question: string) => RagAnswer;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const USER_STORAGE_KEY = 'medishield.demo.role';

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<DemoUser>(DEMO_USERS[4]); // Default Doctor for rich preview
  const [users, setUsers] = useState<DemoUser[]>(DEMO_USERS);
  const [hospitals, setHospitals] = useState<Hospital[]>(INITIAL_HOSPITALS);
  const [applications, setApplications] = useState<HospitalApplication[]>(INITIAL_APPLICATIONS);
  const [beds, setBeds] = useState<Bed[]>(INITIAL_BEDS);
  const [wardTasks, setWardTasks] = useState<WardTask[]>(INITIAL_WARD_TASKS);
  const [devices] = useState<IoTDevice[]>(INITIAL_DEVICES);
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [orders, setOrders] = useState<MedicationOrder[]>(INITIAL_ORDERS);
  const [doses, setDoses] = useState<DoseTask[]>(INITIAL_DOSES);
  const [vitals, setVitals] = useState<VitalReading[]>(INITIAL_VITALS);
  const [alerts, setAlerts] = useState<ClinicalAlert[]>(INITIAL_ALERTS);
  const [reports, setReports] = useState<LabReport[]>(INITIAL_REPORTS);
  const [voiceNotes, setVoiceNotes] = useState<VoiceNoteDraft[]>(INITIAL_VOICE_NOTES);
  const [handoffs, setHandoffs] = useState<ShiftHandoff[]>(INITIAL_HANDOFFS);
  const [caregiverGrants, setCaregiverGrants] = useState<CaregiverGrant[]>(INITIAL_CAREGIVER_GRANTS);
  const [corrections, setCorrections] = useState<CorrectionRequest[]>(INITIAL_CORRECTIONS);
  const [referrals, setReferrals] = useState<ReferralGrant[]>(INITIAL_REFERRALS);
  const [audits, setAudits] = useState<AuditEvent[]>(INITIAL_AUDITS);
  const [simulatorRunning, setSimulatorRunning] = useState(false);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const savedRole = window.localStorage.getItem(USER_STORAGE_KEY);
        const match = DEMO_USERS.find((u) => u.role === savedRole);
        if (match) setCurrentUser(match);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  function logAudit(action: string, target: string, outcome: AuditEvent['outcome'] = 'SUCCESS', actorOverride?: string) {
    setAudits((prev) => [
      {
        id: uid('aud'),
        timestamp: nowIst(),
        actor: actorOverride ?? currentUser.name,
        role: currentUser.role,
        hospitalId: currentUser.hospitalId,
        action,
        target,
        outcome,
      },
      ...prev.slice(0, 49),
    ]);
  }

  // Live IoT Simulator tick every 3.5 seconds when enabled
  useEffect(() => {
    if (!simulatorRunning) return;
    const timer = setInterval(() => {
      setVitals((prev) =>
        prev.map((v) => {
          const hrDelta = Math.round((Math.random() - 0.5) * 4);
          const spo2Delta = Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0;
          const hr = Math.max(55, Math.min(135, v.hr + hrDelta));
          const spo2 = Math.max(88, Math.min(100, v.spo2 + spo2Delta));
          const n = calculateNews2({
            hr,
            spo2,
            tempC: v.tempC,
            rr: v.rr,
            systolicBp: v.systolicBp,
            consciousness: v.consciousness,
          });
          return {
            ...v,
            hr,
            spo2,
            news2Score: n.score,
            riskLevel: n.riskLevel,
            recordedAt: nowIst(),
          };
        })
      );
    }, 3500);
    return () => clearInterval(timer);
  }, [simulatorRunning]);

  function switchRole(role: UserRole) {
    const found = users.find((u) => u.role === role) ?? DEMO_USERS[0];
    setCurrentUser(found);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(USER_STORAGE_KEY, role);
      }
    } catch {
      // Ignore
    }
    logAudit('ROLE_SESSION_SWITCH', `${found.name} (${role})`, 'SUCCESS', found.name);
  }

  function signInWithEmail(email: string): ActionResult {
    const clean = email.trim().toLowerCase();
    const found = users.find((u) => u.email.toLowerCase() === clean);
    if (found) {
      if (found.status === 'BANNED') {
        logAudit('LOGIN_BLOCKED', found.email, 'DENIED', found.name);
        return { ok: false, message: 'This account has been suspended by Platform Admin.' };
      }
      setCurrentUser(found);
      logAudit('USER_LOGIN', found.email, 'SUCCESS', found.name);
      return { ok: true, message: `Signed in as ${found.name} (${found.role}).` };
    }
    // Allow any sample email to sign in as Hospital Doctor demo
    const fallback = users.find((u) => u.role === 'DOCTOR') ?? DEMO_USERS[4];
    setCurrentUser(fallback);
    logAudit('DEMO_LOGIN', clean, 'SUCCESS', fallback.name);
    return { ok: true, message: `Signed into demo workspace as ${fallback.name}.` };
  }

  function submitHospitalApplication(input: {
    legalName: string;
    businessReference: string;
    city: string;
    timezone: string;
    contactEmail: string;
  }): ActionResult {
    const app: HospitalApplication = {
      id: uid('app'),
      ...input,
      status: 'UNDER_REVIEW',
      submittedAt: nowIst(),
      notes: 'Submitted via public onboarding portal.',
    };
    setApplications((prev) => [app, ...prev]);
    logAudit('HOSPITAL_APPLICATION_SUBMITTED', input.legalName, 'SUCCESS', input.contactEmail);
    return { ok: true, message: `Application ${app.id} submitted for Super Admin review.` };
  }

  function reviewApplication(id: string, status: HospitalApplicationStatus, notes?: string) {
    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status, notes: notes ?? a.notes } : a))
    );
    const app = applications.find((a) => a.id === id);
    if (status === 'APPROVED' && app) {
      const newHosp: Hospital = {
        id: uid('hosp'),
        name: app.legalName,
        city: app.city,
        timezone: app.timezone,
        status: 'ACTIVE',
        departments: ['General Medicine', 'Emergency'],
      };
      setHospitals((prev) => [newHosp, ...prev]);
    }
    logAudit(`APPLICATION_${status}`, app?.legalName ?? id, 'SUCCESS');
  }

  function setHospitalStatus(id: string, status: HospitalStatus) {
    setHospitals((prev) => prev.map((h) => (h.id === id ? { ...h, status } : h)));
    logAudit('HOSPITAL_STATUS_CHANGED', `${id} -> ${status}`, status === 'SUSPENDED' ? 'WARNING' : 'SUCCESS');
  }

  function toggleUserBan(userId: string) {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const nextStatus = u.status === 'BANNED' ? 'ACTIVE' : 'BANNED';
        return { ...u, status: nextStatus };
      })
    );
    logAudit('USER_MODERATION_TOGGLED', userId, 'WARNING');
  }

  function setBedStatus(bedId: string, status: BedStatus) {
    setBeds((prev) => prev.map((b) => (b.id === bedId ? { ...b, status } : b)));
    logAudit('BED_STATUS_UPDATED', `${bedId} -> ${status}`, 'SUCCESS');
  }

  function toggleWardTask(taskId: string) {
    setWardTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)));
    logAudit('WARD_TASK_TOGGLED', taskId, 'SUCCESS');
  }

  function registerAndAdmitPatient(input: {
    name: string;
    age: number;
    sex: 'F' | 'M' | 'O';
    bloodGroup: string;
    allergies: string;
    diagnosis: string;
    bedId: string;
  }): ActionResult {
    const bed = beds.find((b) => b.id === input.bedId);
    if (!bed || bed.status !== 'AVAILABLE') {
      return { ok: false, message: 'Selected bed is not available.' };
    }
    const patId = uid('pat');
    const admId = `ADM-${Math.floor(1000 + Math.random() * 9000)}`;
    const mrn = `MRN-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newPatient: Patient = {
      id: patId,
      hospitalId: bed.hospitalId,
      mrn,
      name: input.name.trim(),
      age: input.age,
      sex: input.sex,
      bloodGroup: input.bloodGroup || 'O+',
      allergies: input.allergies ? input.allergies.split(',').map((s) => s.trim()).filter(Boolean) : [],
      diagnosis: input.diagnosis.trim() || 'Observation & workup',
      admissionId: admId,
      ward: bed.ward,
      bedLabel: bed.bedLabel,
      wristbandQr: `MS-QR-${patId.toUpperCase()}-${admId}`,
      attendingDoctor: 'Dr. Kavita Rao',
      admittedAt: nowIst(),
      discharged: false,
    };
    setPatients((prev) => [newPatient, ...prev]);
    setBeds((prev) =>
      prev.map((b) => (b.id === bed.id ? { ...b, status: 'OCCUPIED', patientId: patId } : b))
    );
    const n = calculateNews2({ hr: 78, spo2: 98, tempC: 36.8, rr: 16, systolicBp: 120, consciousness: 'Alert' });
    setVitals((prev) => [
      {
        id: uid('vit'),
        patientId: patId,
        hospitalId: bed.hospitalId,
        deviceId: 'SIM-INTAKE',
        hr: 78,
        spo2: 98,
        tempC: 36.8,
        rr: 16,
        systolicBp: 120,
        consciousness: 'Alert',
        news2Score: n.score,
        riskLevel: n.riskLevel,
        freshness: 'SIMULATED',
        recordedAt: nowIst(),
      },
      ...prev,
    ]);
    logAudit('PATIENT_ADMITTED', `${newPatient.name} (${mrn}) -> ${bed.bedLabel}`, 'SUCCESS');
    return { ok: true, message: `Admitted ${newPatient.name} (${mrn}) to ${bed.bedLabel}. QR Wristband issued.` };
  }

  function createMedicationOrder(input: {
    patientId: string;
    medicationName: string;
    dose: string;
    route: 'IV' | 'PO' | 'IM' | 'SC';
    frequency: string;
  }): ActionResult {
    const patient = patients.find((p) => p.id === input.patientId);
    if (!patient) return { ok: false, message: 'Patient not found.' };

    // Deterministic allergy safety check
    const medLower = input.medicationName.toLowerCase();
    const matchedAllergy = patient.allergies.find(
      (a) =>
        (a.toLowerCase().includes('penicillin') && (medLower.includes('amoxicillin') || medLower.includes('penicillin') || medLower.includes('ampicillin'))) ||
        (a.toLowerCase().includes('sulfa') && medLower.includes('sulfa'))
    );
    if (matchedAllergy) {
      logAudit('ORDER_BLOCKED_ALLERGY', `${input.medicationName} for ${patient.name}`, 'DENIED');
      return {
        ok: false,
        message: `SAFETY BLOCK: Patient has documented ${matchedAllergy} allergy. Order rejected by server rules.`,
      };
    }

    const barcode = `MED-${input.medicationName.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;
    const orderId = uid('ord');
    const order: MedicationOrder = {
      id: orderId,
      hospitalId: patient.hospitalId,
      patientId: patient.id,
      medicationName: input.medicationName,
      barcode,
      dose: input.dose,
      route: input.route,
      frequency: input.frequency,
      prescribedBy: currentUser.name,
      createdAt: nowIst(),
    };
    const doseTask: DoseTask = {
      id: uid('dose'),
      orderId,
      patientId: patient.id,
      hospitalId: patient.hospitalId,
      medicationName: input.medicationName,
      barcode,
      dose: input.dose,
      route: input.route,
      scheduledFor: 'Due Now',
      status: 'SCHEDULED',
    };
    setOrders((prev) => [order, ...prev]);
    setDoses((prev) => [doseTask, ...prev]);
    logAudit('MEDICATION_ORDERED', `${input.medicationName} (${input.dose}) for ${patient.name}`, 'SUCCESS');
    return { ok: true, message: `Order created (${barcode}) and scheduled dose task queued for nursing.` };
  }

  function signDischarge(patientId: string, summary: string): ActionResult {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return { ok: false, message: 'Patient not found.' };
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, discharged: true, dischargeSummary: summary } : p))
    );
    logAudit('DISCHARGE_SIGNED', `${patient.name} (${patient.mrn})`, 'SUCCESS');
    return { ok: true, message: `Discharge summary signed & released to ${patient.name}'s patient portal.` };
  }

  function reserveDose(
    doseId: string,
    scannedPatientQr: string,
    scannedMedBarcode: string,
    nurseName?: string
  ): ActionResult {
    const dose = doses.find((d) => d.id === doseId);
    if (!dose) return { ok: false, message: 'Dose task not found.' };
    const patient = patients.find((p) => p.id === dose.patientId);
    if (!patient) return { ok: false, message: 'Patient record not found.' };

    const actor = nurseName ?? currentUser.name;

    if (scannedPatientQr.trim() !== patient.wristbandQr) {
      logAudit('DOSE_LOCK_DENIED_PATIENT', `Scanned ${scannedPatientQr} != ${patient.wristbandQr}`, 'DENIED', actor);
      return {
        ok: false,
        message: `409 SAFETY BLOCK: Wristband QR mismatch! Expected ${patient.wristbandQr} (${patient.name}).`,
      };
    }

    if (scannedMedBarcode.trim() !== dose.barcode) {
      logAudit('DOSE_LOCK_DENIED_MED', `Scanned ${scannedMedBarcode} != ${dose.barcode}`, 'DENIED', actor);
      return {
        ok: false,
        message: `409 SAFETY BLOCK: Medication barcode mismatch! Expected ${dose.barcode} (${dose.medicationName}).`,
      };
    }

    if (dose.status === 'RESERVED' || dose.status === 'ADMINISTERED') {
      logAudit('DOSE_LOCK_CONFLICT', `${dose.medicationName} already ${dose.status} by ${dose.reservedBy ?? dose.administeredBy}`, 'DENIED', actor);
      return {
        ok: false,
        message: `409 CONCURRENT LOCK CONFLICT: Dose already ${dose.status} by ${dose.reservedBy ?? dose.administeredBy}.`,
      };
    }

    setDoses((prev) =>
      prev.map((d) =>
        d.id === doseId
          ? { ...d, status: 'RESERVED', reservedBy: actor, reservedAt: nowIst() }
          : d
      )
    );
    logAudit('DOSE_RESERVED', `${dose.medicationName} for ${patient.name}`, 'SUCCESS', actor);
    return { ok: true, message: `200 RESERVED: Dual-lock passed. Dose locked exclusively for ${actor}.` };
  }

  function confirmDose(doseId: string): ActionResult {
    const dose = doses.find((d) => d.id === doseId);
    if (!dose || dose.status !== 'RESERVED') {
      return { ok: false, message: 'Dose must be RESERVED before confirmation.' };
    }
    setDoses((prev) =>
      prev.map((d) =>
        d.id === doseId
          ? { ...d, status: 'ADMINISTERED', administeredBy: currentUser.name, administeredAt: nowIst() }
          : d
      )
    );
    logAudit('DOSE_ADMINISTERED', `${dose.medicationName} (${dose.dose})`, 'SUCCESS');
    return { ok: true, message: `Administration confirmed & logged at ${nowIst()}.` };
  }

  function resetDose(doseId: string) {
    setDoses((prev) =>
      prev.map((d) =>
        d.id === doseId
          ? { ...d, status: 'SCHEDULED', reservedBy: undefined, reservedAt: undefined, administeredBy: undefined, administeredAt: undefined }
          : d
      )
    );
  }

  function injectDeterioration(patientId: string) {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return;
    const hr = 126;
    const spo2 = 89;
    const rr = 25;
    const tempC = 38.6;
    const systolicBp = 94;
    const n = calculateNews2({ hr, spo2, tempC, rr, systolicBp, consciousness: 'Alert' });

    setVitals((prev) =>
      prev.map((v) =>
        v.patientId === patientId
          ? { ...v, hr, spo2, rr, tempC, systolicBp, news2Score: n.score, riskLevel: n.riskLevel, recordedAt: nowIst() }
          : v
      )
    );

    const newAlert: ClinicalAlert = {
      id: uid('alt'),
      patientId,
      hospitalId: patient.hospitalId,
      title: `NEWS2 Score ${n.score} (${n.riskLevel}) · Deterioration Event`,
      detail: `${patient.name} (${patient.bedLabel}): SpO2 ${spo2}%, HR ${hr} bpm, RR ${rr}/min, BP ${systolicBp} mmHg.`,
      severity: 'CRITICAL',
      status: 'OPEN',
      createdAt: nowIst(),
    };
    setAlerts((prev) => [newAlert, ...prev]);
    logAudit('DETERIORATION_ALERT', `${patient.name} NEWS2=${n.score}`, 'WARNING');
  }

  function recordManualVitals(patientId: string, hr: number, spo2: number, tempC: number, rr: number, systolicBp: number) {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return;
    const n = calculateNews2({ hr, spo2, tempC, rr, systolicBp, consciousness: 'Alert' });
    setVitals((prev) =>
      prev.map((v) =>
        v.patientId === patientId
          ? { ...v, hr, spo2, tempC, rr, systolicBp, news2Score: n.score, riskLevel: n.riskLevel, freshness: 'LIVE', recordedAt: nowIst() }
          : v
      )
    );
    if (n.score >= 5) {
      setAlerts((prev) => [
        {
          id: uid('alt'),
          patientId,
          hospitalId: patient.hospitalId,
          title: `NEWS2 Score ${n.score} (${n.riskLevel}) · Manual Vitals Escalation`,
          detail: `${patient.name}: HR ${hr}, SpO2 ${spo2}%, RR ${rr}, BP ${systolicBp}.`,
          severity: n.score >= 7 ? 'CRITICAL' : 'HIGH',
          status: 'OPEN',
          createdAt: nowIst(),
        },
        ...prev,
      ]);
    }
    logAudit('VITALS_RECORDED', `${patient.name} NEWS2=${n.score}`, 'SUCCESS');
  }

  function updateAlertStatus(alertId: string, status: 'ACKNOWLEDGED' | 'ESCALATED' | 'RESOLVED') {
    setAlerts((prev) =>
      prev.map((a) => {
        if (a.id !== alertId) return a;
        return {
          ...a,
          status,
          acknowledgedBy: status === 'ACKNOWLEDGED' ? currentUser.name : a.acknowledgedBy,
          acknowledgedAt: status === 'ACKNOWLEDGED' ? nowIst() : a.acknowledgedAt,
          resolvedAt: status === 'RESOLVED' ? nowIst() : a.resolvedAt,
        };
      })
    );
    logAudit(`ALERT_${status}`, alertId, 'SUCCESS');
  }

  function verifyReport(reportId: string, editedFields: Record<string, string>, release: boolean) {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        return {
          ...r,
          status: release ? 'RELEASED' : 'VERIFIED',
          verifiedBy: currentUser.name,
          fields: r.fields.map((f) => ({
            ...f,
            verifiedValue: editedFields[f.key] ?? f.verifiedValue,
            uncertain: false,
          })),
        };
      })
    );
    logAudit(release ? 'REPORT_RELEASED' : 'REPORT_VERIFIED', reportId, 'SUCCESS');
  }

  function uploadMockReport(patientId: string, title: string, sourceType: 'DIGITAL_PDF' | 'PAPER_OCR') {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return;
    const rep: LabReport = {
      id: uid('rep'),
      patientId,
      hospitalId: patient.hospitalId,
      title: title || 'Serum Electrolytes & Renal Panel',
      sourceType,
      status: 'NEEDS_VERIFICATION',
      uploadedAt: nowIst(),
      fields: [
        { key: 'na', label: 'Sodium (Na+)', extractedValue: '138 mmol/L', sourceSnippet: 'Na+: 138 mmol/L', confidence: 0.97, verifiedValue: '138 mmol/L', uncertain: false },
        { key: 'k', label: 'Potassium (K+)', extractedValue: '4.1 mmol/L', sourceSnippet: 'K+: 4.? mmol/L', confidence: 0.72, verifiedValue: '4.1 mmol/L', uncertain: true },
        { key: 'creat', label: 'Creatinine', extractedValue: '1.0 mg/dL', sourceSnippet: 'Cr: 1.0 mg/dL', confidence: 0.95, verifiedValue: '1.0 mg/dL', uncertain: false },
      ],
    };
    setReports((prev) => [rep, ...prev]);
    logAudit('REPORT_UPLOADED', `${rep.title} (${sourceType})`, 'SUCCESS');
  }

  function addVoiceNote(patientId: string, language: 'English' | 'Hindi' | 'Hinglish', transcript: string) {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return;
    const structured = `[AI Draft · ${language}] ${patient.name}: ${transcript.trim()} (Pending clinician confirmation)`;
    const note: VoiceNoteDraft = {
      id: uid('vn'),
      patientId,
      hospitalId: patient.hospitalId,
      language,
      transcript: transcript.trim(),
      structuredDraft: structured,
      confirmed: false,
      author: currentUser.name,
      createdAt: nowIst(),
    };
    setVoiceNotes((prev) => [note, ...prev]);
    logAudit('VOICE_DRAFT_CREATED', `${patient.name} (${language})`, 'SUCCESS');
  }

  function confirmVoiceNote(noteId: string) {
    setVoiceNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, confirmed: true } : n))
    );
    logAudit('VOICE_DRAFT_CONFIRMED', noteId, 'SUCCESS');
  }

  function createHandoff(
    patientId: string,
    sbar: { situation: string; background: string; assessment: string; recommendation: string }
  ) {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return;
    const ho: ShiftHandoff = {
      id: uid('ho'),
      patientId,
      hospitalId: patient.hospitalId,
      ...sbar,
      outgoingNurse: currentUser.name,
      createdAt: nowIst(),
    };
    setHandoffs((prev) => [ho, ...prev]);
    logAudit('HANDOFF_CREATED', patient.name, 'SUCCESS');
  }

  function acknowledgeHandoff(handoffId: string) {
    setHandoffs((prev) =>
      prev.map((h) =>
        h.id === handoffId ? { ...h, incomingNurse: currentUser.name, acknowledgedAt: nowIst() } : h
      )
    );
    logAudit('HANDOFF_ACKNOWLEDGED', handoffId, 'SUCCESS');
  }

  function createCaregiverGrant(
    patientId: string,
    caregiverName: string,
    relationship: string,
    scope: string,
    expiresAt: string
  ) {
    setCaregiverGrants((prev) => [
      { id: uid('cg'), patientId, caregiverName, relationship, scope, expiresAt, revoked: false },
      ...prev,
    ]);
    logAudit('CAREGIVER_GRANT_CREATED', caregiverName, 'SUCCESS');
  }

  function revokeCaregiverGrant(grantId: string) {
    setCaregiverGrants((prev) => prev.map((g) => (g.id === grantId ? { ...g, revoked: true } : g)));
    logAudit('CAREGIVER_GRANT_REVOKED', grantId, 'WARNING');
  }

  function submitCorrection(patientId: string, field: string, reason: string) {
    setCorrections((prev) => [
      { id: uid('cr'), patientId, field, reason, status: 'PENDING', createdAt: nowIst() },
      ...prev,
    ]);
    logAudit('CORRECTION_REQUESTED', field, 'SUCCESS');
  }

  function createReferral(patientId: string, recipientEmail: string, recipientName: string, purpose: string): ReferralGrant {
    const patient = patients.find((p) => p.id === patientId);
    const grant: ReferralGrant = {
      id: uid('ref'),
      token: `REF-APEX-${Math.floor(1000 + Math.random() * 8999)}`,
      patientId,
      fromHospitalId: patient?.hospitalId ?? 'hosp-apex',
      recipientEmail,
      recipientName,
      purpose,
      expiresAt: '2026-12-10',
      revoked: false,
      createdBy: currentUser.name,
    };
    setReferrals((prev) => [grant, ...prev]);
    logAudit('REFERRAL_CREATED', `${grant.token} -> ${recipientEmail}`, 'SUCCESS');
    return grant;
  }

  function revokeReferral(referralId: string) {
    setReferrals((prev) => prev.map((r) => (r.id === referralId ? { ...r, revoked: true } : r)));
    logAudit('REFERRAL_REVOKED', referralId, 'WARNING');
  }

  function redeemReferral(token: string): { ok: boolean; message: string; grant?: ReferralGrant; patient?: Patient } {
    const clean = token.trim();
    const grant = referrals.find((r) => r.token.toLowerCase() === clean.toLowerCase());
    if (!grant) {
      logAudit('REFERRAL_DENIED_NOT_FOUND', clean, 'DENIED');
      return { ok: false, message: 'Referral token not found.' };
    }
    if (grant.revoked) {
      logAudit('REFERRAL_DENIED_REVOKED', clean, 'DENIED');
      return { ok: false, message: 'Access denied: This referral grant has been revoked.' };
    }
    if (grant.expiresAt < '2026-11-27') {
      logAudit('REFERRAL_DENIED_EXPIRED', clean, 'DENIED');
      return { ok: false, message: `Access denied: Referral token expired on ${grant.expiresAt}.` };
    }
    const patient = patients.find((p) => p.id === grant.patientId);
    logAudit('REFERRAL_REDEEMED', `${grant.token} (${patient?.mrn ?? grant.patientId})`, 'SUCCESS');
    return { ok: true, message: `Scoped timeline unlocked for ${patient?.name ?? 'Patient'}.`, grant, patient };
  }

  function askScopedRag(patientId: string, question: string): RagAnswer {
    const q = question.toLowerCase();
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) {
      return { answer: 'Evidence unavailable: Patient record not in scope.', citations: [], abstained: true };
    }
    const patOrders = orders.filter((o) => o.patientId === patientId);
    const patDoses = doses.filter((d) => d.patientId === patientId);
    const patReports = reports.filter((r) => r.patientId === patientId);
    const patVitals = vitals.find((v) => v.patientId === patientId);

    if (q.includes('allerg')) {
      const list = patient.allergies.length ? patient.allergies.join(', ') : 'No known drug allergies documented';
      return {
        answer: `Documented allergies for ${patient.name}: ${list}.`,
        citations: [`Patient Intake (${patient.mrn}, admitted ${patient.admittedAt})`],
        abstained: false,
      };
    }
    if (q.includes('med') || q.includes('drug') || q.includes('dose') || q.includes('antibiotic')) {
      if (!patOrders.length) {
        return { answer: 'No medication orders found in the scoped encounter.', citations: [], abstained: true };
      }
      const summary = patOrders.map((o) => `${o.medicationName} (${o.dose} ${o.route} ${o.frequency})`).join('; ');
      const admin = patDoses.filter((d) => d.status === 'ADMINISTERED').map((d) => `${d.medicationName} at ${d.administeredAt}`);
      return {
        answer: `Active orders: ${summary}. ${admin.length ? `Administered: ${admin.join(', ')}.` : 'No doses administered yet in this window.'}`,
        citations: patOrders.map((o) => `Order ${o.id} by ${o.prescribedBy} (${o.createdAt})`),
        abstained: false,
      };
    }
    if (q.includes('lab') || q.includes('report') || q.includes('crp') || q.includes('x-ray') || q.includes('xray')) {
      if (!patReports.length) {
        return { answer: 'No lab or radiology reports available in this referral scope.', citations: [], abstained: true };
      }
      const details = patReports
        .map((r) => `${r.title} [${r.status}]: ${r.fields.map((f) => `${f.label}=${f.verifiedValue}`).join(', ')}`)
        .join(' | ');
      return {
        answer: details,
        citations: patReports.map((r) => `Report ${r.id} (${r.uploadedAt})`),
        abstained: false,
      };
    }
    if (q.includes('vital') || q.includes('news2') || q.includes('spo2') || q.includes('heart')) {
      if (!patVitals) {
        return { answer: 'No telemetry readings available in scope.', citations: [], abstained: true };
      }
      return {
        answer: `Latest vitals (${patVitals.recordedAt}): HR ${patVitals.hr} bpm, SpO2 ${patVitals.spo2}%, Temp ${patVitals.tempC}°C, RR ${patVitals.rr}/min, BP ${patVitals.systolicBp} mmHg. NEWS2 = ${patVitals.news2Score} (${patVitals.riskLevel}).`,
        citations: [`Telemetry ${patVitals.deviceId} (${patVitals.freshness})`],
        abstained: false,
      };
    }

    return {
      answer: 'Evidence unavailable in the permitted referral records. Try asking about allergies, medications, lab reports, or latest NEWS2 vitals.',
      citations: [],
      abstained: true,
    };
  }

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      currentUser,
      users,
      hospitals,
      applications,
      beds,
      wardTasks,
      devices,
      patients,
      orders,
      doses,
      vitals,
      alerts,
      reports,
      voiceNotes,
      handoffs,
      caregiverGrants,
      corrections,
      referrals,
      audits,
      simulatorRunning,
      switchRole,
      signInWithEmail,
      submitHospitalApplication,
      reviewApplication,
      setHospitalStatus,
      toggleUserBan,
      setBedStatus,
      toggleWardTask,
      registerAndAdmitPatient,
      createMedicationOrder,
      signDischarge,
      reserveDose,
      confirmDose,
      resetDose,
      setSimulatorRunning,
      injectDeterioration,
      recordManualVitals,
      updateAlertStatus,
      verifyReport,
      uploadMockReport,
      addVoiceNote,
      confirmVoiceNote,
      createHandoff,
      acknowledgeHandoff,
      createCaregiverGrant,
      revokeCaregiverGrant,
      submitCorrection,
      createReferral,
      revokeReferral,
      redeemReferral,
      askScopedRag,
    }),
    [
      currentUser,
      users,
      hospitals,
      applications,
      beds,
      wardTasks,
      devices,
      patients,
      orders,
      doses,
      vitals,
      alerts,
      reports,
      voiceNotes,
      handoffs,
      caregiverGrants,
      corrections,
      referrals,
      audits,
      simulatorRunning,
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
