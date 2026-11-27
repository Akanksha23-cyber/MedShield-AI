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
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Hospital Admin Operations"
        subtitle={`${activeHospital.name} · Departments, bed matrix, staff memberships, and IoT device fleet.`}
        right={<StatusBadge label={activeHospital.status} tone="success" />}
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile icon="🏬" label="Departments" value={activeHospital.departments.length} />
        <KpiTile
          icon="🛏️"
          label="Available Beds"
          value={hospBeds.filter((b) => b.status === 'AVAILABLE').length}
          hint={`of ${hospBeds.length} total beds`}
        />
        <KpiTile icon="👩‍⚕️" label="Active Staff" value={hospStaff.length} />
        <KpiTile icon="📡" label="IoT Nodes" value={devices.length} hint="ESP32 & Simulator" />
      </div>

      <Card title="Departments" subtitle="Configured clinical units">
        <div className="flex flex-wrap gap-2">
          {activeHospital.departments.map((dept) => (
            <span
              key={dept}
              className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-2 text-xs font-semibold text-[#13231d] dark:border-[#30443a] dark:bg-[#192622] dark:text-[#edf5f1]">
              {dept}
            </span>
          ))}
        </div>
      </Card>

      <Card title="Ward & Bed Matrix" subtitle="Toggle bed readiness state (Available / Cleaning / Maintenance)">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hospBeds.map((b) => {
            const occupant = patients.find((p) => p.id === b.patientId);
            const nextStatus: BedStatus =
              b.status === 'CLEANING' ? 'AVAILABLE' : b.status === 'AVAILABLE' ? 'MAINTENANCE' : b.status === 'MAINTENANCE' ? 'AVAILABLE' : 'OCCUPIED';
            return (
              <div
                key={b.id}
                className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-4 dark:border-[#30443a] dark:bg-[#192622]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{b.bedLabel}</span>
                  <StatusBadge
                    label={b.status}
                    tone={b.status === 'AVAILABLE' ? 'success' : b.status === 'OCCUPIED' ? 'info' : 'warning'}
                  />
                </div>
                <div className="mt-1.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">
                  {b.ward} · Room {b.room}
                </div>
                <div className="mt-1 text-xs text-[#52655b] dark:text-[#9cb0a5]">
                  {occupant ? `Patient: ${occupant.name}` : 'Unoccupied'}
                </div>
                {b.status !== 'OCCUPIED' && (
                  <button
                    type="button"
                    onClick={() => setBedStatus(b.id, nextStatus)}
                    className="mt-3 rounded-lg border border-[#dce5df] bg-white px-3 py-1.5 text-[11px] font-semibold text-emerald-700 transition-colors hover:border-emerald-600 dark:border-[#30443a] dark:bg-[#121c19] dark:text-emerald-400">
                    Mark {nextStatus}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="IoT Device Provisioning" subtitle="Hardware nodes bound to beds with freshness status">
        <div className="flex flex-col gap-2.5">
          {devices.map((d) => {
            const bed = beds.find((b) => b.id === d.bedId);
            return (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-3 dark:border-[#30443a] dark:bg-[#192622]">
                <div>
                  <div className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{d.serial}</div>
                  <div className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                    {d.type} · Bed {bed?.bedLabel ?? 'Unassigned'} · Battery {d.batteryPct}%
                  </div>
                </div>
                <StatusBadge label={d.freshness} tone={d.freshness === 'LIVE' ? 'info' : 'neutral'} />
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
