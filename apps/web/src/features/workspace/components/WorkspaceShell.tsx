import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import { useWebTheme, type WebTheme } from '../../theme';
import { useWorkspace } from '../store';
import type { UserRole, WorkspaceSectionId } from '../types';
import { StatusBadge } from './StatusBadge';

export interface NavItem {
  id: WorkspaceSectionId;
  label: string;
  shortLabel: string;
  icon: string;
  roles: UserRole[];
}

export const WORKSPACE_NAV_ITEMS: NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Home',
    icon: '⌂',
    roles: ['PLATFORM_ADMIN', 'HOSPITAL_ADMIN', 'RECEPTIONIST', 'WARD_STAFF', 'DOCTOR', 'NURSE', 'LAB_TECH', 'PATIENT', 'CAREGIVER', 'REFERRAL_DOCTOR', 'RESEARCHER'],
  },
  { id: 'super-admin', label: 'Super Admin', shortLabel: 'Platform', icon: '🛡️', roles: ['PLATFORM_ADMIN'] },
  { id: 'hospital-admin', label: 'Hospital Admin', shortLabel: 'Hospital', icon: '🏥', roles: ['HOSPITAL_ADMIN', 'PLATFORM_ADMIN'] },
  { id: 'reception-ward', label: 'Reception & Ward', shortLabel: 'Intake', icon: '📋', roles: ['RECEPTIONIST', 'WARD_STAFF', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE'] },
  { id: 'doctor', label: 'Doctor Orders & Rx', shortLabel: 'Doctor', icon: '🩺', roles: ['DOCTOR'] },
  { id: 'nurse-meds', label: 'Nurse Scan & Meds', shortLabel: 'Meds', icon: '💊', roles: ['NURSE', 'DOCTOR'] },
  { id: 'monitoring', label: 'IoT & NEWS2 Alerts', shortLabel: 'Vitals', icon: '📡', roles: ['DOCTOR', 'NURSE', 'WARD_STAFF', 'HOSPITAL_ADMIN'] },
  { id: 'lab-ocr', label: 'Lab Reports & OCR', shortLabel: 'Labs', icon: '🔬', roles: ['LAB_TECH', 'DOCTOR'] },
  { id: 'voice-handoff', label: 'Voice & SBAR Handoff', shortLabel: 'Handoff', icon: '🎙️', roles: ['NURSE', 'DOCTOR'] },
  { id: 'patient-portal', label: 'Patient & Caregiver', shortLabel: 'Portal', icon: '👤', roles: ['PATIENT', 'CAREGIVER'] },
  { id: 'referral-rag', label: 'Referral & Scoped RAG', shortLabel: 'Referral', icon: '🔗', roles: ['REFERRAL_DOCTOR', 'DOCTOR'] },
  { id: 'research', label: 'AI & Research', shortLabel: 'Research', icon: '🧪', roles: ['RESEARCHER', 'DOCTOR'] },
];

const ROLE_META: Record<UserRole, { label: string; desc: string }> = {
  PLATFORM_ADMIN: { label: 'Super Admin', desc: 'Tenants, approvals & audit' },
  HOSPITAL_ADMIN: { label: 'Hospital Admin', desc: 'Wards, beds & IoT fleet' },
  RECEPTIONIST: { label: 'Receptionist', desc: 'Registration & QR intake' },
  WARD_STAFF: { label: 'Ward Staff', desc: 'Bed readiness & sanitation' },
  DOCTOR: { label: 'Doctor', desc: 'Orders, allergies & discharge' },
  NURSE: { label: 'Nurse', desc: 'Dual-lock meds & handoffs' },
  LAB_TECH: { label: 'Lab Tech', desc: 'OCR review & report release' },
  PATIENT: { label: 'Patient', desc: 'Records & caregiver grants' },
  CAREGIVER: { label: 'Caregiver', desc: 'Scoped shared records' },
  REFERRAL_DOCTOR: { label: 'Referral Doctor', desc: 'Expiring QR & scoped RAG' },
  RESEARCHER: { label: 'Researcher', desc: 'Model benchmarks & OOD' },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function WorkspaceShell({
  activeSection,
  onSelectSection,
  children,
}: {
  activeSection: WorkspaceSectionId;
  onSelectSection: (id: WorkspaceSectionId) => void;
  children: React.ReactNode;
}) {
  const { currentUser, hospitals, alerts, doses, applications, switchRole } = useWorkspace();
  const [collapsed, setCollapsed] = useState(false);
  const [showAllModules, setShowAllModules] = useState(true);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [theme, setTheme] = useWebTheme();

  const openAlertsCount = alerts.filter((a) => a.status === 'OPEN' || a.status === 'ESCALATED').length;
  const pendingDosesCount = doses.filter((d) => d.status === 'SCHEDULED' || d.status === 'RESERVED').length;
  const pendingAppsCount = applications.filter((a) => a.status === 'UNDER_REVIEW').length;

  const activeHospital = hospitals.find((h) => h.id === currentUser.hospitalId);
  const visibleItems = showAllModules
    ? WORKSPACE_NAV_ITEMS
    : WORKSPACE_NAV_ITEMS.filter((item) => item.roles.includes(currentUser.role));

  function getBadge(id: WorkspaceSectionId): string | undefined {
    if (id === 'monitoring' && openAlertsCount > 0) return String(openAlertsCount);
    if (id === 'nurse-meds' && pendingDosesCount > 0) return String(pendingDosesCount);
    if (id === 'super-admin' && pendingAppsCount > 0) return String(pendingAppsCount);
    return undefined;
  }

  const themeIcon = theme === 'dark' ? '🌙' : theme === 'light' ? '☀️' : '◐';

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f5] dark:bg-[#0b1110]">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#dce5df] bg-white px-4 py-2.5 shadow-sm dark:border-[#30443a] dark:bg-[#121c19]">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed((c) => !c)}
            className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[#dce5df] bg-[#f4f7f5] text-sm font-bold text-[#13231d] transition-colors hover:bg-[#e8eeea] dark:border-[#30443a] dark:bg-[#192622] dark:text-[#edf5f1] md:inline-flex">
            {collapsed ? '☰' : '⟨'}
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 text-base font-bold text-white dark:bg-emerald-400 dark:text-emerald-950">
              ✚
            </span>
            <span className="text-base font-bold tracking-tight text-[#13231d] dark:text-[#edf5f1]">
              MediShield AI
            </span>
          </Link>

          <StatusBadge label="DEMO · Synthetic data" tone="info" />

          {activeHospital && (
            <span className="hidden rounded-full border border-[#dce5df] bg-[#f4f7f5] px-3 py-1 text-xs font-medium text-[#42554c] dark:border-[#30443a] dark:bg-[#192622] dark:text-[#b9cbc2] sm:inline-flex">
              🏥 {activeHospital.name}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              const next: WebTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
              setTheme(next);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce5df] bg-[#f4f7f5] px-3 py-1.5 text-xs font-semibold text-[#42554c] transition-colors hover:bg-[#e8eeea] dark:border-[#30443a] dark:bg-[#192622] dark:text-[#b9cbc2]">
            <span>{themeIcon}</span>
            <span>{theme.charAt(0).toUpperCase() + theme.slice(1)}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowRoleMenu((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-700/35 bg-emerald-50 py-1 pl-1.5 pr-3 text-xs font-bold text-emerald-900 transition-colors hover:bg-emerald-100 dark:border-emerald-400/35 dark:bg-emerald-950/60 dark:text-emerald-200">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-[10px] font-bold text-white dark:bg-emerald-400 dark:text-emerald-950">
              {getInitials(currentUser.name)}
            </span>
            <span>
              {currentUser.name} · {ROLE_META[currentUser.role].label} ▾
            </span>
          </button>

          <Link
            to="/"
            className="px-2 py-1.5 text-xs font-semibold text-[#52655b] hover:text-emerald-700 hover:underline dark:text-[#9cb0a5]">
            Home ↗
          </Link>
        </div>
      </header>

      {/* Role Switcher Dropdown */}
      {showRoleMenu && (
        <div className="z-20 border-b border-[#dce5df] bg-white px-5 py-4 shadow-md dark:border-[#30443a] dark:bg-[#121c19]">
          <div className="mx-auto max-w-[1160px]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#52655b] dark:text-[#9cb0a5]">
                  Switch Active Role (RBAC & Tenant Scope)
                </div>
                <p className="text-xs text-[#42554c] dark:text-[#b9cbc2]">
                  Instantly preview permissions, workflows, and data boundaries for any of the 11 roles.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRoleMenu(false)}
                className="rounded-lg border border-[#dce5df] px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-[#30443a] dark:text-emerald-400">
                Done
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {(Object.keys(ROLE_META) as UserRole[]).map((role) => {
                const active = currentUser.role === role;
                const meta = ROLE_META[role];
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      switchRole(role);
                      setShowRoleMenu(false);
                      const firstAllowed = WORKSPACE_NAV_ITEMS.find((i) => i.id !== 'overview' && i.roles.includes(role));
                      if (firstAllowed) onSelectSection(firstAllowed.id);
                    }}
                    className={`rounded-xl border p-2.5 text-left transition-all ${
                      active
                        ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                        : 'border-[#dce5df] bg-[#f6f8f7] hover:border-emerald-600/50 dark:border-[#30443a] dark:bg-[#192622]'
                    }`}>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold ${
                          active ? 'text-emerald-900 dark:text-emerald-200' : 'text-[#13231d] dark:text-[#edf5f1]'
                        }`}>
                        {meta.label}
                      </span>
                      {active ? <span className="text-xs text-emerald-700 dark:text-emerald-300">✓</span> : null}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">{meta.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden shrink-0 flex-col border-r border-[#dce5df] bg-white py-3 transition-all duration-150 dark:border-[#30443a] dark:bg-[#121c19] md:flex ${
            collapsed ? 'w-[72px] px-2' : 'w-[252px] px-3'
          }`}>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setShowAllModules((v) => !v)}
              className="mb-3 flex items-center justify-between rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3 py-2 text-left transition-colors hover:border-emerald-600/40 dark:border-[#30443a] dark:bg-[#192622]">
              <span className="text-[11px] font-semibold text-[#52655b] dark:text-[#9cb0a5]">
                {showAllModules ? 'View: All Modules' : 'View: Role Scope'}
              </span>
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">Switch</span>
            </button>
          )}
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
            {visibleItems.map((item) => {
              const active = activeSection === item.id;
              const badge = getBadge(item.id);
              const permitted = item.roles.includes(currentUser.role);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  title={item.label}
                  className={`flex items-center overflow-hidden rounded-xl text-left transition-colors ${
                    active
                      ? 'bg-emerald-50 dark:bg-[#123b2c]'
                      : 'hover:bg-[#f0f4f2] dark:hover:bg-[#192622]'
                  }`}>
                  {active && <span className="h-9 w-1 shrink-0 bg-emerald-700 dark:bg-emerald-400" />}
                  <span
                    className={`flex flex-1 items-center justify-between py-2.5 ${
                      collapsed ? 'justify-center px-2' : active ? 'pl-2.5 pr-3' : 'px-3'
                    }`}>
                    <span className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : 'min-w-0 flex-1'}`}>
                      <span className={`text-base ${!permitted && !active ? 'opacity-50' : ''}`}>{item.icon}</span>
                      {!collapsed && (
                        <span
                          className={`truncate text-sm ${
                            active
                              ? 'font-bold text-emerald-900 dark:text-emerald-200'
                              : permitted
                                ? 'font-medium text-[#2c3f36] dark:text-[#cbe0d5]'
                                : 'font-normal text-[#6f8278] dark:text-[#7e9489]'
                          }`}>
                          {item.label}
                        </span>
                      )}
                    </span>
                    {!collapsed && badge && (
                      <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        {badge}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile Horizontal Nav */}
          <div className="flex gap-2 overflow-x-auto border-b border-[#dce5df] bg-white px-3 py-2 dark:border-[#30443a] dark:bg-[#121c19] md:hidden">
            {visibleItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    active
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-[#123b2c] dark:text-emerald-200'
                      : 'border-[#dce5df] bg-[#f6f8f7] text-[#42554c] dark:border-[#30443a] dark:bg-[#192622] dark:text-[#b9cbc2]'
                  }`}>
                  <span>{item.icon}</span>
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <main className="mx-auto w-full max-w-[1160px] flex-1 p-5 pb-14">
            <div className="flex flex-col gap-6">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
