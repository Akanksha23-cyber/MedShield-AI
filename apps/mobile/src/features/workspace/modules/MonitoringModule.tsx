import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

const vitalInputCls =
  'rounded-xl border border-[#b6c8bf] bg-white px-3 py-2 text-sm text-[#13231d] focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]';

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
    <View className="gap-6">
      <SectionHeader
        title="IoT Telemetry & NEWS2 Early-Warning Alerts"
        subtitle="Quality-aware ESP32 / Python simulator telemetry, deterministic NEWS2 scoring, and durable alert lifecycle."
        right={
          <Pressable
            onPress={() => setSimulatorRunning(!simulatorRunning)}
            className={`rounded-xl px-4 py-2.5 web:shadow-sm web:transition-colors ${
              simulatorRunning ? 'bg-amber-600 web:hover:bg-amber-700' : 'bg-emerald-700 web:hover:bg-emerald-800 dark:bg-emerald-400'
            }`}>
            <Text className={`text-xs font-bold ${simulatorRunning ? 'text-white' : 'text-white dark:text-emerald-950'}`}>
              {simulatorRunning ? '⏸ Pause Live Stream' : '▶ Start Live IoT Stream'}
            </Text>
          </Pressable>
        }
      />

      {/* Live Vitals Grid */}
      <View className="flex-row flex-wrap gap-3.5">
        {vitals.map((v) => {
          const pat = patients.find((p) => p.id === v.patientId);
          return (
            <View
              key={v.id}
              className="min-w-[290px] flex-1 rounded-2xl border border-[#dce5df] bg-white p-4 web:shadow-sm dark:border-[#30443a] dark:bg-[#121c19]">
              <View className="flex-row items-start justify-between gap-2">
                <View>
                  <Text className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{pat?.name ?? v.patientId}</Text>
                  <Text className="mt-0.5 text-xs text-[#52655b] dark:text-[#9cb0a5]">
                    Bed {pat?.bedLabel} · {v.deviceId} · {v.recordedAt}
                  </Text>
                </View>
                <StatusBadge label={v.freshness} tone={v.freshness === 'LIVE' ? 'info' : 'neutral'} />
              </View>

              <View className="mt-3.5 flex-row flex-wrap gap-2.5">
                <View className="min-w-[64px] flex-1 rounded-xl bg-[#f6f8f7] p-2.5 dark:bg-[#192622]">
                  <Text className="text-[10px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">HR</Text>
                  <Text className="mt-0.5 text-base font-bold text-[#13231d] dark:text-[#edf5f1]">{v.hr} bpm</Text>
                </View>
                <View className="min-w-[64px] flex-1 rounded-xl bg-[#f6f8f7] p-2.5 dark:bg-[#192622]">
                  <Text className="text-[10px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">SpO₂</Text>
                  <Text className="mt-0.5 text-base font-bold text-[#13231d] dark:text-[#edf5f1]">{v.spo2}%</Text>
                </View>
                <View className="min-w-[64px] flex-1 rounded-xl bg-[#f6f8f7] p-2.5 dark:bg-[#192622]">
                  <Text className="text-[10px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">RR</Text>
                  <Text className="mt-0.5 text-base font-bold text-[#13231d] dark:text-[#edf5f1]">{v.rr}/m</Text>
                </View>
                <View className="min-w-[64px] flex-1 rounded-xl bg-[#f6f8f7] p-2.5 dark:bg-[#192622]">
                  <Text className="text-[10px] font-semibold uppercase text-[#52655b] dark:text-[#9cb0a5]">Sys BP</Text>
                  <Text className="mt-0.5 text-base font-bold text-[#13231d] dark:text-[#edf5f1]">{v.systolicBp}</Text>
                </View>
              </View>

              <View className="mt-3.5 flex-row items-center justify-between border-t border-[#eef2ef] pt-3 dark:border-[#24342c]">
                <StatusBadge
                  label={`NEWS2: ${v.news2Score} (${v.riskLevel})`}
                  tone={v.news2Score >= 7 ? 'critical' : v.news2Score >= 5 ? 'warning' : 'success'}
                />
                <Pressable
                  onPress={() => injectDeterioration(v.patientId)}
                  className="rounded-lg border border-red-700/35 bg-red-50 px-3 py-1.5 web:transition-colors web:hover:bg-red-100 dark:bg-red-950/60">
                  <Text className="text-xs font-semibold text-red-900 dark:text-red-200">⚡ Inject Deterioration</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>

      <View className="gap-5 lg:flex-row">
        {/* Alert Lifecycle */}
        <View className="flex-1">
          <Card title="Early-Warning Alert Queue" subtitle="Acknowledged does not mean resolved; requires explicit resolution">
            <View className="gap-3">
              {alerts.map((a) => (
                <View key={a.id} className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-4 dark:border-[#30443a] dark:bg-[#192622]">
                  <View className="flex-row flex-wrap items-center justify-between gap-2">
                    <Text className="flex-1 text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{a.title}</Text>
                    <StatusBadge
                      label={a.status}
                      tone={a.status === 'RESOLVED' ? 'success' : a.status === 'ACKNOWLEDGED' ? 'warning' : 'critical'}
                    />
                  </View>
                  <Text className="mt-1.5 text-xs leading-4 text-[#42554c] dark:text-[#b9cbc2]">{a.detail}</Text>
                  <Text className="mt-1 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                    Created {a.createdAt}
                    {a.acknowledgedBy ? ` · Ack by ${a.acknowledgedBy} (${a.acknowledgedAt})` : ''}
                  </Text>
                  {a.status !== 'RESOLVED' && (
                    <View className="mt-3 flex-row flex-wrap gap-2">
                      {a.status === 'OPEN' && (
                        <Pressable
                          onPress={() => updateAlertStatus(a.id, 'ACKNOWLEDGED')}
                          className="rounded-lg bg-amber-600 px-3 py-1.5 web:transition-colors web:hover:bg-amber-700">
                          <Text className="text-xs font-semibold text-white">Acknowledge</Text>
                        </Pressable>
                      )}
                      <Pressable
                        onPress={() => updateAlertStatus(a.id, 'ESCALATED')}
                        className="rounded-lg border border-red-700/40 bg-red-50 px-3 py-1.5 dark:bg-red-950/50">
                        <Text className="text-xs font-semibold text-red-700 dark:text-red-300">Escalate</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => updateAlertStatus(a.id, 'RESOLVED')}
                        className="rounded-lg bg-emerald-700 px-3 py-1.5 web:transition-colors web:hover:bg-emerald-800">
                        <Text className="text-xs font-semibold text-white">Resolve</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </Card>
        </View>

        {/* Manual Vitals Entry */}
        <View className="flex-1">
          <Card title="Record Bedside Vitals (NEWS2)" subtitle="Computes NEWS2 score and triggers alert if >= 5">
            <View className="gap-3.5">
              <View className="flex-row flex-wrap gap-2">
                {patients.map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => setSelectedPatientId(p.id)}
                    className={`rounded-full border px-3 py-1.5 web:transition-colors ${
                      selectedPatientId === p.id
                        ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                        : 'border-[#dce5df] bg-[#f6f8f7] dark:border-[#30443a] dark:bg-[#192622]'
                    }`}>
                    <Text className="text-xs font-semibold text-[#13231d] dark:text-[#edf5f1]">{p.name}</Text>
                  </Pressable>
                ))}
              </View>
              <View className="flex-row flex-wrap gap-2.5">
                <View className="min-w-[95px] flex-1 gap-1.5">
                  <Text className="text-xs font-semibold text-[#52655b] dark:text-[#9cb0a5]">HR (bpm)</Text>
                  <TextInput value={hr} onChangeText={setHr} keyboardType="numeric" className={vitalInputCls} />
                </View>
                <View className="min-w-[95px] flex-1 gap-1.5">
                  <Text className="text-xs font-semibold text-[#52655b] dark:text-[#9cb0a5]">SpO₂ (%)</Text>
                  <TextInput value={spo2} onChangeText={setSpo2} keyboardType="numeric" className={vitalInputCls} />
                </View>
                <View className="min-w-[95px] flex-1 gap-1.5">
                  <Text className="text-xs font-semibold text-[#52655b] dark:text-[#9cb0a5]">RR (/min)</Text>
                  <TextInput value={rr} onChangeText={setRr} keyboardType="numeric" className={vitalInputCls} />
                </View>
                <View className="min-w-[95px] flex-1 gap-1.5">
                  <Text className="text-xs font-semibold text-[#52655b] dark:text-[#9cb0a5]">Temp (°C)</Text>
                  <TextInput value={temp} onChangeText={setTemp} keyboardType="numeric" className={vitalInputCls} />
                </View>
                <View className="min-w-[95px] flex-1 gap-1.5">
                  <Text className="text-xs font-semibold text-[#52655b] dark:text-[#9cb0a5]">Sys BP</Text>
                  <TextInput value={bp} onChangeText={setBp} keyboardType="numeric" className={vitalInputCls} />
                </View>
              </View>
              <Pressable
                onPress={() =>
                  recordManualVitals(
                    selectedPatientId || patients[0].id,
                    Number(hr) || 80,
                    Number(spo2) || 98,
                    Number(temp) || 37,
                    Number(rr) || 16,
                    Number(bp) || 120
                  )
                }
                className="items-center rounded-xl bg-emerald-700 py-3 web:shadow-sm web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
                <Text className="text-xs font-bold text-white dark:text-emerald-950">Save Vitals & Compute NEWS2</Text>
              </Pressable>
            </View>
          </Card>
        </View>
      </View>
    </View>
  );
}
