import { useState } from 'react';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

const inputCls =
  'w-full rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-sm text-[#13231d] outline-none transition-colors focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]';

function isQrCellFilled(row: number, col: number, seed: number): boolean {
  const inTopLeft = row < 3 && col < 3;
  const inTopRight = row < 3 && col >= 4;
  const inBottomLeft = row >= 4 && col < 3;
  if (inTopLeft || inTopRight || inBottomLeft) {
    const r = row >= 4 ? row - 4 : row;
    const c = col >= 4 ? col - 4 : col;
    return r === 0 || r === 2 || c === 0 || c === 2 || (r === 1 && c === 1);
  }
  return (row * 7 + col * 3 + seed) % 2 === 0;
}

export function ReceptionWardModule() {
  const { patients, beds, wardTasks, registerAndAdmitPatient, toggleWardTask, setBedStatus } = useWorkspace();
  const availableBeds = beds.filter((b) => b.status === 'AVAILABLE');

  const [name, setName] = useState('');
  const [age, setAge] = useState('45');
  const [sex, setSex] = useState<'F' | 'M' | 'O'>('F');
  const [bloodGroup, setBloodGroup] = useState('B+');
  const [allergies, setAllergies] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [selectedBedId, setSelectedBedId] = useState(availableBeds[0]?.id ?? '');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id ?? '');

  const activePatient = patients.find((p) => p.id === selectedPatientId) ?? patients[0];

  function handleAdmit() {
    if (!name.trim()) {
      setFeedback({ ok: false, text: 'Patient full name is required.' });
      return;
    }
    const bedId = selectedBedId || availableBeds[0]?.id;
    if (!bedId) {
      setFeedback({ ok: false, text: 'No available beds. Mark a cleaning bed as AVAILABLE first.' });
      return;
    }
    const res = registerAndAdmitPatient({
      name,
      age: Number(age) || 40,
      sex,
      bloodGroup,
      allergies,
      diagnosis,
      bedId,
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setName('');
      setAllergies('');
      setDiagnosis('');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Reception, Admission & Ward Operations"
        subtitle="Register synthetic patients, assign beds, issue QR wristbands, and track ward readiness tasks."
        right={<StatusBadge label={`${availableBeds.length} Beds Open`} tone={availableBeds.length ? 'success' : 'warning'} />}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title="Walk-In Registration & Admission" subtitle="Creates local MRN, Admission ID, and QR wristband">
          <div className="flex flex-col gap-3.5">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Patient Full Name</span>
              <input
                placeholder="e.g. Kabir Malhotra"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputCls}
              />
            </label>

            <div className="grid grid-cols-3 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Age</span>
                <input
                  type="number"
                  placeholder="45"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className={inputCls}
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Sex</span>
                <div className="flex gap-1.5">
                  {(['F', 'M', 'O'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSex(s)}
                      className={`flex-1 rounded-xl border py-2.5 text-xs font-bold transition-colors ${
                        sex === s
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-[#123b2c] dark:text-emerald-200'
                          : 'border-[#dce5df] bg-[#f6f8f7] text-[#13231d] dark:border-[#30443a] dark:bg-[#192622] dark:text-[#edf5f1]'
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Blood Group</span>
                <input
                  placeholder="B+"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className={inputCls}
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Known Allergies (comma-separated)</span>
              <input
                placeholder="e.g. Penicillin, Sulfa drugs"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                className={inputCls}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Chief Complaint / Working Diagnosis</span>
              <input
                placeholder="e.g. Acute bronchitis · Observation"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className={inputCls}
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Assign Available Bed</span>
              <div className="flex flex-wrap gap-2">
                {availableBeds.map((b) => {
                  const active = (selectedBedId || availableBeds[0]?.id) === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBedId(b.id)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-emerald-950'
                          : 'border-[#dce5df] bg-[#f6f8f7] text-[#13231d] dark:border-[#30443a] dark:bg-[#192622] dark:text-[#edf5f1]'
                      }`}>
                      {b.bedLabel} ({b.ward})
                    </button>
                  );
                })}
                {availableBeds.length === 0 && (
                  <span className="text-xs text-amber-700 dark:text-amber-300">
                    No beds currently AVAILABLE. Complete cleaning in Ward Tasks.
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdmit}
              className="mt-1 rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
              Register & Issue QR Wristband
            </button>

            {feedback && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                  feedback.ok
                    ? 'border-emerald-700/35 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-red-700/35 bg-red-50 text-red-900 dark:bg-red-950/50 dark:text-red-200'
                }`}>
                {feedback.text}
              </div>
            )}
          </div>
        </Card>

        <div className="flex flex-col gap-5">
          <Card title="QR Wristband Preview" subtitle="Used by nurses for Scan-to-Administer dual lock">
            <div className="mb-3.5 flex flex-wrap gap-2">
              {patients.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPatientId(p.id)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activePatient?.id === p.id
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-[#123b2c] dark:text-emerald-200'
                      : 'border-[#dce5df] bg-[#f6f8f7] text-[#13231d] dark:border-[#30443a] dark:bg-[#192622] dark:text-[#edf5f1]'
                  }`}>
                  {p.name}
                </button>
              ))}
            </div>
            {activePatient && (
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-emerald-700/50 bg-[#f6f8f7] p-4 dark:bg-[#192622]">
                <div className="flex-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    MediShield Wristband
                  </div>
                  <div className="mt-1 text-lg font-bold text-[#13231d] dark:text-[#edf5f1]">{activePatient.name}</div>
                  <div className="text-xs text-[#42554c] dark:text-[#b9cbc2]">
                    {activePatient.mrn} · {activePatient.admissionId}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#13231d] dark:text-[#edf5f1]">
                    Ward {activePatient.ward} · Bed {activePatient.bedLabel}
                  </div>
                  <div className="mt-2 font-mono text-xs text-[#52655b] dark:text-[#9cb0a5]">
                    QR: {activePatient.wristbandQr}
                  </div>
                </div>
                <div className="rounded-xl border border-[#dce5df] bg-white p-2">
                  <div className="grid grid-cols-7 gap-0.5">
                    {Array.from({ length: 49 }).map((_, idx) => {
                      const row = Math.floor(idx / 7);
                      const col = idx % 7;
                      return (
                        <span
                          key={idx}
                          className={`h-2.5 w-2.5 rounded-[1px] ${
                            isQrCellFilled(row, col, activePatient.name.length) ? 'bg-[#13231d]' : 'bg-white'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </Card>

          <Card title="Ward Staff Tasks & Bed Readiness" subtitle="Operational tasks separated from clinical prescribing">
            <div className="flex flex-col gap-2">
              {wardTasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleWardTask(t.id)}
                  className="flex items-center justify-between rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-3 text-left transition-colors hover:border-emerald-600/40 dark:border-[#30443a] dark:bg-[#192622]">
                  <div className="flex-1 pr-2">
                    <div
                      className={`text-xs font-semibold ${
                        t.completed ? 'line-through text-[#52655b]' : 'text-[#13231d] dark:text-[#edf5f1]'
                      }`}>
                      {t.completed ? '☑ ' : '☐ '}
                      {t.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                      {t.ward} · {t.assignedTo}
                    </div>
                  </div>
                  <StatusBadge
                    label={t.completed ? 'DONE' : t.priority}
                    tone={t.completed ? 'success' : t.priority === 'URGENT' ? 'warning' : 'neutral'}
                  />
                </button>
              ))}
              {beds
                .filter((b) => b.status === 'CLEANING')
                .map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBedStatus(b.id, 'AVAILABLE')}
                    className="mt-1 rounded-xl border border-emerald-700/40 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-900 transition-colors hover:bg-emerald-100 dark:bg-[#123b2c] dark:text-emerald-200">
                    Complete Sanitization: Mark {b.bedLabel} AVAILABLE
                  </button>
                ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
