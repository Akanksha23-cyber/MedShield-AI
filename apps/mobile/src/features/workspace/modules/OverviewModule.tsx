import { Pressable, Text, View } from 'react-native';

import { Card, KpiTile, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';
import type { WorkspaceSectionId } from '../types';

export function OverviewModule({ onNavigate }: { onNavigate: (id: WorkspaceSectionId) => void }) {
  const { currentUser, hospitals, patients, doses, alerts, reports, audits } = useWorkspace();
  const openAlerts = alerts.filter((a) => a.status === 'OPEN' || a.status === 'ESCALATED');
  const pendingDoses = doses.filter((d) => d.status === 'SCHEDULED' || d.status === 'RESERVED');
  const pendingReports = reports.filter((r) => r.status === 'NEEDS_VERIFICATION');

  const quickActions: { id: WorkspaceSectionId; icon: string; label: string; desc: string }[] = [
    { id: 'nurse-meds', icon: '💊', label: 'Scan-to-Administer', desc: 'Dual-lock dose reservation & confirmation' },
    { id: 'monitoring', icon: '📡', label: 'IoT & NEWS2 Alerts', desc: 'Live telemetry stream & alert escalation' },
    { id: 'reception-ward', icon: '📋', label: 'Intake & QR Wristband', desc: 'Register patient, assign bed & print QR' },
    { id: 'doctor', icon: '🩺', label: 'Doctor Orders & Rx', desc: 'Prescribe with allergy checks & discharge' },
    { id: 'lab-ocr', icon: '🔬', label: 'Lab OCR Verification', desc: 'Compare extracted fields vs source scan' },
    { id: 'voice-handoff', icon: '🎙️', label: 'Voice & SBAR Handoff', desc: 'Hindi/Hinglish/English drafts & shift handoff' },
    { id: 'referral-rag', icon: '🔗', label: 'Referral & Scoped RAG', desc: 'Redeem expiring QR & ask cited questions' },
    { id: 'patient-portal', icon: '👤', label: 'Patient & Caregiver', desc: 'Released records, grants & corrections' },
  ];

  return (
    <View className="gap-6">
      <SectionHeader
        title={`Welcome, ${currentUser.name}`}
        subtitle={`${currentUser.title} · Use the top-right role switcher to test any of the 11 RBAC workspaces.`}
        right={<StatusBadge label={`Role: ${currentUser.role}`} tone="success" />}
      />

      <View className="flex-row flex-wrap gap-3.5">
        <KpiTile
          icon="🏥"
          label="Active Hospitals"
          value={hospitals.filter((h) => h.status === 'ACTIVE').length}
          hint={`${hospitals.length} total provisioned`}
        />
        <KpiTile
          icon="🛏️"
          label="Admitted Patients"
          value={patients.filter((p) => !p.discharged).length}
          hint="Synthetic prototype records"
        />
        <KpiTile
          icon="💊"
          label="Pending Doses"
          value={pendingDoses.length}
          hint="Protected by dual-lock"
        />
        <KpiTile
          icon="🚨"
          label="Open Alerts"
          value={openAlerts.length}
          hint={`${pendingReports.length} lab reports awaiting review`}
        />
      </View>

      <Card title="Clinical & Operational Workflows" subtitle="Jump directly into any prototype module">
        <View className="flex-row flex-wrap gap-3">
          {quickActions.map((a) => (
            <Pressable
              key={a.id}
              onPress={() => onNavigate(a.id)}
              className="min-w-[230px] flex-1 rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-4 web:transition-all web:duration-150 web:hover:border-emerald-600 web:hover:bg-emerald-50/60 dark:border-[#30443a] dark:bg-[#192622] dark:web:hover:border-emerald-400">
              <View className="flex-row items-center gap-2.5">
                <View className="h-8 w-8 items-center justify-center rounded-lg bg-white dark:bg-[#121c19]">
                  <Text className="text-base">{a.icon}</Text>
                </View>
                <Text className="flex-1 text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{a.label}</Text>
              </View>
              <Text className="mt-2 text-xs leading-4 text-[#42554c] dark:text-[#b9cbc2]">{a.desc}</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Card title="Recent Platform Audit Trail" subtitle="Every clinical safety check, dose lock, and access decision is logged">
        <View className="gap-2">
          {audits.slice(0, 6).map((ev, index) => (
            <View
              key={ev.id}
              className={`flex-row flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce5df] px-3.5 py-2.5 dark:border-[#30443a] ${
                index % 2 === 0 ? 'bg-[#f6f8f7] dark:bg-[#192622]' : 'bg-white dark:bg-[#121c19]'
              }`}>
              <View className="min-w-[200px] flex-1">
                <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                  {ev.action} · {ev.target}
                </Text>
                <Text className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                  {ev.actor} ({ev.role}) · {ev.timestamp}
                </Text>
              </View>
              <StatusBadge
                label={ev.outcome}
                tone={ev.outcome === 'SUCCESS' ? 'success' : ev.outcome === 'DENIED' ? 'critical' : 'warning'}
              />
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}
