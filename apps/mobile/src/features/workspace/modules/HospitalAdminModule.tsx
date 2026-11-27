import { Pressable, Text, View } from 'react-native';

import { Card, KpiTile, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';
import type { BedStatus } from '../types';

export function HospitalAdminModule() {
  const { hospitals, beds, users, devices, patients, setBedStatus } = useWorkspace();
  const activeHospital = hospitals[0];
  const hospBeds = beds.filter((b) => b.hospitalId === activeHospital.id);
  const hospStaff = users.filter((u) => u.hospitalId === activeHospital.id && u.role !== 'PATIENT' && u.role !== 'CAREGIVER');

  return (
    <View className="gap-6">
      <SectionHeader
        title="Hospital Admin Operations"
        subtitle={`${activeHospital.name} · Departments, bed matrix, staff memberships, and IoT device fleet.`}
        right={<StatusBadge label={activeHospital.status} tone="success" />}
      />

      <View className="flex-row flex-wrap gap-3.5">
        <KpiTile icon="🏬" label="Departments" value={activeHospital.departments.length} />
        <KpiTile
          icon="🛏️"
          label="Available Beds"
          value={hospBeds.filter((b) => b.status === 'AVAILABLE').length}
          hint={`of ${hospBeds.length} total beds`}
        />
        <KpiTile icon="👩‍⚕️" label="Active Staff" value={hospStaff.length} />
        <KpiTile icon="📡" label="IoT Nodes" value={devices.length} hint="ESP32 & Simulator" />
      </View>

      <Card title="Departments" subtitle="Configured clinical units">
        <View className="flex-row flex-wrap gap-2">
          {activeHospital.departments.map((dept) => (
            <View key={dept} className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-2 dark:border-[#30443a] dark:bg-[#192622]">
              <Text className="text-xs font-semibold text-[#13231d] dark:text-[#edf5f1]">{dept}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card title="Ward & Bed Matrix" subtitle="Toggle bed readiness state (Available / Cleaning / Maintenance)">
        <View className="flex-row flex-wrap gap-3">
          {hospBeds.map((b) => {
            const occupant = patients.find((p) => p.id === b.patientId);
            const nextStatus: BedStatus =
              b.status === 'CLEANING' ? 'AVAILABLE' : b.status === 'AVAILABLE' ? 'MAINTENANCE' : b.status === 'MAINTENANCE' ? 'AVAILABLE' : 'OCCUPIED';
            return (
              <View
                key={b.id}
                className="min-w-[210px] flex-1 rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-4 dark:border-[#30443a] dark:bg-[#192622]">
                <View className="flex-row items-center justify-between gap-2">
                  <Text className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{b.bedLabel}</Text>
                  <StatusBadge
                    label={b.status}
                    tone={
                      b.status === 'AVAILABLE'
                        ? 'success'
                        : b.status === 'OCCUPIED'
                          ? 'info'
                          : 'warning'
                    }
                  />
                </View>
                <Text className="mt-1.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">
                  {b.ward} · Room {b.room}
                </Text>
                <Text className="mt-1 text-xs text-[#52655b] dark:text-[#9cb0a5]">
                  {occupant ? `Patient: ${occupant.name}` : 'Unoccupied'}
                </Text>
                {b.status !== 'OCCUPIED' && (
                  <Pressable
                    onPress={() => setBedStatus(b.id, nextStatus)}
                    className="mt-3 self-start rounded-lg border border-[#dce5df] bg-white px-3 py-1.5 web:transition-colors web:hover:border-emerald-600 dark:border-[#30443a] dark:bg-[#121c19]">
                    <Text className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      Mark {nextStatus}
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      </Card>

      <Card title="IoT Device Provisioning" subtitle="Hardware nodes bound to beds with freshness status">
        <View className="gap-2.5">
          {devices.map((d) => {
            const bed = beds.find((b) => b.id === d.bedId);
            return (
              <View
                key={d.id}
                className="flex-row flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-3 dark:border-[#30443a] dark:bg-[#192622]">
                <View>
                  <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{d.serial}</Text>
                  <Text className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                    {d.type} · Bed {bed?.bedLabel ?? 'Unassigned'} · Battery {d.batteryPct}%
                  </Text>
                </View>
                <StatusBadge label={d.freshness} tone={d.freshness === 'LIVE' ? 'info' : 'neutral'} />
              </View>
            );
          })}
        </View>
      </Card>
    </View>
  );
}
