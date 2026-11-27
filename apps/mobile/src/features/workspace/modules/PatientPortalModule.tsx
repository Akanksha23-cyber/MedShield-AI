import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

const inputCls =
  'rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-xs text-[#13231d] focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]';

export function PatientPortalModule() {
  const {
    patients,
    reports,
    caregiverGrants,
    corrections,
    createCaregiverGrant,
    revokeCaregiverGrant,
    submitCorrection,
  } = useWorkspace();

  const patient = patients[0];
  const releasedReports = reports.filter((r) => r.patientId === patient.id && r.status === 'RELEASED');
  const myGrants = caregiverGrants.filter((g) => g.patientId === patient.id);
  const myCorrections = corrections.filter((c) => c.patientId === patient.id);

  const [cgName, setCgName] = useState('');
  const [cgRel, setCgRel] = useState('Daughter');
  const [corrField, setCorrField] = useState('Allergy list');
  const [corrReason, setCorrReason] = useState('');

  return (
    <View className="gap-6">
      <SectionHeader
        title="Patient & Caregiver Portal"
        subtitle="Verified portal view for released records, time-limited caregiver access grants, and correction requests."
        right={<StatusBadge label={`Linked: ${patient.mrn}`} tone="success" />}
      />

      <Card title={`${patient.name} · Admission Summary`} subtitle={`${patient.ward} · Bed ${patient.bedLabel} · Attending: ${patient.attendingDoctor}`}>
        <View className="gap-1.5">
          <Text className="text-xs text-[#42554c] dark:text-[#b9cbc2]">Diagnosis: {patient.diagnosis}</Text>
          <Text className="text-xs text-[#42554c] dark:text-[#b9cbc2]">
            Documented Allergies: {patient.allergies.join(', ') || 'None'}
          </Text>
        </View>
        {patient.dischargeSummary ? (
          <View className="mt-3.5 rounded-xl border border-emerald-700/35 bg-emerald-50 p-3.5 dark:bg-[#123b2c]">
            <Text className="text-xs font-bold text-emerald-900 dark:text-emerald-200">Released Discharge Summary</Text>
            <Text className="mt-1 text-xs leading-5 text-emerald-900 dark:text-emerald-100">{patient.dischargeSummary}</Text>
          </View>
        ) : null}
      </Card>

      <View className="gap-5 lg:flex-row">
        <View className="flex-1 gap-5">
          <Card title="Released Lab & Radiology Reports" subtitle="Only clinician-verified and released reports appear here">
            <View className="gap-2.5">
              {releasedReports.map((r) => (
                <View key={r.id} className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3.5 dark:border-[#30443a] dark:bg-[#192622]">
                  <View className="flex-row items-center justify-between gap-2">
                    <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{r.title}</Text>
                    <StatusBadge label="RELEASED" tone="success" />
                  </View>
                  {r.fields.map((f) => (
                    <Text key={f.key} className="mt-1 text-xs text-[#42554c] dark:text-[#b9cbc2]">
                      {f.label}: {f.verifiedValue}
                    </Text>
                  ))}
                </View>
              ))}
              {releasedReports.length === 0 && (
                <Text className="text-xs text-[#52655b]">No reports released yet.</Text>
              )}
            </View>
          </Card>

          <Card title="Request Record Correction" subtitle="Patients cannot directly edit signed records; requests go to clinical review">
            <View className="gap-2.5">
              <TextInput
                value={corrField}
                onChangeText={setCorrField}
                placeholder="Field to review"
                placeholderTextColor="#788c80"
                className={inputCls}
              />
              <TextInput
                value={corrReason}
                onChangeText={setCorrReason}
                placeholder="Describe correction needed..."
                placeholderTextColor="#788c80"
                className={inputCls}
              />
              <Pressable
                onPress={() => {
                  if (!corrReason.trim()) return;
                  submitCorrection(patient.id, corrField, corrReason);
                  setCorrReason('');
                }}
                className="items-center rounded-xl bg-emerald-700 py-2.5 web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
                <Text className="text-xs font-bold text-white dark:text-emerald-950">Submit Correction Request</Text>
              </Pressable>
              {myCorrections.map((c) => (
                <View key={c.id} className="flex-row items-center justify-between rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-2.5 dark:border-[#30443a] dark:bg-[#192622]">
                  <View className="flex-1 pr-2">
                    <Text className="text-xs font-semibold text-[#13231d] dark:text-[#edf5f1]">{c.field}</Text>
                    <Text className="text-[11px] text-[#52655b] dark:text-[#9cb0a5]">{c.reason}</Text>
                  </View>
                  <StatusBadge label={c.status} tone="info" />
                </View>
              ))}
            </View>
          </Card>
        </View>

        <View className="flex-1">
          <Card title="Caregiver Access Grants" subtitle="Grant or immediately revoke caregiver read access">
            <View className="gap-3.5">
              <View className="flex-row gap-2">
                <TextInput
                  value={cgName}
                  onChangeText={setCgName}
                  placeholder="Caregiver name"
                  placeholderTextColor="#788c80"
                  className={`flex-1 ${inputCls}`}
                />
                <TextInput
                  value={cgRel}
                  onChangeText={setCgRel}
                  placeholder="Relation"
                  placeholderTextColor="#788c80"
                  className={`w-28 ${inputCls}`}
                />
              </View>
              <Pressable
                onPress={() => {
                  if (!cgName.trim()) return;
                  createCaregiverGrant(patient.id, cgName.trim(), cgRel, 'Released Reports & Summary', '2026-12-15');
                  setCgName('');
                }}
                className="items-center rounded-xl bg-emerald-700 py-2.5 web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
                <Text className="text-xs font-bold text-white dark:text-emerald-950">Grant Caregiver Access</Text>
              </Pressable>

              <View className="gap-2 pt-1">
                {myGrants.map((g) => (
                  <View key={g.id} className="flex-row items-center justify-between rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-3.5 dark:border-[#30443a] dark:bg-[#192622]">
                    <View className="flex-1 pr-2">
                      <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                        {g.caregiverName} ({g.relationship})
                      </Text>
                      <Text className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                        {g.scope} · Expires {g.expiresAt}
                      </Text>
                    </View>
                    {g.revoked ? (
                      <StatusBadge label="REVOKED" tone="critical" />
                    ) : (
                      <Pressable
                        onPress={() => revokeCaregiverGrant(g.id)}
                        className="rounded-lg border border-red-700/40 bg-red-50 px-3 py-1.5 dark:bg-red-950/50">
                        <Text className="text-xs font-semibold text-red-700 dark:text-red-300">Revoke</Text>
                      </Pressable>
                    )}
                  </View>
                ))}
              </View>
            </View>
          </Card>
        </View>
      </View>
    </View>
  );
}
