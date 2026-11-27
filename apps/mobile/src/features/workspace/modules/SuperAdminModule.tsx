import { Pressable, Text, View } from 'react-native';

import { Card, KpiTile, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

export function SuperAdminModule() {
  const { applications, hospitals, users, audits, reviewApplication, setHospitalStatus, toggleUserBan } = useWorkspace();

  return (
    <View className="gap-6">
      <SectionHeader
        title="Platform Super Admin"
        subtitle="Hospital onboarding, workspace activation, account moderation, and platform audit. No default access to patient clinical records."
        right={<StatusBadge label="PLATFORM_ADMIN" tone="info" />}
      />

      <View className="flex-row flex-wrap gap-3.5">
        <KpiTile
          icon="📄"
          label="Hospital Applications"
          value={applications.length}
          hint={`${applications.filter((a) => a.status === 'UNDER_REVIEW').length} awaiting review`}
        />
        <KpiTile icon="🏥" label="Provisioned Hospitals" value={hospitals.length} />
        <KpiTile
          icon="👥"
          label="Platform Accounts"
          value={users.length}
          hint={`${users.filter((u) => u.status === 'BANNED').length} banned`}
        />
        <KpiTile icon="🛡️" label="Audit Events" value={audits.length} />
      </View>

      <Card title="Hospital Onboarding Applications" subtitle="Approve to provision a new isolated hospital workspace">
        <View className="gap-3">
          {applications.map((app) => (
            <View
              key={app.id}
              className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-4 dark:border-[#30443a] dark:bg-[#192622]">
              <View className="flex-row flex-wrap items-start justify-between gap-2">
                <View className="flex-1">
                  <Text className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{app.legalName}</Text>
                  <Text className="mt-0.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">
                    {app.city} · Ref: {app.businessReference} · Contact: {app.contactEmail}
                  </Text>
                  {app.notes ? (
                    <Text className="mt-1.5 text-xs text-[#52655b] dark:text-[#9cb0a5]">{app.notes}</Text>
                  ) : null}
                </View>
                <StatusBadge
                  label={app.status}
                  tone={
                    app.status === 'APPROVED'
                      ? 'success'
                      : app.status === 'REJECTED'
                        ? 'critical'
                        : app.status === 'CHANGES_REQUESTED'
                          ? 'warning'
                          : 'info'
                  }
                />
              </View>
              {app.status !== 'APPROVED' && app.status !== 'REJECTED' && (
                <View className="mt-3.5 flex-row flex-wrap gap-2">
                  <Pressable
                    onPress={() => reviewApplication(app.id, 'APPROVED', 'Approved and provisioned by Platform Admin.')}
                    className="rounded-xl bg-emerald-700 px-3.5 py-2 web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
                    <Text className="text-xs font-bold text-white dark:text-emerald-950">Approve & Provision</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => reviewApplication(app.id, 'CHANGES_REQUESTED', 'Please upload updated pharmacy license.')}
                    className="rounded-xl border border-amber-700/40 bg-amber-50 px-3.5 py-2 dark:bg-amber-950/60">
                    <Text className="text-xs font-semibold text-amber-900 dark:text-amber-200">Request Changes</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => reviewApplication(app.id, 'REJECTED', 'Verification failed.')}
                    className="rounded-xl border border-red-700/40 bg-red-50 px-3.5 py-2 dark:bg-red-950/60">
                    <Text className="text-xs font-semibold text-red-900 dark:text-red-200">Reject</Text>
                  </Pressable>
                </View>
              )}
            </View>
          ))}
        </View>
      </Card>

      <Card title="Hospital Workspaces" subtitle="Activate, restrict, or suspend tenant workspaces">
        <View className="gap-2.5">
          {hospitals.map((h) => (
            <View
              key={h.id}
              className="flex-row flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-4 dark:border-[#30443a] dark:bg-[#192622]">
              <View>
                <Text className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{h.name}</Text>
                <Text className="mt-0.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">
                  {h.city} · {h.timezone} · {h.departments.length} departments
                </Text>
              </View>
              <View className="flex-row flex-wrap items-center gap-2">
                <StatusBadge
                  label={h.status}
                  tone={h.status === 'ACTIVE' ? 'success' : h.status === 'SUSPENDED' ? 'critical' : 'warning'}
                />
                {h.status !== 'ACTIVE' && (
                  <Pressable onPress={() => setHospitalStatus(h.id, 'ACTIVE')} className="rounded-lg bg-emerald-700 px-3 py-1.5">
                    <Text className="text-xs font-semibold text-white">Activate</Text>
                  </Pressable>
                )}
                {h.status === 'ACTIVE' && (
                  <Pressable
                    onPress={() => setHospitalStatus(h.id, 'SUSPENDED')}
                    className="rounded-lg border border-red-700/40 bg-red-50 px-3 py-1.5 dark:bg-red-950/50">
                    <Text className="text-xs font-semibold text-red-700 dark:text-red-300">Suspend</Text>
                  </Pressable>
                )}
              </View>
            </View>
          ))}
        </View>
      </Card>

      <Card title="User Account Moderation" subtitle="Platform-wide ban/restore (does not erase medical history)">
        <View className="gap-2">
          {users.map((u, idx) => (
            <View
              key={u.id}
              className={`flex-row flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce5df] px-3.5 py-2.5 dark:border-[#30443a] ${
                idx % 2 === 0 ? 'bg-[#f6f8f7] dark:bg-[#192622]' : 'bg-white dark:bg-[#121c19]'
              }`}>
              <View>
                <Text className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                  {u.name} · {u.role}
                </Text>
                <Text className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">{u.email}</Text>
              </View>
              <View className="flex-row items-center gap-2">
                <StatusBadge label={u.status} tone={u.status === 'ACTIVE' ? 'success' : 'critical'} />
                {u.role !== 'PLATFORM_ADMIN' && (
                  <Pressable
                    onPress={() => toggleUserBan(u.id)}
                    className="rounded-lg border border-[#dce5df] bg-white px-3 py-1.5 dark:border-[#30443a] dark:bg-[#121c19]">
                    <Text className="text-xs font-semibold text-[#13231d] dark:text-[#edf5f1]">
                      {u.status === 'BANNED' ? 'Restore' : 'Ban'}
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}
