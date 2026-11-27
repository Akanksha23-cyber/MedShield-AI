import { useState } from 'react';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

const inputCls =
  'w-full rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-xs text-[#13231d] outline-none focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]';

export function PatientPortalModule() {
  const {
    patients,
    reports,
    caregiverGrants,
    corrections,
    createCaregiverGrant,
    revokeCaregiverGrant,
    submitCorrection,
  } = useWorkspace();

  const patient = patients[0];
  const releasedReports = reports.filter((r) => r.patientId === patient.id && r.status === 'RELEASED');
  const myGrants = caregiverGrants.filter((g) => g.patientId === patient.id);
  const myCorrections = corrections.filter((c) => c.patientId === patient.id);

  const [cgName, setCgName] = useState('');
  const [cgRel, setCgRel] = useState('Daughter');
  const [corrField, setCorrField] = useState('Allergy list');
  const [corrReason, setCorrReason] = useState('');

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Patient & Caregiver Portal"
        subtitle="Verified portal view for released records, time-limited caregiver access grants, and correction requests."
        right={<StatusBadge label={`Linked: ${patient.mrn}`} tone="success" />}
      />

      <Card title={`${patient.name} · Admission Summary`} subtitle={`${patient.ward} · Bed ${patient.bedLabel} · Attending: ${patient.attendingDoctor}`}>
        <div className="flex flex-col gap-1.5">
          <div className="text-xs text-[#42554c] dark:text-[#b9cbc2]">Diagnosis: {patient.diagnosis}</div>
          <div className="text-xs text-[#42554c] dark:text-[#b9cbc2]">
            Documented Allergies: {patient.allergies.join(', ') || 'None'}
          </div>
        </div>
        {patient.dischargeSummary ? (
          <div className="mt-3.5 rounded-xl border border-emerald-700/35 bg-emerald-50 p-3.5 dark:bg-[#123b2c]">
            <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200">Released Discharge Summary</div>
            <p className="mt-1 text-xs leading-5 text-emerald-900 dark:text-emerald-100">{patient.dischargeSummary}</p>
          </div>
        ) : null}
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <Card title="Released Lab & Radiology Reports" subtitle="Only clinician-verified and released reports appear here">
            <div className="flex flex-col gap-2.5">
              {releasedReports.map((r) => (
                <div key={r.id} className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3.5 dark:border-[#30443a] dark:bg-[#192622]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{r.title}</span>
                    <StatusBadge label="RELEASED" tone="success" />
                  </div>
                  {r.fields.map((f) => (
                    <div key={f.key} className="mt-1 text-xs text-[#42554c] dark:text-[#b9cbc2]">
                      {f.label}: {f.verifiedValue}
                    </div>
                  ))}
                </div>
              ))}
              {releasedReports.length === 0 && <p className="text-xs text-[#52655b]">No reports released yet.</p>}
            </div>
          </Card>

          <Card title="Request Record Correction" subtitle="Patients cannot directly edit signed records; requests go to clinical review">
            <div className="flex flex-col gap-2.5">
              <input value={corrField} onChange={(e) => setCorrField(e.target.value)} placeholder="Field to review" className={inputCls} />
              <input value={corrReason} onChange={(e) => setCorrReason(e.target.value)} placeholder="Describe correction needed..." className={inputCls} />
              <button
                type="button"
                onClick={() => {
                  if (!corrReason.trim()) return;
                  submitCorrection(patient.id, corrField, corrReason);
                  setCorrReason('');
                }}
                className="rounded-xl bg-emerald-700 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
                Submit Correction Request
              </button>
              {myCorrections.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-2.5 dark:border-[#30443a] dark:bg-[#192622]">
                  <div className="flex-1 pr-2">
                    <div className="text-xs font-semibold text-[#13231d] dark:text-[#edf5f1]">{c.field}</div>
                    <div className="text-[11px] text-[#52655b] dark:text-[#9cb0a5]">{c.reason}</div>
                  </div>
                  <StatusBadge label={c.status} tone="info" />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card title="Caregiver Access Grants" subtitle="Grant or immediately revoke caregiver read access">
          <div className="flex flex-col gap-3.5">
            <div className="flex gap-2">
              <input value={cgName} onChange={(e) => setCgName(e.target.value)} placeholder="Caregiver name" className={`flex-1 ${inputCls}`} />
              <input value={cgRel} onChange={(e) => setCgRel(e.target.value)} placeholder="Relation" className="w-28 rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-xs text-[#13231d] outline-none focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]" />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!cgName.trim()) return;
                createCaregiverGrant(patient.id, cgName.trim(), cgRel, 'Released Reports & Summary', '2026-12-15');
                setCgName('');
              }}
              className="rounded-xl bg-emerald-700 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
              Grant Caregiver Access
            </button>

            <div className="flex flex-col gap-2 pt-1">
              {myGrants.map((g) => (
                <div key={g.id} className="flex items-center justify-between rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3.5 dark:border-[#30443a] dark:bg-[#192622]">
                  <div className="flex-1 pr-2">
                    <div className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                      {g.caregiverName} ({g.relationship})
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                      {g.scope} · Expires {g.expiresAt}
                    </div>
                  </div>
                  {g.revoked ? (
                    <StatusBadge label="REVOKED" tone="critical" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => revokeCaregiverGrant(g.id)}
                      className="rounded-lg border border-red-700/40 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
