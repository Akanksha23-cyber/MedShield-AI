import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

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
    <View className="gap-6">
      <SectionHeader
        title="Nurse Medication Safety · Scan-to-Administer Dual Lock"
        subtitle="Lock 1 verifies Patient QR + Medication Barcode. Lock 2 prevents concurrent nurses from reserving the same dose."
        right={<StatusBadge label="Dual-Lock Active" tone="success" />}
      />

      <View className="gap-5 lg:flex-row">
        <View className="flex-1">
          <Card title="Scheduled Dose Queue" subtitle="Select a dose task to scan & administer">
            <View className="gap-2.5">
              {doses.map((d) => {
                const pat = patients.find((p) => p.id === d.patientId);
                const selected = d.id === activeDose?.id;
                return (
                  <Pressable
                    key={d.id}
                    onPress={() => {
                      setSelectedDoseId(d.id);
                      setScanResult(null);
                    }}
                    className={`rounded-xl border p-4 web:transition-all web:duration-150 ${
                      selected
                        ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                        : 'border-[#dce5df] bg-[#f6f8f7] web:hover:border-emerald-600/50 dark:border-[#30443a] dark:bg-[#192622]'
                    }`}>
                    <View className="flex-row items-center justify-between gap-2">
                      <Text className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">
                        {d.medicationName} · {d.dose}
                      </Text>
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
                    </View>
                    <Text className="mt-1.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">
                      Patient: {pat?.name ?? d.patientId} (Bed {pat?.bedLabel}) · {d.route} · {d.scheduledFor}
                    </Text>
                    <Text className="mt-1 font-mono text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                      Expected QR: {pat?.wristbandQr} · Med: {d.barcode}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>
        </View>

        <View className="flex-1">
          {activeDose && activePatient && (
            <Card
              title={`Dual-Lock Scanner · ${activeDose.medicationName}`}
              subtitle={`Target: ${activePatient.name} (${activePatient.mrn})`}>
              <View className="gap-4">
                <View className="flex-row flex-wrap gap-2">
                  <Pressable
                    onPress={fillValidScans}
                    className="rounded-lg border border-emerald-700/30 bg-emerald-50 px-3 py-1.5 web:transition-colors web:hover:bg-emerald-100 dark:bg-[#123b2c]">
                    <Text className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">✓ Simulate Valid Scan</Text>
                  </Pressable>
                  <Pressable
                    onPress={fillWrongPatient}
                    className="rounded-lg border border-red-700/30 bg-red-50 px-3 py-1.5 web:transition-colors web:hover:bg-red-100 dark:bg-red-950/60">
                    <Text className="text-xs font-semibold text-red-900 dark:text-red-200">✕ Test Wrong Patient</Text>
                  </Pressable>
                  <Pressable
                    onPress={fillWrongMed}
                    className="rounded-lg border border-amber-700/30 bg-amber-50 px-3 py-1.5 web:transition-colors web:hover:bg-amber-100 dark:bg-amber-950/60">
                    <Text className="text-xs font-semibold text-amber-900 dark:text-amber-200">⚠ Test Wrong Med</Text>
                  </Pressable>
                </View>

                <View className="gap-1.5">
                  <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">
                    1. Scanned Patient Wristband QR
                  </Text>
                  <TextInput
                    value={scannedPatientQr}
                    onChangeText={setScannedPatientQr}
                    placeholder={activePatient.wristbandQr}
                    placeholderTextColor="#788c80"
                    className="rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 font-mono text-xs text-[#13231d] focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]"
                  />
                </View>

                <View className="gap-1.5">
                  <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">
                    2. Scanned Medication Barcode
                  </Text>
                  <TextInput
                    value={scannedMedBarcode}
                    onChangeText={setScannedMedBarcode}
                    placeholder={activeDose.barcode}
                    placeholderTextColor="#788c80"
                    className="rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 font-mono text-xs text-[#13231d] focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]"
                  />
                </View>

                <View className="flex-row flex-wrap gap-2.5 pt-1">
                  <Pressable
                    onPress={() => {
                      const res = reserveDose(activeDose.id, scannedPatientQr, scannedMedBarcode);
                      setScanResult({ ok: res.ok, text: res.message });
                    }}
                    className="rounded-xl bg-emerald-700 px-4 py-2.5 web:shadow-sm web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
                    <Text className="text-xs font-bold text-white dark:text-emerald-950">Step 1: Reserve Dose Lock</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      const res = confirmDose(activeDose.id);
                      setScanResult({ ok: res.ok, text: res.message });
                    }}
                    className="rounded-xl border border-emerald-700 bg-white px-4 py-2.5 web:transition-colors web:hover:bg-emerald-50 dark:border-emerald-400 dark:bg-[#121c19]">
                    <Text className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Step 2: Confirm Given</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      const res = reserveDose(activeDose.id, activePatient.wristbandQr, activeDose.barcode, 'Nurse B (Competing)');
                      setScanResult({ ok: res.ok, text: res.message });
                    }}
                    className="rounded-xl border border-amber-700/45 bg-amber-50 px-3.5 py-2.5 web:transition-colors web:hover:bg-amber-100 dark:bg-amber-950/60">
                    <Text className="text-xs font-bold text-amber-900 dark:text-amber-200">Simulate Concurrent Nurse B</Text>
                  </Pressable>

                  {activeDose.status !== 'SCHEDULED' && (
                    <Pressable
                      onPress={() => {
                        resetDose(activeDose.id);
                        setScanResult({ ok: true, text: 'Dose reset to SCHEDULED for demo replay.' });
                      }}
                      className="rounded-xl border border-[#dce5df] px-3.5 py-2.5 dark:border-[#30443a]">
                      <Text className="text-xs font-semibold text-[#52655b] dark:text-[#9cb0a5]">↺ Reset Demo</Text>
                    </Pressable>
                  )}
                </View>

                {scanResult && (
                  <View
                    className={`rounded-xl border p-3.5 ${
                      scanResult.ok
                        ? 'border-emerald-700/40 bg-emerald-50 dark:bg-emerald-950/50'
                        : 'border-red-700/40 bg-red-50 dark:bg-red-950/50'
                    }`}>
                    <Text
                      className={`text-xs font-semibold leading-5 ${
                        scanResult.ok ? 'text-emerald-900 dark:text-emerald-200' : 'text-red-900 dark:text-red-200'
                      }`}>
                      {scanResult.text}
                    </Text>
                  </View>
                )}
              </View>
            </Card>
          )}
        </View>
      </View>
    </View>
  );
}
