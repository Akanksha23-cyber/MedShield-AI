import { useState } from 'react';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

export function NurseMedicationModule() {
  const { doses, patients, reserveDose, confirmDose, resetDose } = useWorkspace();
  const [selectedDoseId, setSelectedDoseId] = useState(doses[0]?.id ?? '');
  const [scannedPatientQr, setScannedPatientQr] = useState('');
  const [scannedMedBarcode, setScannedMedBarcode] = useState('');
  const [scanResult, setScanResult] = useState<{ ok: boolean; text: string } | null>(null);

  const activeDose = doses.find((d) => d.id === selectedDoseId) ?? doses[0];
  const activePatient = patients.find((p) => p.id === activeDose?.patientId);

  function fillValidScans() {
    if (!activePatient || !activeDose) return;
    setScannedPatientQr(activePatient.wristbandQr);
    setScannedMedBarcode(activeDose.barcode);
    setScanResult(null);
  }

  function fillWrongPatient() {
    if (!activeDose) return;
    const other = patients.find((p) => p.id !== activeDose.patientId) ?? patients[0];
    setScannedPatientQr(other?.wristbandQr ?? 'MS-QR-WRONG');
    setScannedMedBarcode(activeDose.barcode);
    setScanResult(null);
  }

  function fillWrongMed() {
    if (!activePatient) return;
    setScannedPatientQr(activePatient.wristbandQr);
    setScannedMedBarcode('MED-WRONG-999');
    setScanResult(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Nurse Medication Safety · Scan-to-Administer Dual Lock"
        subtitle="Lock 1 verifies Patient QR + Medication Barcode. Lock 2 prevents concurrent nurses from reserving the same dose."
        right={<StatusBadge label="Dual-Lock Active" tone="success" />}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title="Scheduled Dose Queue" subtitle="Select a dose task to scan & administer">
          <div className="flex flex-col gap-2.5">
            {doses.map((d) => {
              const pat = patients.find((p) => p.id === d.patientId);
              const selected = d.id === activeDose?.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setSelectedDoseId(d.id);
                    setScanResult(null);
                  }}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    selected
                      ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                      : 'border-[#dce5df] bg-[#f6f8f7] hover:border-emerald-600/50 dark:border-[#30443a] dark:bg-[#192622]'
                  }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">
                      {d.medicationName} · {d.dose}
                    </span>
                    <StatusBadge
                      label={d.status}
                      tone={
                        d.status === 'ADMINISTERED'
                          ? 'success'
                          : d.status === 'RESERVED'
                            ? 'info'
                            : d.status === 'BLOCKED'
                              ? 'critical'
                              : 'neutral'
                      }
                    />
                  </div>
                  <div className="mt-1.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">
                    Patient: {pat?.name ?? d.patientId} (Bed {pat?.bedLabel}) · {d.route} · {d.scheduledFor}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                    Expected QR: {pat?.wristbandQr} · Med: {d.barcode}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {activeDose && activePatient && (
          <Card
            title={`Dual-Lock Scanner · ${activeDose.medicationName}`}
            subtitle={`Target: ${activePatient.name} (${activePatient.mrn})`}>
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={fillValidScans}
                  className="rounded-lg border border-emerald-700/30 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 dark:bg-[#123b2c] dark:text-emerald-200">
                  ✓ Simulate Valid Scan
                </button>
                <button
                  type="button"
                  onClick={fillWrongPatient}
                  className="rounded-lg border border-red-700/30 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-900 transition-colors hover:bg-red-100 dark:bg-red-950/60 dark:text-red-200">
                  ✕ Test Wrong Patient
                </button>
                <button
                  type="button"
                  onClick={fillWrongMed}
                  className="rounded-lg border border-amber-700/30 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-200">
                  ⚠ Test Wrong Med
                </button>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">
                  1. Scanned Patient Wristband QR
                </span>
                <input
                  value={scannedPatientQr}
                  onChange={(e) => setScannedPatientQr(e.target.value)}
                  placeholder={activePatient.wristbandQr}
                  className="w-full rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 font-mono text-xs text-[#13231d] outline-none focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">
                  2. Scanned Medication Barcode
                </span>
                <input
                  value={scannedMedBarcode}
                  onChange={(e) => setScannedMedBarcode(e.target.value)}
                  placeholder={activeDose.barcode}
                  className="w-full rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 font-mono text-xs text-[#13231d] outline-none focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]"
                />
              </label>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const res = reserveDose(activeDose.id, scannedPatientQr, scannedMedBarcode);
                    setScanResult({ ok: res.ok, text: res.message });
                  }}
                  className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
                  Step 1: Reserve Dose Lock
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const res = confirmDose(activeDose.id);
                    setScanResult({ ok: res.ok, text: res.message });
                  }}
                  className="rounded-xl border border-emerald-700 bg-white px-4 py-2.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-50 dark:border-emerald-400 dark:bg-[#121c19] dark:text-emerald-300">
                  Step 2: Confirm Given
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const res = reserveDose(activeDose.id, activePatient.wristbandQr, activeDose.barcode, 'Nurse B (Competing)');
                    setScanResult({ ok: res.ok, text: res.message });
                  }}
                  className="rounded-xl border border-amber-700/45 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-200">
                  Simulate Concurrent Nurse B
                </button>

                {activeDose.status !== 'SCHEDULED' && (
                  <button
                    type="button"
                    onClick={() => {
                      resetDose(activeDose.id);
                      setScanResult({ ok: true, text: 'Dose reset to SCHEDULED for demo replay.' });
                    }}
                    className="rounded-xl border border-[#dce5df] px-3.5 py-2.5 text-xs font-semibold text-[#52655b] dark:border-[#30443a] dark:text-[#9cb0a5]">
                    ↺ Reset Demo
                  </button>
                )}
              </div>

              {scanResult && (
                <div
                  className={`rounded-xl border p-3.5 text-xs font-semibold leading-5 ${
                    scanResult.ok
                      ? 'border-emerald-700/40 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'border-red-700/40 bg-red-50 text-red-900 dark:bg-red-950/50 dark:text-red-200'
                  }`}>
                  {scanResult.text}
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
