import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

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
    <View className="gap-6">
      <SectionHeader
        title="Laboratory Reports & OCR Verification"
        subtitle="Compare extracted OCR fields side-by-side with source snippets. Uncertain fields require human verification before release."
        right={<StatusBadge label="Human-Verified Release" tone="info" />}
      />

      <Card title="Ingest New Lab Report (Demo)" subtitle="Simulates digital PDF parsing or PaddleOCR paper extraction">
        <View className="flex-row flex-wrap items-center gap-2.5">
          <TextInput
            value={newTitle}
            onChangeText={setNewTitle}
            placeholder="Report title"
            placeholderTextColor="#788c80"
            className="min-w-[240px] flex-1 rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-xs text-[#13231d] focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]"
          />
          <Pressable
            onPress={() => uploadMockReport(patients[0].id, newTitle, 'PAPER_OCR')}
            className="rounded-xl bg-emerald-700 px-4 py-2.5 web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
            <Text className="text-xs font-bold text-white dark:text-emerald-950">Ingest Paper OCR</Text>
          </Pressable>
          <Pressable
            onPress={() => uploadMockReport(patients[0].id, newTitle, 'DIGITAL_PDF')}
            className="rounded-xl border border-[#b6c8bf] bg-[#f6f8f7] px-4 py-2.5 web:transition-colors web:hover:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622]">
            <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">Ingest Digital PDF</Text>
          </Pressable>
        </View>
      </Card>

      <View className="gap-5 lg:flex-row">
        <View className="flex-1">
          <Card title="Report Queue">
            <View className="gap-2.5">
              {reports.map((r) => {
                const pat = patients.find((p) => p.id === r.patientId);
                return (
                  <Pressable
                    key={r.id}
                    onPress={() => {
                      setSelectedReportId(r.id);
                      setEditedValues({});
                    }}
                    className={`rounded-xl border p-4 web:transition-all web:duration-150 ${
                      r.id === activeReport?.id
                        ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                        : 'border-[#dce5df] bg-[#f6f8f7] web:hover:border-emerald-600/50 dark:border-[#30443a] dark:bg-[#192622]'
                    }`}>
                    <View className="flex-row items-center justify-between gap-2">
                      <Text className="flex-1 text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{r.title}</Text>
                      <StatusBadge
                        label={r.status}
                        tone={r.status === 'RELEASED' || r.status === 'VERIFIED' ? 'success' : 'warning'}
                      />
                    </View>
                    <Text className="mt-1.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                      {pat?.name} · {r.sourceType} · {r.uploadedAt}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>
        </View>

        <View className="flex-1">
          {activeReport && (
            <Card
              title="Source vs OCR Verification"
              subtitle={`${patient?.name ?? ''} · ${activeReport.sourceType}`}>
              <View className="gap-3.5">
                {activeReport.fields.map((f) => (
                  <View
                    key={f.key}
                    className={`rounded-xl border p-3.5 ${
                      f.uncertain
                        ? 'border-amber-700/45 bg-amber-50/70 dark:bg-amber-950/30'
                        : 'border-[#dce5df] bg-[#f6f8f7] dark:border-[#30443a] dark:bg-[#192622]'
                    }`}>
                    <View className="flex-row items-center justify-between gap-2">
                      <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{f.label}</Text>
                      <StatusBadge
                        label={`Conf: ${Math.round(f.confidence * 100)}%${f.uncertain ? ' · Review' : ''}`}
                        tone={f.uncertain ? 'warning' : 'success'}
                      />
                    </View>
                    <Text className="mt-1.5 font-mono text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                      Source snippet: "{f.sourceSnippet}"
                    </Text>
                    <TextInput
                      value={editedValues[f.key] ?? f.verifiedValue}
                      onChangeText={(val) => setEditedValues((prev) => ({ ...prev, [f.key]: val }))}
                      className="mt-2 rounded-xl border border-[#b6c8bf] bg-white px-3 py-2 text-xs text-[#13231d] focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#121c19] dark:text-[#edf5f1]"
                    />
                  </View>
                ))}

                <View className="flex-row flex-wrap gap-2.5 pt-1">
                  <Pressable
                    onPress={() => verifyReport(activeReport.id, editedValues, false)}
                    className="rounded-xl border border-emerald-700 px-4 py-2.5 web:transition-colors web:hover:bg-emerald-50 dark:border-emerald-400">
                    <Text className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Verify Values</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => verifyReport(activeReport.id, editedValues, true)}
                    className="rounded-xl bg-emerald-700 px-4 py-2.5 web:shadow-sm web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
                    <Text className="text-xs font-bold text-white dark:text-emerald-950">Verify & Release to Patient</Text>
                  </Pressable>
                </View>
              </View>
            </Card>
          )}
        </View>
      </View>
    </View>
  );
}
