import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

const SAMPLE_TRANSCRIPTS: Record<'English' | 'Hindi' | 'Hinglish', string> = {
  English: 'Patient resting comfortably, pain score 2/10, IV cannula intact without erythema.',
  Hindi: 'मरीज़ की स्थिति स्थिर है, बुखार नहीं है, अगली दवा रात 10:30 बजे देनी है।',
  Hinglish: 'Patient ka BP 122/78 normal hai, oxygen saturation 96% room air pe maintain ho raha hai.',
};

const inputCls =
  'rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-xs text-[#13231d] focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]';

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
    <View className="gap-6">
      <SectionHeader
        title="Multilingual Voice Logging & SBAR Shift Handoff"
        subtitle="AI drafts require clinician confirmation of patient, time, and content before becoming part of the record."
        right={<StatusBadge label="Human-Confirmed Drafts" tone="info" />}
      />

      <View className="flex-row flex-wrap gap-2">
        {patients.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => setSelectedPatientId(p.id)}
            className={`rounded-full border px-3.5 py-1.5 web:transition-colors ${
              patient?.id === p.id
                ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                : 'border-[#dce5df] bg-white dark:border-[#30443a] dark:bg-[#121c19]'
            }`}>
            <Text className="text-xs font-semibold text-[#13231d] dark:text-[#edf5f1]">
              {p.name} ({p.bedLabel})
            </Text>
          </Pressable>
        ))}
      </View>

      <View className="gap-5 lg:flex-row">
        <View className="flex-1 gap-5">
          <Card title="Voice Note Capture (English / Hindi / Hinglish)" subtitle="Simulates Whisper/IndicWhisper transcription">
            <View className="gap-3.5">
              <View className="flex-row gap-2">
                {(['English', 'Hindi', 'Hinglish'] as const).map((lang) => (
                  <Pressable
                    key={lang}
                    onPress={() => {
                      setLanguage(lang);
                      setTranscript(SAMPLE_TRANSCRIPTS[lang]);
                    }}
                    className={`flex-1 items-center rounded-xl border py-2 web:transition-colors ${
                      language === lang
                        ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                        : 'border-[#dce5df] bg-[#f6f8f7] dark:border-[#30443a] dark:bg-[#192622]'
                    }`}>
                    <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{lang}</Text>
                  </Pressable>
                ))}
              </View>
              <TextInput
                multiline
                numberOfLines={3}
                value={transcript}
                onChangeText={setTranscript}
                className={inputCls}
              />
              <Pressable
                onPress={() => patient && transcript.trim() && addVoiceNote(patient.id, language, transcript)}
                className="items-center rounded-xl bg-emerald-700 py-2.5 web:shadow-sm web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
                <Text className="text-xs font-bold text-white dark:text-emerald-950">🎙️ Generate AI Voice Draft</Text>
              </Pressable>

              <View className="gap-2.5 pt-2">
                {voiceNotes.map((vn) => (
                  <View key={vn.id} className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3.5 dark:border-[#30443a] dark:bg-[#192622]">
                    <View className="flex-row items-center justify-between gap-2">
                      <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                        {vn.language} · {vn.author} ({vn.createdAt})
                      </Text>
                      <StatusBadge label={vn.confirmed ? 'CONFIRMED' : 'AI DRAFT'} tone={vn.confirmed ? 'success' : 'warning'} />
                    </View>
                    <Text className="mt-1.5 text-xs leading-4 text-[#42554c] dark:text-[#b9cbc2]">{vn.structuredDraft}</Text>
                    {!vn.confirmed && (
                      <Pressable
                        onPress={() => confirmVoiceNote(vn.id)}
                        className="mt-2.5 self-start rounded-lg bg-emerald-700 px-3 py-1.5 web:transition-colors web:hover:bg-emerald-800">
                        <Text className="text-[11px] font-bold text-white">Confirm Patient, Time & Content</Text>
                      </Pressable>
                    )}
                  </View>
                ))}
              </View>
            </View>
          </Card>
        </View>

        <View className="flex-1 gap-5">
          <Card
            title="SBAR Shift Handoff Builder"
            subtitle="Includes last dose, next scheduled dose, and open alerts"
            right={
              <Pressable
                onPress={autofillSbar}
                className="rounded-lg border border-emerald-700/30 bg-emerald-50 px-3 py-1.5 web:transition-colors web:hover:bg-emerald-100 dark:bg-[#123b2c]">
                <Text className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">✨ Auto-Fill SBAR</Text>
              </Pressable>
            }>
            <View className="gap-2.5">
              <TextInput placeholder="S — Situation" placeholderTextColor="#788c80" value={situation} onChangeText={setSituation} className={inputCls} />
              <TextInput placeholder="B — Background" placeholderTextColor="#788c80" value={background} onChangeText={setBackground} className={inputCls} />
              <TextInput placeholder="A — Assessment" placeholderTextColor="#788c80" value={assessment} onChangeText={setAssessment} className={inputCls} />
              <TextInput placeholder="R — Recommendation" placeholderTextColor="#788c80" value={recommendation} onChangeText={setRecommendation} className={inputCls} />
              <Pressable
                onPress={() => {
                  if (!patient || !situation.trim()) return;
                  createHandoff(patient.id, { situation, background, assessment, recommendation });
                  setSituation('');
                  setBackground('');
                  setAssessment('');
                  setRecommendation('');
                }}
                className="mt-1 items-center rounded-xl bg-emerald-700 py-2.5 web:shadow-sm web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
                <Text className="text-xs font-bold text-white dark:text-emerald-950">Publish Shift Handoff</Text>
              </Pressable>
            </View>
          </Card>

          <Card title="Handoff Log & Incoming Acknowledgment">
            <View className="gap-2.5">
              {handoffs.map((h) => (
                <View key={h.id} className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3.5 dark:border-[#30443a] dark:bg-[#192622]">
                  <View className="flex-row items-center justify-between gap-2">
                    <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                      From {h.outgoingNurse} · {h.createdAt}
                    </Text>
                    <StatusBadge label={h.acknowledgedAt ? 'ACKNOWLEDGED' : 'PENDING ACK'} tone={h.acknowledgedAt ? 'success' : 'warning'} />
                  </View>
                  <Text className="mt-1.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">S: {h.situation}</Text>
                  <Text className="mt-0.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">R: {h.recommendation}</Text>
                  {!h.acknowledgedAt && (
                    <Pressable
                      onPress={() => acknowledgeHandoff(h.id)}
                      className="mt-2.5 self-start rounded-lg bg-emerald-700 px-3 py-1.5 web:transition-colors web:hover:bg-emerald-800">
                      <Text className="text-[11px] font-bold text-white">Acknowledge as Incoming Nurse</Text>
                    </Pressable>
                  )}
                </View>
              ))}
            </View>
          </Card>
        </View>
      </View>
    </View>
  );
}
