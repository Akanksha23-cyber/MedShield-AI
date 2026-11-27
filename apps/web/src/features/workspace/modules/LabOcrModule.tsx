import { useState } from 'react';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

export function LabOcrModule() {
  const { reports, patients, verifyReport, uploadMockReport } = useWorkspace();
  const [selectedReportId, setSelectedReportId] = useState(reports[0]?.id ?? '');
  const [editedValues, setEditedValues] = useState<Record<string, string>>({});
  const [newTitle, setNewTitle] = useState('Renal Function & Electrolytes (Paper Scan)');

  const activeReport = reports.find((r) => r.id === selectedReportId) ?? reports[0];
  const patient = patients.find((p) => p.id === activeReport?.patientId);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Laboratory Reports & OCR Verification"
        subtitle="Compare extracted OCR fields side-by-side with source snippets. Uncertain fields require human verification before release."
        right={<StatusBadge label="Human-Verified Release" tone="info" />}
      />

      <Card title="Ingest New Lab Report (Demo)" subtitle="Simulates digital PDF parsing or PaddleOCR paper extraction">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Report title"
            className="min-w-[240px] flex-1 rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-xs text-[#13231d] outline-none focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]"
          />
          <button
            type="button"
            onClick={() => uploadMockReport(patients[0].id, newTitle, 'PAPER_OCR')}
            className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
            Ingest Paper OCR
          </button>
          <button
            type="button"
            onClick={() => uploadMockReport(patients[0].id, newTitle, 'DIGITAL_PDF')}
            className="rounded-xl border border-[#b6c8bf] bg-[#f6f8f7] px-4 py-2.5 text-xs font-bold text-[#13231d] transition-colors hover:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]">
            Ingest Digital PDF
          </button>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title="Report Queue">
          <div className="flex flex-col gap-2.5">
            {reports.map((r) => {
              const pat = patients.find((p) => p.id === r.patientId);
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setSelectedReportId(r.id);
                    setEditedValues({});
                  }}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    r.id === activeReport?.id
                      ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                      : 'border-[#dce5df] bg-[#f6f8f7] hover:border-emerald-600/50 dark:border-[#30443a] dark:bg-[#192622]'
                  }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex-1 text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{r.title}</span>
                    <StatusBadge
                      label={r.status}
                      tone={r.status === 'RELEASED' || r.status === 'VERIFIED' ? 'success' : 'warning'}
                    />
                  </div>
                  <div className="mt-1.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                    {pat?.name} · {r.sourceType} · {r.uploadedAt}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {activeReport && (
          <Card title="Source vs OCR Verification" subtitle={`${patient?.name ?? ''} · ${activeReport.sourceType}`}>
            <div className="flex flex-col gap-3.5">
              {activeReport.fields.map((f) => (
                <div
                  key={f.key}
                  className={`rounded-xl border p-3.5 ${
                    f.uncertain
                      ? 'border-amber-700/45 bg-amber-50/70 dark:bg-amber-950/30'
                      : 'border-[#dce5df] bg-[#f6f8f7] dark:border-[#30443a] dark:bg-[#192622]'
                  }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{f.label}</span>
                    <StatusBadge
                      label={`Conf: ${Math.round(f.confidence * 100)}%${f.uncertain ? ' · Review' : ''}`}
                      tone={f.uncertain ? 'warning' : 'success'}
                    />
                  </div>
                  <div className="mt-1.5 font-mono text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                    Source snippet: &quot;{f.sourceSnippet}&quot;
                  </div>
                  <input
                    value={editedValues[f.key] ?? f.verifiedValue}
                    onChange={(e) => setEditedValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    className="mt-2 w-full rounded-xl border border-[#b6c8bf] bg-white px-3 py-2 text-xs text-[#13231d] outline-none focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#121c19] dark:text-[#edf5f1]"
                  />
                </div>
              ))}

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => verifyReport(activeReport.id, editedValues, false)}
                  className="rounded-xl border border-emerald-700 px-4 py-2.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-50 dark:border-emerald-400 dark:text-emerald-300">
                  Verify Values
                </button>
                <button
                  type="button"
                  onClick={() => verifyReport(activeReport.id, editedValues, true)}
                  className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
                  Verify & Release to Patient
                </button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
