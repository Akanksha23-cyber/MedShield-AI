import { useState } from 'react';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

const SAMPLE_TRANSCRIPTS: Record<'English' | 'Hindi' | 'Hinglish', string> = {
  English: 'Patient resting comfortably, pain score 2/10, IV cannula intact without erythema.',
  Hindi: 'मरीज़ की स्थिति स्थिर है, बुखार नहीं है, अगली दवा रात 10:30 बजे देनी है।',
  Hinglish: 'Patient ka BP 122/78 normal hai, oxygen saturation 96% room air pe maintain ho raha hai.',
};

const inputCls =
  'w-full rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-xs text-[#13231d] outline-none focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]';

export function VoiceHandoffModule() {
  const { patients, voiceNotes, handoffs, doses, alerts, addVoiceNote, confirmVoiceNote, createHandoff, acknowledgeHandoff } =
    useWorkspace();

  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id ?? '');
  const [language, setLanguage] = useState<'English' | 'Hindi' | 'Hinglish'>('Hinglish');
  const [transcript, setTranscript] = useState(SAMPLE_TRANSCRIPTS.Hinglish);

  const patient = patients.find((p) => p.id === selectedPatientId) ?? patients[0];
  const lastDose = doses.find((d) => d.patientId === patient?.id && d.status === 'ADMINISTERED');
  const nextDose = doses.find((d) => d.patientId === patient?.id && d.status === 'SCHEDULED');
  const patAlerts = alerts.filter((a) => a.patientId === patient?.id && a.status !== 'RESOLVED');

  const [situation, setSituation] = useState('');
  const [background, setBackground] = useState('');
  const [assessment, setAssessment] = useState('');
  const [recommendation, setRecommendation] = useState('');

  function autofillSbar() {
    if (!patient) return;
    setSituation(`${patient.name} (${patient.age}${patient.sex}, Bed ${patient.bedLabel}) · ${patient.diagnosis}`);
    setBackground(
      `Allergies: ${patient.allergies.join(', ') || 'NKDA'}. Last dose: ${lastDose ? `${lastDose.medicationName} at ${lastDose.administeredAt}` : 'None yet'}.`
    );
    setAssessment(`${patAlerts.length} open/acknowledged alert(s). Current telemetry monitored.`);
    setRecommendation(
      nextDose
        ? `Administer ${nextDose.medicationName} (${nextDose.dose}) scheduled for ${nextDose.scheduledFor} using dual-lock scan.`
        : 'Continue routine hourly observations.'
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Multilingual Voice Logging & SBAR Shift Handoff"
        subtitle="AI drafts require clinician confirmation of patient, time, and content before becoming part of the record."
        right={<StatusBadge label="Human-Confirmed Drafts" tone="info" />}
      />

      <div className="flex flex-wrap gap-2">
        {patients.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedPatientId(p.id)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              patient?.id === p.id
                ? 'border-emerald-700 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-[#123b2c] dark:text-emerald-200'
                : 'border-[#dce5df] bg-white text-[#13231d] dark:border-[#30443a] dark:bg-[#121c19] dark:text-[#edf5f1]'
            }`}>
            {p.name} ({p.bedLabel})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title="Voice Note Capture (English / Hindi / Hinglish)" subtitle="Simulates Whisper/IndicWhisper transcription">
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-3 gap-2">
              {(['English', 'Hindi', 'Hinglish'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    setLanguage(lang);
                    setTranscript(SAMPLE_TRANSCRIPTS[lang]);
                  }}
                  className={`rounded-xl border py-2 text-xs font-bold transition-colors ${
                    language === lang
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-[#123b2c] dark:text-emerald-200'
                      : 'border-[#dce5df] bg-[#f6f8f7] text-[#13231d] dark:border-[#30443a] dark:bg-[#192622] dark:text-[#edf5f1]'
                  }`}>
                  {lang}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              className={inputCls}
            />
            <button
              type="button"
              onClick={() => patient && transcript.trim() && addVoiceNote(patient.id, language, transcript)}
              className="rounded-xl bg-emerald-700 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
              🎙️ Generate AI Voice Draft
            </button>

            <div className="flex flex-col gap-2.5 pt-2">
              {voiceNotes.map((vn) => (
                <div key={vn.id} className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3.5 dark:border-[#30443a] dark:bg-[#192622]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                      {vn.language} · {vn.author} ({vn.createdAt})
                    </span>
                    <StatusBadge label={vn.confirmed ? 'CONFIRMED' : 'AI DRAFT'} tone={vn.confirmed ? 'success' : 'warning'} />
                  </div>
                  <p className="mt-1.5 text-xs leading-4 text-[#42554c] dark:text-[#b9cbc2]">{vn.structuredDraft}</p>
                  {!vn.confirmed && (
                    <button
                      type="button"
                      onClick={() => confirmVoiceNote(vn.id)}
                      className="mt-2.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-emerald-800">
                      Confirm Patient, Time & Content
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="flex flex-col gap-5">
          <Card
            title="SBAR Shift Handoff Builder"
            subtitle="Includes last dose, next scheduled dose, and open alerts"
            right={
              <button
                type="button"
                onClick={autofillSbar}
                className="rounded-lg border border-emerald-700/30 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 dark:bg-[#123b2c] dark:text-emerald-200">
                ✨ Auto-Fill SBAR
              </button>
            }>
            <div className="flex flex-col gap-2.5">
              <input placeholder="S — Situation" value={situation} onChange={(e) => setSituation(e.target.value)} className={inputCls} />
              <input placeholder="B — Background" value={background} onChange={(e) => setBackground(e.target.value)} className={inputCls} />
              <input placeholder="A — Assessment" value={assessment} onChange={(e) => setAssessment(e.target.value)} className={inputCls} />
              <input placeholder="R — Recommendation" value={recommendation} onChange={(e) => setRecommendation(e.target.value)} className={inputCls} />
              <button
                type="button"
                onClick={() => {
                  if (!patient || !situation.trim()) return;
                  createHandoff(patient.id, { situation, background, assessment, recommendation });
                  setSituation('');
                  setBackground('');
                  setAssessment('');
                  setRecommendation('');
                }}
                className="mt-1 rounded-xl bg-emerald-700 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
                Publish Shift Handoff
              </button>
            </div>
          </Card>

          <Card title="Handoff Log & Incoming Acknowledgment">
            <div className="flex flex-col gap-2.5">
              {handoffs.map((h) => (
                <div key={h.id} className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3.5 dark:border-[#30443a] dark:bg-[#192622]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                      From {h.outgoingNurse} · {h.createdAt}
                    </span>
                    <StatusBadge label={h.acknowledgedAt ? 'ACKNOWLEDGED' : 'PENDING ACK'} tone={h.acknowledgedAt ? 'success' : 'warning'} />
                  </div>
                  <p className="mt-1.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">S: {h.situation}</p>
                  <p className="mt-0.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">R: {h.recommendation}</p>
                  {!h.acknowledgedAt && (
                    <button
                      type="button"
                      onClick={() => acknowledgeHandoff(h.id)}
                      className="mt-2.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-emerald-800">
                      Acknowledge as Incoming Nurse
                    </button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
