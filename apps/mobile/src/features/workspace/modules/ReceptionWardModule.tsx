import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

const inputCls =
  'rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-sm text-[#13231d] web:transition-colors focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]';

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
    <View className="gap-6">
      <SectionHeader
        title="Reception, Admission & Ward Operations"
        subtitle="Register synthetic patients, assign beds, issue QR wristbands, and track ward readiness tasks."
        right={<StatusBadge label={`${availableBeds.length} Beds Open`} tone={availableBeds.length ? 'success' : 'warning'} />}
      />

      <View className="gap-5 lg:flex-row">
        <View className="flex-1">
          <Card title="Walk-In Registration & Admission" subtitle="Creates local MRN, Admission ID, and QR wristband">
            <View className="gap-3.5">
              <View className="gap-1.5">
                <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Patient Full Name</Text>
                <TextInput
                  placeholder="e.g. Kabir Malhotra"
                  placeholderTextColor="#788c80"
                  value={name}
                  onChangeText={setName}
                  className={inputCls}
                />
              </View>
              <View className="flex-row gap-3">
                <View className="flex-1 gap-1.5">
                  <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Age</Text>
                  <TextInput
                    keyboardType="numeric"
                    placeholder="45"
                    placeholderTextColor="#788c80"
                    value={age}
                    onChangeText={setAge}
                    className={inputCls}
                  />
                </View>
                <View className="flex-1 gap-1.5">
                  <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Sex</Text>
                  <View className="flex-row gap-1.5">
                    {(['F', 'M', 'O'] as const).map((s) => (
                      <Pressable
                        key={s}
                        onPress={() => setSex(s)}
                        className={`flex-1 items-center rounded-xl border py-2.5 web:transition-colors ${
                          sex === s
                            ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                            : 'border-[#dce5df] bg-[#f6f8f7] dark:border-[#30443a] dark:bg-[#192622]'
                        }`}>
                        <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{s}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
                <View className="flex-1 gap-1.5">
                  <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Blood Group</Text>
                  <TextInput
                    placeholder="B+"
                    placeholderTextColor="#788c80"
                    value={bloodGroup}
                    onChangeText={setBloodGroup}
                    className={inputCls}
                  />
                </View>
              </View>
              <View className="gap-1.5">
                <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Known Allergies (comma-separated)</Text>
                <TextInput
                  placeholder="e.g. Penicillin, Sulfa drugs"
                  placeholderTextColor="#788c80"
                  value={allergies}
                  onChangeText={setAllergies}
                  className={inputCls}
                />
              </View>
              <View className="gap-1.5">
                <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Chief Complaint / Working Diagnosis</Text>
                <TextInput
                  placeholder="e.g. Acute bronchitis · Observation"
                  placeholderTextColor="#788c80"
                  value={diagnosis}
                  onChangeText={setDiagnosis}
                  className={inputCls}
                />
              </View>
              <View className="gap-1.5">
                <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">Assign Available Bed</Text>
                <View className="flex-row flex-wrap gap-2">
                  {availableBeds.map((b) => {
                    const active = (selectedBedId || availableBeds[0]?.id) === b.id;
                    return (
                      <Pressable
                        key={b.id}
                        onPress={() => setSelectedBedId(b.id)}
                        className={`rounded-xl border px-3.5 py-2 web:transition-colors ${
                          active
                            ? 'border-emerald-700 bg-emerald-700 dark:border-emerald-400 dark:bg-emerald-400'
                            : 'border-[#dce5df] bg-[#f6f8f7] dark:border-[#30443a] dark:bg-[#192622]'
                        }`}>
                        <Text
                          className={`text-xs font-semibold ${
                            active ? 'text-white dark:text-emerald-950' : 'text-[#13231d] dark:text-[#edf5f1]'
                          }`}>
                          {b.bedLabel} ({b.ward})
                        </Text>
                      </Pressable>
                    );
                  })}
                  {availableBeds.length === 0 && (
                    <Text className="text-xs text-amber-700 dark:text-amber-300">
                      No beds currently AVAILABLE. Complete cleaning in Ward Tasks below.
                    </Text>
                  )}
                </View>
              </View>

              <Pressable
                onPress={handleAdmit}
                className="mt-1 items-center rounded-xl bg-emerald-700 py-3 web:shadow-sm web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
                <Text className="text-sm font-bold text-white dark:text-emerald-950">Register & Issue QR Wristband</Text>
              </Pressable>

              {feedback && (
                <View
                  className={`rounded-xl border px-3.5 py-2.5 ${
                    feedback.ok
                      ? 'border-emerald-700/35 bg-emerald-50 dark:bg-emerald-950/50'
                      : 'border-red-700/35 bg-red-50 dark:bg-red-950/50'
                  }`}>
                  <Text
                    className={`text-xs font-semibold ${
                      feedback.ok ? 'text-emerald-900 dark:text-emerald-200' : 'text-red-900 dark:text-red-200'
                    }`}>
                    {feedback.text}
                  </Text>
                </View>
              )}
            </View>
          </Card>
        </View>

        <View className="flex-1 gap-5">
          <Card title="QR Wristband Preview" subtitle="Used by nurses for Scan-to-Administer dual lock">
            <View className="mb-3.5 flex-row flex-wrap gap-2">
              {patients.map((p) => (
                <Pressable
                  key={p.id}
                  onPress={() => setSelectedPatientId(p.id)}
                  className={`rounded-full border px-3 py-1.5 web:transition-colors ${
                    activePatient?.id === p.id
                      ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                      : 'border-[#dce5df] bg-[#f6f8f7] dark:border-[#30443a] dark:bg-[#192622]'
                  }`}>
                  <Text className="text-xs font-semibold text-[#13231d] dark:text-[#edf5f1]">{p.name}</Text>
                </Pressable>
              ))}
            </View>
            {activePatient && (
              <View className="rounded-2xl border border-dashed border-emerald-700/50 bg-[#f6f8f7] p-4 dark:bg-[#192622]">
                <View className="flex-row items-center justify-between gap-4">
                  <View className="flex-1">
                    <Text className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      MediShield Wristband
                    </Text>
                    <Text className="mt-1 text-lg font-bold text-[#13231d] dark:text-[#edf5f1]">{activePatient.name}</Text>
                    <Text className="text-xs text-[#42554c] dark:text-[#b9cbc2]">
                      {activePatient.mrn} · {activePatient.admissionId}
                    </Text>
                    <Text className="mt-1 text-xs font-semibold text-[#13231d] dark:text-[#edf5f1]">
                      Ward {activePatient.ward} · Bed {activePatient.bedLabel}
                    </Text>
                    <Text className="mt-2 font-mono text-xs text-[#52655b] dark:text-[#9cb0a5]">
                      QR: {activePatient.wristbandQr}
                    </Text>
                  </View>
                  {/* Realistic 7x7 QR Matrix */}
                  <View className="rounded-xl border border-[#dce5df] bg-white p-2">
                    <View className="gap-0.5">
                      {Array.from({ length: 7 }).map((_, row) => (
                        <View key={row} className="flex-row gap-0.5">
                          {Array.from({ length: 7 }).map((__, col) => (
                            <View
                              key={col}
                              className={`h-2.5 w-2.5 rounded-[1px] ${
                                isQrCellFilled(row, col, activePatient.name.length) ? 'bg-[#13231d]' : 'bg-white'
                              }`}
                            />
                          ))}
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              </View>
            )}
          </Card>

          <Card title="Ward Staff Tasks & Bed Readiness" subtitle="Operational tasks separated from clinical prescribing">
            <View className="gap-2">
              {wardTasks.map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => toggleWardTask(t.id)}
                  className="flex-row items-center justify-between rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-3 web:transition-colors web:hover:border-emerald-600/40 dark:border-[#30443a] dark:bg-[#192622]">
                  <View className="flex-1 pr-2">
                    <Text
                      className={`text-xs font-semibold ${
                        t.completed ? 'line-through text-[#52655b]' : 'text-[#13231d] dark:text-[#edf5f1]'
                      }`}>
                      {t.completed ? '☑ ' : '☐ '}
                      {t.title}
                    </Text>
                    <Text className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                      {t.ward} · {t.assignedTo}
                    </Text>
                  </View>
                  <StatusBadge
                    label={t.completed ? 'DONE' : t.priority}
                    tone={t.completed ? 'success' : t.priority === 'URGENT' ? 'warning' : 'neutral'}
                  />
                </Pressable>
              ))}
              {beds
                .filter((b) => b.status === 'CLEANING')
                .map((b) => (
                  <Pressable
                    key={b.id}
                    onPress={() => setBedStatus(b.id, 'AVAILABLE')}
                    className="mt-1 items-center rounded-xl border border-emerald-700/40 bg-emerald-50 py-2.5 web:transition-colors web:hover:bg-emerald-100 dark:bg-[#123b2c]">
                    <Text className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      Complete Sanitization: Mark {b.bedLabel} AVAILABLE
                    </Text>
                  </Pressable>
                ))}
            </View>
          </Card>
        </View>
      </View>
    </View>
  );
}
