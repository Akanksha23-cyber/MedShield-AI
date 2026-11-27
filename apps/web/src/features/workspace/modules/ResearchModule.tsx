import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';

const BENCHMARKS = [
  { metric: 'Dose validation (dual-lock)', target: '< 300 ms', status: 'Target defined · Row-lock SQL' },
  { metric: 'Telemetry alert latency', target: '< 2 s', status: 'Target defined · MQTT -> Worker -> UI' },
  { metric: 'Multilingual voice draft', target: '< 3 s', status: 'Target defined · IndicWhisper / Whisper' },
  { metric: 'Patient lookup (scoped)', target: '< 1 s', status: 'Target defined · Indexed MRN' },
  { metric: 'Report OCR extraction', target: '> 99.5% verified', status: 'Human review required for uncertain fields' },
];

const MODEL_TRACKS = [
  {
    name: 'NEWS2 Deterioration Baseline',
    dataset: 'MIMIC-IV / Synthetic Cohort (Patient-level split)',
    note: 'Deterministic clinical rule baseline + early-warning escalation evaluation.',
  },
  {
    name: 'ECG Arrhythmia Screening',
    dataset: 'PTB-XL / MIT-BIH',
    note: 'Research-only classification track with out-of-distribution abstention.',
  },
  {
    name: 'Tabular Liver Risk (ILPD)',
    dataset: 'Indian Liver Patient Dataset (ILPD)',
    note: 'Evaluated separately from imaging fatty-liver severity with SHAP explanations.',
  },
  {
    name: 'Intracranial Hemorrhage CT',
    dataset: 'RSNA Intracranial Hemorrhage CT',
    note: 'Research-only triage benchmark; never used for autonomous diagnosis.',
  },
];

export function ResearchModule() {
  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="AI & Clinical Research Benchmarks"
        subtitle="Separated from live clinical care. All models are research-only decision support with explicit OOD abstention."
        right={<StatusBadge label="RESEARCH ONLY" tone="neutral" />}
      />

      <Card title="PRD System Latency & Accuracy Targets" subtitle="Tracked during synthetic load and benchmark evaluation">
        <div className="flex flex-col gap-2.5">
          {BENCHMARKS.map((b) => (
            <div
              key={b.metric}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-4 py-3 dark:border-[#30443a] dark:bg-[#192622]">
              <div>
                <div className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{b.metric}</div>
                <div className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">{b.status}</div>
              </div>
              <StatusBadge label={`Target ${b.target}`} tone="info" />
            </div>
          ))}
        </div>
      </Card>

      <Card title="Research Model Evaluation Tracks" subtitle="Dataset versions, splits, and governance boundaries">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {MODEL_TRACKS.map((m) => (
            <div
              key={m.name}
              className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-4 dark:border-[#30443a] dark:bg-[#192622]">
              <div className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{m.name}</div>
              <div className="mt-1 font-mono text-[11px] text-emerald-800 dark:text-emerald-300">{m.dataset}</div>
              <p className="mt-2 text-xs leading-4 text-[#42554c] dark:text-[#b9cbc2]">{m.note}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
