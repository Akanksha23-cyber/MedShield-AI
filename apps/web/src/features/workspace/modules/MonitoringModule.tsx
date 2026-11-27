import { useState } from 'react';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

const vitalInputCls =
  'w-full rounded-xl border border-[#b6c8bf] bg-white px-3 py-2 text-sm text-[#13231d] outline-none focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]';

export function MonitoringModule() {
  const {
    patients,
    vitals,
    alerts,
    simulatorRunning,
    setSimulatorRunning,
    injectDeterioration,
    recordManualVitals,
    updateAlertStatus,
  } = useWorkspace();

  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id ?? '');
  const [hr, setHr] = useState('82');
  const [spo2, setSpo2] = useState('97');
  const [rr, setRr] = useState('17');
  const [temp, setTemp] = useState('37.0');
  const [bp, setBp] = useState('120');

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="IoT Telemetry & NEWS2 Early-Warning Alerts"
        subtitle="Quality-aware ESP32 / Python simulator telemetry, deterministic NEWS2 scoring, and durable alert lifecycle."
        right={
          <button
            type="button"
            onClick={() => setSimulatorRunning(!simulatorRunning)}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold shadow-sm transition-colors ${
              simulatorRunning
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950'
            }`}>
            {simulatorRunning ? '⏸ Pause Live Stream' : '▶ Start Live IoT Stream'}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {vitals.map((v) => {
          const pat = patients.find((p) => p.id === v.patientId);
          return (
            <div
              key={v.id}
              className="rounded-2xl border border-[#dce5df] bg-white p-4 shadow-sm dark:border-[#30443a] dark:bg-[#121c19]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{pat?.name ?? v.patientId}</div>
                  <div className="mt-0.5 text-xs text-[#52655b] dark:text-[#9cb0a5]">
                    Bed {pat?.bedLabel} · {v.deviceId} · {v.recordedAt}
                  </div>
                </div>
                <StatusBadge label={v.freshness} tone={v.freshness === 'LIVE' ? 'info' : 'neutral'} />
              </div>

              <div className="mt-3.5 grid grid-cols-4 gap-2">
                <div className="rounded-xl bg-[#f6f8f7] p-2.5 dark:bg-[#192622]">
                  <div className="text-[10px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">HR</div>
                  <div className="mt-0.5 text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{v.hr}</div>
                </div>
                <div className="rounded-xl bg-[#f6f8f7] p-2.5 dark:bg-[#192622]">
                  <div className="text-[10px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">SpO₂</div>
                  <div className="mt-0.5 text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{v.spo2}%</div>
                </div>
                <div className="rounded-xl bg-[#f6f8f7] p-2.5 dark:bg-[#192622]">
                  <div className="text-[10px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">RR</div>
                  <div className="mt-0.5 text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{v.rr}/m</div>
                </div>
                <div className="rounded-xl bg-[#f6f8f7] p-2.5 dark:bg-[#192622]">
                  <div className="text-[10px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">BP</div>
                  <div className="mt-0.5 text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{v.systolicBp}</div>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between border-t border-[#eef2ef] pt-3 dark:border-[#24342c]">
                <StatusBadge
                  label={`NEWS2: ${v.news2Score} (${v.riskLevel})`}
                  tone={v.news2Score >= 7 ? 'critical' : v.news2Score >= 5 ? 'warning' : 'success'}
                />
                <button
                  type="button"
                  onClick={() => injectDeterioration(v.patientId)}
                  className="rounded-lg border border-red-700/35 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-900 transition-colors hover:bg-red-100 dark:bg-red-950/60 dark:text-red-200">
                  ⚡ Inject Deterioration
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title="Early-Warning Alert Queue" subtitle="Acknowledged does not mean resolved; requires explicit resolution">
          <div className="flex flex-col gap-3">
            {alerts.map((a) => (
              <div key={a.id} className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-4 dark:border-[#30443a] dark:bg-[#192622]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex-1 text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{a.title}</span>
                  <StatusBadge
                    label={a.status}
                    tone={a.status === 'RESOLVED' ? 'success' : a.status === 'ACKNOWLEDGED' ? 'warning' : 'critical'}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-4 text-[#42554c] dark:text-[#b9cbc2]">{a.detail}</p>
                <div className="mt-1 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                  Created {a.createdAt}
                  {a.acknowledgedBy ? ` · Ack by ${a.acknowledgedBy} (${a.acknowledgedAt})` : ''}
                </div>
                {a.status !== 'RESOLVED' && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {a.status === 'OPEN' && (
                      <button
                        type="button"
                        onClick={() => updateAlertStatus(a.id, 'ACKNOWLEDGED')}
                        className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-700">
                        Acknowledge
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => updateAlertStatus(a.id, 'ESCALATED')}
                      className="rounded-lg border border-red-700/40 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
                      Escalate
                    </button>
                    <button
                      type="button"
                      onClick={() => updateAlertStatus(a.id, 'RESOLVED')}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800">
                      Resolve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card title="Record Bedside Vitals (NEWS2)" subtitle="Computes NEWS2 score and triggers alert if >= 5">
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-wrap gap-2">
              {patients.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPatientId(p.id)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selectedPatientId === p.id
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-[#123b2c] dark:text-emerald-200'
                      : 'border-[#dce5df] bg-[#f6f8f7] text-[#13231d] dark:border-[#30443a] dark:bg-[#192622] dark:text-[#edf5f1]'
                  }`}>
                  {p.name}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#52655b] dark:text-[#9cb0a5]">HR (bpm)</span>
                <input type="number" value={hr} onChange={(e) => setHr(e.target.value)} className={vitalInputCls} />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#52655b] dark:text-[#9cb0a5]">SpO₂ (%)</span>
                <input type="number" value={spo2} onChange={(e) => setSpo2(e.target.value)} className={vitalInputCls} />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#52655b] dark:text-[#9cb0a5]">RR (/min)</span>
                <input type="number" value={rr} onChange={(e) => setRr(e.target.value)} className={vitalInputCls} />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#52655b] dark:text-[#9cb0a5]">Temp (°C)</span>
                <input type="number" step="0.1" value={temp} onChange={(e) => setTemp(e.target.value)} className={vitalInputCls} />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#52655b] dark:text-[#9cb0a5]">Sys BP</span>
                <input type="number" value={bp} onChange={(e) => setBp(e.target.value)} className={vitalInputCls} />
              </label>
            </div>
            <button
              type="button"
              onClick={() =>
                recordManualVitals(
                  selectedPatientId || patients[0].id,
                  Number(hr) || 80,
                  Number(spo2) || 98,
                  Number(temp) || 37,
                  Number(rr) || 16,
                  Number(bp) || 120
                )
              }
              className="rounded-xl bg-emerald-700 py-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
              Save Vitals & Compute NEWS2
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
