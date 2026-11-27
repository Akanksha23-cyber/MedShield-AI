import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { useHomeTheme, type HomeTheme } from '@/features/home/theme';
import { useWorkspace } from '../store';
import type { UserRole, WorkspaceSectionId } from '../types';
import { StatusBadge } from './StatusBadge';

export interface NavItem {
  id: WorkspaceSectionId;
  label: string;
  shortLabel: string;
  icon: string;
  badge?: string;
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
  const [theme, setTheme] = useHomeTheme();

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

  const isDarkClass = theme === 'dark' ? 'dark' : '';
  const themeIcon = theme === 'dark' ? '🌙' : theme === 'light' ? '☀️' : '◐';

  return (
    <View className={`flex-1 bg-[#f4f7f5] dark:bg-[#0b1110] ${isDarkClass}`}>
      {/* Top Bar */}
      <View className="z-30 flex-row flex-wrap items-center justify-between gap-3 border-b border-[#dce5df] bg-white px-4 py-2.5 web:shadow-sm dark:border-[#30443a] dark:bg-[#121c19]">
        <View className="flex-row flex-wrap items-center gap-3">
          {Platform.OS === 'web' && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onPress={() => setCollapsed((c) => !c)}
              className="h-8 w-8 items-center justify-center rounded-lg border border-[#dce5df] bg-[#f4f7f5] web:transition-colors web:hover:bg-[#e8eeea] dark:border-[#30443a] dark:bg-[#192622]">
              <Text className="text-sm font-bold text-[#13231d] dark:text-[#edf5f1]">{collapsed ? '☰' : '⟨'}</Text>
            </Pressable>
          )}
          <Link href="/" asChild>
            <Pressable className="flex-row items-center gap-2.5">
              <View className="h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 dark:bg-emerald-400">
                <Text className="text-base font-bold text-white dark:text-emerald-950">✚</Text>
              </View>
              <Text className="text-base font-bold tracking-tight text-[#13231d] dark:text-[#edf5f1]">
                MediShield AI
              </Text>
            </Pressable>
          </Link>
          <StatusBadge label="DEMO · Synthetic data" tone="info" />
          {activeHospital && (
            <View className="hidden rounded-full border border-[#dce5df] bg-[#f4f7f5] px-3 py-1 dark:border-[#30443a] dark:bg-[#192622] sm:flex">
              <Text className="text-xs font-medium text-[#42554c] dark:text-[#b9cbc2]">
                🏥 {activeHospital.name}
              </Text>
            </View>
          )}
        </View>

        <View className="flex-row flex-wrap items-center gap-2.5">
          {/* Theme toggle */}
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              const next: HomeTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
              setTheme(next);
            }}
            className="flex-row items-center gap-1.5 rounded-lg border border-[#dce5df] bg-[#f4f7f5] px-3 py-1.5 web:transition-colors web:hover:bg-[#e8eeea] dark:border-[#30443a] dark:bg-[#192622]">
            <Text className="text-xs">{themeIcon}</Text>
            <Text className="text-xs font-semibold text-[#42554c] dark:text-[#b9cbc2]">
              {theme.charAt(0).toUpperCase() + theme.slice(1)}
            </Text>
          </Pressable>

          {/* Role Switcher */}
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowRoleMenu((v) => !v)}
            className="flex-row items-center gap-2 rounded-full border border-emerald-700/35 bg-emerald-50 py-1 pl-1.5 pr-3 web:transition-colors web:hover:bg-emerald-100 dark:border-emerald-400/35 dark:bg-emerald-950/60">
            <View className="h-6 w-6 items-center justify-center rounded-full bg-emerald-700 dark:bg-emerald-400">
              <Text className="text-[10px] font-bold text-white dark:text-emerald-950">
                {getInitials(currentUser.name)}
              </Text>
            </View>
            <Text className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
              {currentUser.name} · {ROLE_META[currentUser.role].label} ▾
            </Text>
          </Pressable>

          <Link href="/" asChild>
            <Pressable className="px-2 py-1.5">
              <Text className="text-xs font-semibold text-[#52655b] web:hover:text-emerald-700 web:hover:underline dark:text-[#9cb0a5]">
                Public Site ↗
              </Text>
            </Pressable>
          </Link>
        </View>
      </View>

      {/* Role Switcher Dropdown */}
      {showRoleMenu && (
        <View className="z-20 border-b border-[#dce5df] bg-white px-5 py-4 web:shadow-md dark:border-[#30443a] dark:bg-[#121c19]">
          <View className="mx-auto w-full max-w-[1160px]">
            <View className="mb-3 flex-row items-center justify-between">
              <View>
                <Text className="text-xs font-bold uppercase tracking-wider text-[#52655b] dark:text-[#9cb0a5]">
                  Switch Active Role (RBAC & Tenant Scope)
                </Text>
                <Text className="text-xs text-[#42554c] dark:text-[#b9cbc2]">
                  Instantly preview permissions, workflows, and data boundaries for any of the 11 roles.
                </Text>
              </View>
              <Pressable
                onPress={() => setShowRoleMenu(false)}
                className="rounded-lg border border-[#dce5df] px-3 py-1 dark:border-[#30443a]">
                <Text className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Done</Text>
              </Pressable>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {(Object.keys(ROLE_META) as UserRole[]).map((role) => {
                const active = currentUser.role === role;
                const meta = ROLE_META[role];
                return (
                  <Pressable
                    key={role}
                    onPress={() => {
                      switchRole(role);
                      setShowRoleMenu(false);
                      const firstAllowed = WORKSPACE_NAV_ITEMS.find((i) => i.id !== 'overview' && i.roles.includes(role));
                      if (firstAllowed) onSelectSection(firstAllowed.id);
                    }}
                    className={`min-w-[180px] flex-1 rounded-xl border p-2.5 web:transition-all web:duration-150 ${
                      active
                        ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                        : 'border-[#dce5df] bg-[#f6f8f7] web:hover:border-emerald-600/50 dark:border-[#30443a] dark:bg-[#192622]'
                    }`}>
                    <View className="flex-row items-center justify-between gap-2">
                      <Text
                        className={`text-xs font-bold ${
                          active ? 'text-emerald-900 dark:text-emerald-200' : 'text-[#13231d] dark:text-[#edf5f1]'
                        }`}>
                        {meta.label}
                      </Text>
                      {active ? <Text className="text-xs text-emerald-700 dark:text-emerald-300">✓</Text> : null}
                    </View>
                    <Text className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">{meta.desc}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      )}

      {/* Main Layout: Sidebar + Content */}
      <View className="flex-1 flex-row">
        {/* Desktop / Tablet Collapsible Sidebar */}
        <View
          className={`hidden border-r border-[#dce5df] bg-white py-3 web:transition-all web:duration-150 dark:border-[#30443a] dark:bg-[#121c19] md:flex ${
            collapsed ? 'w-[72px] px-2' : 'w-[252px] px-3'
          }`}>
          {!collapsed && (
            <Pressable
              onPress={() => setShowAllModules((v) => !v)}
              className="mb-3 flex-row items-center justify-between rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3 py-2 web:transition-colors web:hover:border-emerald-600/40 dark:border-[#30443a] dark:bg-[#192622]">
              <Text className="text-[11px] font-semibold text-[#52655b] dark:text-[#9cb0a5]">
                {showAllModules ? 'View: All Modules' : 'View: Role Scope'}
              </Text>
              <Text className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">Switch</Text>
            </Pressable>
          )}
          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="gap-1">
              {visibleItems.map((item) => {
                const active = activeSection === item.id;
                const badge = getBadge(item.id);
                const permitted = item.roles.includes(currentUser.role);
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => onSelectSection(item.id)}
                    className={`flex-row items-center overflow-hidden rounded-xl web:transition-colors web:duration-150 ${
                      active
                        ? 'bg-emerald-50 dark:bg-[#123b2c]'
                        : 'web:hover:bg-[#f0f4f2] dark:web:hover:bg-[#192622]'
                    }`}>
                    {active && <View className="h-full w-1 bg-emerald-700 dark:bg-emerald-400" />}
                    <View
                      className={`flex-1 flex-row items-center justify-between py-2.5 ${
                        collapsed ? 'justify-center px-2' : active ? 'pl-2.5 pr-3' : 'px-3'
                      }`}>
                      <View className={`flex-row items-center gap-2.5 ${collapsed ? 'justify-center' : 'flex-1'}`}>
                        <Text className={`text-base ${!permitted && !active ? 'opacity-50' : ''}`}>{item.icon}</Text>
                        {!collapsed && (
                          <Text
                            numberOfLines={1}
                            className={`text-sm ${
                              active
                                ? 'font-bold text-emerald-900 dark:text-emerald-200'
                                : permitted
                                  ? 'font-medium text-[#2c3f36] dark:text-[#cbe0d5]'
                                  : 'font-normal text-[#6f8278] dark:text-[#7e9489]'
                            }`}>
                            {item.label}
                          </Text>
                        )}
                      </View>
                      {!collapsed && badge && (
                        <View className="rounded-full bg-red-600 px-2 py-0.5">
                          <Text className="text-[10px] font-bold text-white">{badge}</Text>
                        </View>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>

        {/* Content Area */}
        <View className="flex-1">
          {/* Mobile Horizontal Nav Strip */}
          <View className="border-b border-[#dce5df] bg-white px-3 py-2 dark:border-[#30443a] dark:bg-[#121c19] md:hidden">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2">
                {visibleItems.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => onSelectSection(item.id)}
                      className={`flex-row items-center gap-1.5 rounded-full border px-3 py-1.5 ${
                        active
                          ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-400 dark:bg-[#123b2c]'
                          : 'border-[#dce5df] bg-[#f6f8f7] dark:border-[#30443a] dark:bg-[#192622]'
                      }`}>
                      <Text className="text-xs">{item.icon}</Text>
                      <Text
                        className={`text-xs font-semibold ${
                          active ? 'text-emerald-900 dark:text-emerald-200' : 'text-[#42554c] dark:text-[#b9cbc2]'
                        }`}>
                        {item.shortLabel}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </View>

          <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 56 }}>
            <View className="mx-auto w-full max-w-[1160px] gap-6">{children}</View>
          </ScrollView>
        </View>
      </View>
    </View>
  );
}
