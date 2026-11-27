import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

const inputCls =
  'rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-sm text-[#13231d] web:transition-colors focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]';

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
    <View className="gap-6">
      <SectionHeader
        title="Doctor Clinical Workspace"
        subtitle="Assigned patients, allergy-checked medication orders, discharge summaries, and expiring referrals."
        right={<StatusBadge label="DOCTOR" tone="info" />}
      />

      {/* Patient Selector */}
      <Card title="Assigned Patients" subtitle="Select a patient to review orders, vitals, and discharge readiness">
        <View className="flex-row flex-wrap gap-3">
          {patients.map((p) => {
            const v = vitals.find((x) => x.patientId === p.id);
            const selected = p.id === patient?.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => {
                  setSelectedPatientId(p.id);
                  setOrderStatus(null);
                  setDischargeStatus('');
                  setRefTokenCreated('');
                }}
                className={`min-w-[235px] flex-1 rounded-xl border p-4 web:transition-all web:duration-150 ${
                  selected
                    ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                    : 'border-[#dce5df] bg-[#f6f8f7] web:hover:border-emerald-600/50 dark:border-[#30443a] dark:bg-[#192622]'
                }`}>
                <View className="flex-row items-center justify-between gap-2">
                  <Text className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{p.name}</Text>
                  <StatusBadge
                    label={v ? `NEWS2 ${v.news2Score}` : 'No vitals'}
                    tone={v && v.news2Score >= 5 ? 'critical' : 'success'}
                  />
                </View>
                <Text className="mt-1.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">
                  {p.mrn} · Bed {p.bedLabel} · {p.age}{p.sex}
                </Text>
                <Text className="mt-1 text-[11px] font-medium text-[#52655b] dark:text-[#9cb0a5]">
                  Allergies: {p.allergies.length ? p.allergies.join(', ') : 'NKDA'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {patient && (
        <View className="gap-5 lg:flex-row">
          <View className="flex-1 gap-5">
            <Card
              title={`Prescribe Medication · ${patient.name}`}
              subtitle="Server-side allergy check blocks Penicillin/Sulfa orders for allergic patients">
              <View className="gap-3.5">
                <View className="flex-row flex-wrap gap-2">
                  <Pressable
                    onPress={() => setMedName('Amoxicillin 500mg')}
                    className="rounded-lg border border-amber-700/35 bg-amber-50 px-3 py-1.5 web:transition-colors web:hover:bg-amber-100 dark:bg-amber-950/60">
                    <Text className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                      ⚠️ Test Allergy Block (Amoxicillin)
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setMedName('Paracetamol 650mg')}
                    className="rounded-lg border border-[#dce5df] bg-[#f6f8f7] px-3 py-1.5 web:transition-colors web:hover:border-emerald-600/50 dark:border-[#30443a] dark:bg-[#192622]">
                    <Text className="text-xs font-semibold text-[#13231d] dark:text-[#edf5f1]">
                      ✓ Safe Order (Paracetamol)
                    </Text>
                  </Pressable>
                </View>

                <View className="gap-1.5">
                  <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Medication Name</Text>
                  <TextInput
                    value={medName}
                    onChangeText={setMedName}
                    placeholder="Medication name"
                    placeholderTextColor="#788c80"
                    className={inputCls}
                  />
                </View>

                <View className="flex-row gap-2.5">
                  <View className="flex-1 gap-1.5">
                    <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Dose</Text>
                    <TextInput
                      value={dose}
                      onChangeText={setDose}
                      placeholder="Dose"
                      placeholderTextColor="#788c80"
                      className={inputCls}
                    />
                  </View>
                  <View className="flex-1 gap-1.5">
                    <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Frequency</Text>
                    <TextInput
                      value={frequency}
                      onChangeText={setFrequency}
                      placeholder="Freq"
                      placeholderTextColor="#788c80"
                      className={inputCls}
                    />
                  </View>
                </View>

                <View className="gap-1.5">
                  <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Administration Route</Text>
                  <View className="flex-row gap-2">
                    {(['IV', 'PO', 'IM', 'SC'] as const).map((r) => (
                      <Pressable
                        key={r}
                        onPress={() => setRoute(r)}
                        className={`flex-1 items-center rounded-xl border py-2 web:transition-colors ${
                          route === r
                            ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                            : 'border-[#dce5df] bg-[#f6f8f7] dark:border-[#30443a] dark:bg-[#192622]'
                        }`}>
                        <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{r}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <Pressable
                  onPress={handlePrescribe}
                  className="items-center rounded-xl bg-emerald-700 py-3 web:shadow-sm web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
                  <Text className="text-sm font-bold text-white dark:text-emerald-950">Create Order & Queue Nurse Task</Text>
                </Pressable>

                {orderStatus && (
                  <View
                    className={`rounded-xl border px-3.5 py-2.5 ${
                      orderStatus.ok
                        ? 'border-emerald-700/35 bg-emerald-50 dark:bg-emerald-950/50'
                        : 'border-red-700/35 bg-red-50 dark:bg-red-950/50'
                    }`}>
                    <Text
                      className={`text-xs font-semibold ${
                        orderStatus.ok ? 'text-emerald-900 dark:text-emerald-200' : 'text-red-900 dark:text-red-200'
                      }`}>
                      {orderStatus.text}
                    </Text>
                  </View>
                )}
              </View>
            </Card>

            <Card title="Active Medication Orders" subtitle={`Current orders for ${patient.name}`}>
              <View className="gap-2.5">
                {patientOrders.map((o) => (
                  <View
                    key={o.id}
                    className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-2.5 dark:border-[#30443a] dark:bg-[#192622]">
                    <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                      {o.medicationName} · {o.dose} ({o.route} {o.frequency})
                    </Text>
                    <Text className="mt-0.5 font-mono text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                      Barcode: {o.barcode} · {o.prescribedBy} ({o.createdAt})
                    </Text>
                  </View>
                ))}
              </View>
            </Card>
          </View>

          <View className="flex-1 gap-5">
            <Card title="Latest Vitals & Clinical Summary" subtitle={patient.diagnosis}>
              {patientVitals ? (
                <View className="flex-row flex-wrap gap-2.5">
                  <View className="min-w-[100px] flex-1 rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3 dark:border-[#30443a] dark:bg-[#192622]">
                    <Text className="text-[11px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">Heart Rate</Text>
                    <Text className="mt-1 text-lg font-bold text-[#13231d] dark:text-[#edf5f1]">{patientVitals.hr} bpm</Text>
                  </View>
                  <View className="min-w-[100px] flex-1 rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3 dark:border-[#30443a] dark:bg-[#192622]">
                    <Text className="text-[11px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">SpO₂</Text>
                    <Text className="mt-1 text-lg font-bold text-[#13231d] dark:text-[#edf5f1]">{patientVitals.spo2}%</Text>
                  </View>
                  <View className="min-w-[100px] flex-1 rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3 dark:border-[#30443a] dark:bg-[#192622]">
                    <Text className="text-[11px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">Sys BP</Text>
                    <Text className="mt-1 text-lg font-bold text-[#13231d] dark:text-[#edf5f1]">{patientVitals.systolicBp} mmHg</Text>
                  </View>
                  <View className="min-w-[100px] flex-1 rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3 dark:border-[#30443a] dark:bg-[#192622]">
                    <Text className="text-[11px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">NEWS2</Text>
                    <Text className="mt-1 text-lg font-bold text-[#13231d] dark:text-[#edf5f1]">{patientVitals.news2Score}</Text>
                  </View>
                </View>
              ) : (
                <Text className="text-xs text-[#52655b]">No telemetry recorded.</Text>
              )}
            </Card>

            <Card title="Sign Discharge & Generate Referral" subtitle="Releases summary to Patient Portal & issues expiring referral token">
              <View className="gap-3.5">
                <TextInput
                  multiline
                  numberOfLines={3}
                  value={dischargeNote}
                  onChangeText={setDischargeNote}
                  className={inputCls}
                />
                <View className="flex-row flex-wrap gap-2.5">
                  <Pressable
                    onPress={() => {
                      const res = signDischarge(patient.id, dischargeNote);
                      setDischargeStatus(res.message);
                    }}
                    className="rounded-xl bg-emerald-700 px-4 py-2.5 web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
                    <Text className="text-xs font-bold text-white dark:text-emerald-950">Sign & Release Discharge</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      const ref = createReferral(
                        patient.id,
                        'referral@citycardio.demo',
                        'Dr. Siddharth Sen',
                        'Specialist follow-up & continuity'
                      );
                      setRefTokenCreated(ref.token);
                    }}
                    className="rounded-xl border border-[#b6c8bf] bg-[#f6f8f7] px-4 py-2.5 web:transition-colors web:hover:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622]">
                    <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">Issue Referral Token</Text>
                  </Pressable>
                </View>
                {dischargeStatus ? (
                  <View className="rounded-xl border border-emerald-700/35 bg-emerald-50 px-3.5 py-2.5 dark:bg-emerald-950/50">
                    <Text className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">{dischargeStatus}</Text>
                  </View>
                ) : null}
                {refTokenCreated ? (
                  <View className="rounded-xl border border-blue-700/35 bg-blue-50 px-3.5 py-2.5 dark:bg-blue-950/50">
                    <Text className="font-mono text-xs font-semibold text-blue-900 dark:text-blue-200">
                      Issued Referral Token: {refTokenCreated} (Valid until 2026-12-10)
                    </Text>
                  </View>
                ) : null}
              </View>
            </Card>
          </View>
        </View>
      )}
    </View>
  );
}
