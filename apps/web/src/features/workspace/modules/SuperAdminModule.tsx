import { Card, KpiTile, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace } from '../store';

export function SuperAdminModule() {
  const { applications, hospitals, users, audits, reviewApplication, setHospitalStatus, toggleUserBan } = useWorkspace();

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Platform Super Admin"
        subtitle="Hospital onboarding, workspace activation, account moderation, and platform audit. No default access to patient clinical records."
        right={<StatusBadge label="PLATFORM_ADMIN" tone="info" />}
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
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
      </div>

      <Card title="Hospital Onboarding Applications" subtitle="Approve to provision a new isolated hospital workspace">
        <div className="flex flex-col gap-3">
          {applications.map((app) => (
            <div
              key={app.id}
              className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-4 dark:border-[#30443a] dark:bg-[#192622]">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{app.legalName}</div>
                  <div className="mt-0.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">
                    {app.city} · Ref: {app.businessReference} · Contact: {app.contactEmail}
                  </div>
                  {app.notes ? (
                    <div className="mt-1.5 text-xs text-[#52655b] dark:text-[#9cb0a5]">{app.notes}</div>
                  ) : null}
                </div>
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
              </div>
              {app.status !== 'APPROVED' && app.status !== 'REJECTED' && (
                <div className="mt-3.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => reviewApplication(app.id, 'APPROVED', 'Approved and provisioned by Platform Admin.')}
                    className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
                    Approve & Provision
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewApplication(app.id, 'CHANGES_REQUESTED', 'Please upload updated pharmacy license.')}
                    className="rounded-xl border border-amber-700/40 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                    Request Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewApplication(app.id, 'REJECTED', 'Verification failed.')}
                    className="rounded-xl border border-red-700/40 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-900 dark:bg-red-950/60 dark:text-red-200">
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card title="Hospital Workspaces" subtitle="Activate, restrict, or suspend tenant workspaces">
        <div className="flex flex-col gap-2.5">
          {hospitals.map((h) => (
            <div
              key={h.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-4 dark:border-[#30443a] dark:bg-[#192622]">
              <div>
                <div className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{h.name}</div>
                <div className="mt-0.5 text-xs text-[#42554c] dark:text-[#b9cbc2]">
                  {h.city} · {h.timezone} · {h.departments.length} departments
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={h.status}
                  tone={h.status === 'ACTIVE' ? 'success' : h.status === 'SUSPENDED' ? 'critical' : 'warning'}
                />
                {h.status !== 'ACTIVE' && (
                  <button
                    type="button"
                    onClick={() => setHospitalStatus(h.id, 'ACTIVE')}
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white">
                    Activate
                  </button>
                )}
                {h.status === 'ACTIVE' && (
                  <button
                    type="button"
                    onClick={() => setHospitalStatus(h.id, 'SUSPENDED')}
                    className="rounded-lg border border-red-700/40 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
                    Suspend
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="User Account Moderation" subtitle="Platform-wide ban/restore (does not erase medical history)">
        <div className="flex flex-col gap-2">
          {users.map((u, idx) => (
            <div
              key={u.id}
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce5df] px-3.5 py-2.5 dark:border-[#30443a] ${
                idx % 2 === 0 ? 'bg-[#f6f8f7] dark:bg-[#192622]' : 'bg-white dark:bg-[#121c19]'
              }`}>
              <div>
                <div className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                  {u.name} · {u.role}
                </div>
                <div className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">{u.email}</div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={u.status} tone={u.status === 'ACTIVE' ? 'success' : 'critical'} />
                {u.role !== 'PLATFORM_ADMIN' && (
                  <button
                    type="button"
                    onClick={() => toggleUserBan(u.id)}
                    className="rounded-lg border border-[#dce5df] bg-white px-3 py-1.5 text-xs font-semibold text-[#13231d] dark:border-[#30443a] dark:bg-[#121c19] dark:text-[#edf5f1]">
                    {u.status === 'BANNED' ? 'Restore' : 'Ban'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
