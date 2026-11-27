import { useState } from 'react';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

const inputCls =
  'w-full rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-sm text-[#13231d] outline-none transition-colors focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]';

export function DoctorModule() {
  const { patients, orders, vitals, createMedicationOrder, signDischarge, createReferral } = useWorkspace();
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id ?? '');
  const [medName, setMedName] = useState('Paracetamol 650mg');
  const [dose, setDose] = useState('650 mg');
  const [route, setRoute] = useState<'IV' | 'PO' | 'IM' | 'SC'>('PO');
  const [frequency, setFrequency] = useState('TID');
  const [orderStatus, setOrderStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const [dischargeNote, setDischargeNote] = useState(
    'Clinically stabilized. Continue oral hydration, complete antibiotic course, and follow up in 5 days.'
  );
  const [dischargeStatus, setDischargeStatus] = useState('');
  const [refTokenCreated, setRefTokenCreated] = useState('');

  const patient = patients.find((p) => p.id === selectedPatientId) ?? patients[0];
  const patientOrders = orders.filter((o) => o.patientId === patient?.id);
  const patientVitals = vitals.find((v) => v.patientId === patient?.id);

  function handlePrescribe() {
    if (!patient || !medName.trim()) return;
    const res = createMedicationOrder({
      patientId: patient.id,
      medicationName: medName.trim(),
      dose: dose.trim() || 'Standard',
      route,
      frequency,
    });
    setOrderStatus({ ok: res.ok, text: res.message });
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Doctor Clinical Workspace"
        subtitle="Assigned patients, allergy-checked medication orders, discharge summaries, and expiring referrals."
        right={<StatusBadge label="DOCTOR" tone="info" />}
      />

      <Card title="Assigned Patients" subtitle="Select a patient to review orders, vitals, and discharge readiness">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {patients.map((p) => {
            const v = vitals.find((x) => x.patientId === p.id);
            const selected = p.id === patient?.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedPatientId(p.id);
                  setOrderStatus(null);
                  setDischargeStatus('');
                  setRefTokenCreated('');
                }}
                className={`rounded-xl border p-4 text-left transition-all ${
                  selected
                    ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                    : 'border-[#dce5df] bg-[#f6f8f7] hover:border-emerald-600/50 dark:border-[#30443a] dark:bg-[#192622]'
                }`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{p.name}</span>
                  <StatusBadge
                    label={v ? `NEWS2 ${v.news2Score}` : 'No vitals'}
                    tone={v && v.news2Score >= 5 ? 'critical' : 'success'}
                  />
                </div>
                <div className="mt-1.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">
                  {p.mrn} · Bed {p.bedLabel} · {p.age}{p.sex}
                </div>
                <div className="mt-1 text-[11px] font-medium text-[#52655b] dark:text-[#9cb0a5]">
                  Allergies: {p.allergies.length ? p.allergies.join(', ') : 'NKDA'}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {patient && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <Card
              title={`Prescribe Medication · ${patient.name}`}
              subtitle="Server-side allergy check blocks Penicillin/Sulfa orders for allergic patients">
              <div className="flex flex-col gap-3.5">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setMedName('Amoxicillin 500mg')}
                    className="rounded-lg border border-amber-700/35 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-200">
                    ⚠️ Test Allergy Block (Amoxicillin)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMedName('Paracetamol 650mg')}
                    className="rounded-lg border border-[#dce5df] bg-[#f6f8f7] px-3 py-1.5 text-xs font-semibold text-[#13231d] transition-colors hover:border-emerald-600/50 dark:border-[#30443a] dark:bg-[#192622] dark:text-[#edf5f1]">
                    ✓ Safe Order (Paracetamol)
                  </button>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Medication Name</span>
                  <input value={medName} onChange={(e) => setMedName(e.target.value)} placeholder="Medication name" className={inputCls} />
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Dose</span>
                    <input value={dose} onChange={(e) => setDose(e.target.value)} placeholder="Dose" className={inputCls} />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Frequency</span>
                    <input value={frequency} onChange={(e) => setFrequency(e.target.value)} placeholder="Freq" className={inputCls} />
                  </label>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Administration Route</span>
                  <div className="grid grid-cols-4 gap-2">
                    {(['IV', 'PO', 'IM', 'SC'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRoute(r)}
                        className={`rounded-xl border py-2 text-xs font-bold transition-colors ${
                          route === r
                            ? 'border-emerald-700 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-[#123b2c] dark:text-emerald-200'
                            : 'border-[#dce5df] bg-[#f6f8f7] text-[#13231d] dark:border-[#30443a] dark:bg-[#192622] dark:text-[#edf5f1]'
                        }`}>
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePrescribe}
                  className="rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
                  Create Order & Queue Nurse Task
                </button>

                {orderStatus && (
                  <div
                    className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                      orderStatus.ok
                        ? 'border-emerald-700/35 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-red-700/35 bg-red-50 text-red-900 dark:bg-red-950/50 dark:text-red-200'
                    }`}>
                    {orderStatus.text}
                  </div>
                )}
              </div>
            </Card>

            <Card title="Active Medication Orders" subtitle={`Current orders for ${patient.name}`}>
              <div className="flex flex-col gap-2.5">
                {patientOrders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-2.5 dark:border-[#30443a] dark:bg-[#192622]">
                    <div className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                      {o.medicationName} · {o.dose} ({o.route} {o.frequency})
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                      Barcode: {o.barcode} · {o.prescribedBy} ({o.createdAt})
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="flex flex-col gap-5">
            <Card title="Latest Vitals & Clinical Summary" subtitle={patient.diagnosis}>
              {patientVitals ? (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3 dark:border-[#30443a] dark:bg-[#192622]">
                    <div className="text-[11px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">Heart Rate</div>
                    <div className="mt-1 text-lg font-bold text-[#13231d] dark:text-[#edf5f1]">{patientVitals.hr} bpm</div>
                  </div>
                  <div className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3 dark:border-[#30443a] dark:bg-[#192622]">
                    <div className="text-[11px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">SpO₂</div>
                    <div className="mt-1 text-lg font-bold text-[#13231d] dark:text-[#edf5f1]">{patientVitals.spo2}%</div>
                  </div>
                  <div className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3 dark:border-[#30443a] dark:bg-[#192622]">
                    <div className="text-[11px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">Sys BP</div>
                    <div className="mt-1 text-lg font-bold text-[#13231d] dark:text-[#edf5f1]">{patientVitals.systolicBp} mmHg</div>
                  </div>
                  <div className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3 dark:border-[#30443a] dark:bg-[#192622]">
                    <div className="text-[11px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">NEWS2</div>
                    <div className="mt-1 text-lg font-bold text-[#13231d] dark:text-[#edf5f1]">{patientVitals.news2Score}</div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#52655b]">No telemetry recorded.</p>
              )}
            </Card>

            <Card title="Sign Discharge & Generate Referral" subtitle="Releases summary to Patient Portal & issues expiring referral token">
              <div className="flex flex-col gap-3.5">
                <textarea
                  rows={3}
                  value={dischargeNote}
                  onChange={(e) => setDischargeNote(e.target.value)}
                  className={inputCls}
                />
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const res = signDischarge(patient.id, dischargeNote);
                      setDischargeStatus(res.message);
                    }}
                    className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
                    Sign & Release Discharge
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const ref = createReferral(
                        patient.id,
                        'referral@citycardio.demo',
                        'Dr. Siddharth Sen',
                        'Specialist follow-up & continuity'
                      );
                      setRefTokenCreated(ref.token);
                    }}
                    className="rounded-xl border border-[#b6c8bf] bg-[#f6f8f7] px-4 py-2.5 text-xs font-bold text-[#13231d] transition-colors hover:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]">
                    Issue Referral Token
                  </button>
                </div>
                {dischargeStatus ? (
                  <div className="rounded-xl border border-emerald-700/35 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
                    {dischargeStatus}
                  </div>
                ) : null}
                {refTokenCreated ? (
                  <div className="rounded-xl border border-blue-700/35 bg-blue-50 px-3.5 py-2.5 font-mono text-xs font-semibold text-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
                    Issued Referral Token: {refTokenCreated} (Valid until 2026-12-10)
                  </div>
                ) : null}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
