import { useEffect, useState, type ComponentType, type SVGProps } from 'react';

import {
  BellIcon,
  BrandShieldIcon,
  DashboardIcon,
  DischargeIcon,
  EyeIcon,
  FlaskIcon,
  GridIcon,
  HeartIcon,
  HelpIcon,
  HospitalIcon,
  ListIcon,
  MoonIcon,
  PillIcon,
  RecordsIcon,
  SearchIcon,
  SettingsIcon,
  ShareIcon,
  ShieldCheckIcon,
  SidebarIcon,
  SparklesIcon,
  SunIcon,
  TimelineIcon,
  UploadIcon,
  UsersIcon,
  VitalsIcon,
} from './components/Icons';
import { QrCodeSvg } from './components/QrCodeSvg';
import {
  HOSPITALS,
  MEDICAL_DOCUMENTS,
  PATIENT_PROFILE,
  PRESCRIPTIONS,
  type MedicalDocument,
  type NavSectionId,
  type PrescriptionItem,
  type RecordCategory,
} from './data/portalData';

type NavItem = {
  id: NavSectionId;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  soon?: boolean;
};

type NavGroup = {
  heading: string;
  items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'OVERVIEW',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: DashboardIcon }],
  },
  {
    heading: 'MY HEALTH',
    items: [
      { id: 'medical-records', label: 'Medical Records', icon: RecordsIcon },
      { id: 'lab-reports', label: 'Lab Reports', icon: FlaskIcon, soon: true },
      { id: 'medications', label: 'Medications', icon: PillIcon },
      { id: 'health-vitals', label: 'Health Vitals', icon: VitalsIcon, soon: true },
      { id: 'hospital-visits', label: 'Hospital Visits', icon: HospitalIcon, soon: true },
      { id: 'discharge-summaries', label: 'Discharge Summaries', icon: DischargeIcon, soon: true },
    ],
  },
  {
    heading: 'CONNECTED CARE',
    items: [
      { id: 'referrals', label: 'Referrals', icon: HeartIcon, soon: true },
      { id: 'ai-assistant', label: 'AI Health Assistant', icon: SparklesIcon, soon: true },
      { id: 'family-caregivers', label: 'Family & Caregivers', icon: UsersIcon, soon: true },
    ],
  },
  {
    heading: 'ACCOUNT & PREFERENCES',
    items: [
      { id: 'privacy-consent', label: 'Privacy & Consent', icon: ShieldCheckIcon, soon: true },
      { id: 'settings', label: 'Settings', icon: SettingsIcon, soon: true },
      { id: 'help-support', label: 'Help & Support', icon: HelpIcon, soon: true },
    ],
  },
];

const SECTION_LABELS: Record<NavSectionId, string> = {
  dashboard: 'Dashboard',
  'medical-records': 'Medical Records',
  'lab-reports': 'Lab Reports',
  medications: 'Medications',
  'health-vitals': 'Health Vitals',
  'hospital-visits': 'Hospital Visits',
  'discharge-summaries': 'Discharge Summaries',
  referrals: 'Referrals',
  'ai-assistant': 'AI Health Assistant',
  'family-caregivers': 'Family & Caregivers',
  'privacy-consent': 'Privacy & Consent',
  settings: 'Settings',
  'help-support': 'Help & Support',
};

const CATEGORY_TABS: ('All Records' | RecordCategory)[] = [
  'All Records',
  'Medical History',
  'Lab Reports',
  'Prescriptions',
  'Imaging & Scans',
  'Discharge Summaries',
  'Vaccinations',
  'Other Documents',
];

type ThemeMode = 'system' | 'light' | 'dark';

export function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('medical-records');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [showPreviewForms, setShowPreviewForms] = useState(false);

  // Medical Records filters
  const [activeTab, setActiveTab] = useState<'All Records' | RecordCategory>('All Records');
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'timeline'>('list');
  const [recordQuery, setRecordQuery] = useState('');
  const [hospitalFilter, setHospitalFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [verificationFilter, setVerificationFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'name'>('newest');

  // Modals / Popovers
  const [selectedDoc, setSelectedDoc] = useState<MedicalDocument | null>(null);
  const [selectedRx, setSelectedRx] = useState<PrescriptionItem | null>(null);
  const [modalNotice, setModalNotice] = useState<'upload' | 'share' | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const isDark = themeMode === 'dark' || (themeMode === 'system' && prefersDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, [themeMode]);

  function cycleTheme() {
    setThemeMode((prev) => (prev === 'system' ? 'light' : prev === 'light' ? 'dark' : 'system'));
  }

  function clearFilters() {
    setActiveTab('All Records');
    setRecordQuery('');
    setHospitalFilter('all');
    setCategoryFilter('all');
    setVerificationFilter('all');
    setFromDate('');
    setToDate('');
    setSortOrder('newest');
  }

  const effectiveCategory = activeTab !== 'All Records' ? activeTab : categoryFilter !== 'all' ? categoryFilter : 'all';

  const matchingRecords = MEDICAL_DOCUMENTS.filter((doc) => {
    if (effectiveCategory !== 'all' && doc.category !== effectiveCategory) return false;
    if (hospitalFilter !== 'all' && doc.hospitalId !== hospitalFilter) return false;
    if (verificationFilter !== 'all' && doc.verificationStatus !== verificationFilter) return false;
    if (fromDate && doc.date < fromDate) return false;
    if (toDate && doc.date > toDate) return false;
    if (recordQuery.trim()) {
      const q = recordQuery.trim().toLowerCase();
      if (
        !doc.documentName.toLowerCase().includes(q) &&
        !doc.doctor.toLowerCase().includes(q) &&
        !doc.hospitalName.toLowerCase().includes(q) &&
        !doc.category.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  }).sort((a, b) => {
    if (sortOrder === 'oldest') return a.date.localeCompare(b.date);
    if (sortOrder === 'name') return a.documentName.localeCompare(b.documentName);
    return b.date.localeCompare(a.date);
  });

  function getCategoryCount(tab: 'All Records' | RecordCategory) {
    if (tab === 'All Records') return MEDICAL_DOCUMENTS.length;
    return MEDICAL_DOCUMENTS.filter((d) => d.category === tab).length;
  }

  const activeNavItem = NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeSection);
  const reportsCount = MEDICAL_DOCUMENTS.filter((d) => d.category === 'Lab Reports' || d.category === 'Imaging & Scans').length;

  function handleCopyDemoLink() {
    navigator.clipboard?.writeText(window.location.href).catch(() => undefined);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2500);
  }

  return (
    <div className="flex min-h-screen bg-[#f6f8f7] text-[#111827] dark:bg-[#0d1412] dark:text-[#edf5f1]">
      {/* Left Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-[#e5e9e7] bg-white transition-all duration-150 dark:border-[#24332d] dark:bg-[#111917] md:flex ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[236px]'
        }`}>
        <div className="flex h-14 items-center justify-between border-b border-[#eef1ef] px-4 dark:border-[#24332d]">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#059669] text-white">
              <BrandShieldIcon className="h-4 w-4" />
            </span>
            {!sidebarCollapsed && (
              <div className="min-w-0 leading-tight">
                <div className="truncate text-sm font-bold tracking-tight text-[#111827] dark:text-white">
                  MediShield AI
                </div>
                <div className="truncate text-[11px] text-[#6b7280] dark:text-[#9ca3af]">
                  Patient portal
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="rounded-md p-1.5 text-[#6b7280] transition-colors hover:bg-[#f3f5f4] hover:text-[#111827] dark:text-[#9ca3af] dark:hover:bg-[#1b2723]">
            <SidebarIcon className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="flex flex-col gap-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.heading} className="flex flex-col gap-1">
                {!sidebarCollapsed && (
                  <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#6b7280] dark:text-[#86968f]">
                    {group.heading}
                  </div>
                )}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.label}
                      onClick={() => setActiveSection(item.id)}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors ${
                        active
                          ? 'bg-[#eaf7f0] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                          : 'font-medium text-[#374151] hover:bg-[#f3f6f4] dark:text-[#cbd5d0] dark:hover:bg-[#192420]'
                      }`}>
                      <span className={`flex items-center gap-2.5 ${sidebarCollapsed ? 'mx-auto' : 'min-w-0'}`}>
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[#059669] dark:text-[#34d399]' : 'text-[#6b7280] dark:text-[#9ca3af]'
                          }`}
                        />
                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!sidebarCollapsed && item.soon && (
                        <span className="ml-2 text-[10px] font-medium text-[#9ca3af] dark:text-[#6b7280]">
                          Soon
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </nav>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-[#e5e9e7] bg-white px-6 dark:border-[#24332d] dark:bg-[#111917]">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#6b7280] dark:text-[#9ca3af]">Patient portal</span>
            <span className="text-[#9ca3af]">&gt;</span>
            <span className="font-semibold text-[#111827] dark:text-white">
              {SECTION_LABELS[activeSection]}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Focus search"
              onClick={() => {
                setActiveSection('medical-records');
                document.getElementById('records-search-input')?.focus();
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4b5563] transition-colors hover:bg-[#f3f5f4] dark:text-[#cbd5d0] dark:hover:bg-[#192420]">
              <SearchIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#374151] transition-colors hover:bg-[#f3f5f4] dark:text-[#cbd5d0] dark:hover:bg-[#192420]">
              {themeMode === 'dark' ? <MoonIcon className="h-4 w-4" /> : <SunIcon className="h-4 w-4" />}
              <span>{themeMode.charAt(0).toUpperCase() + themeMode.slice(1)} ⌄</span>
            </button>

            <button
              type="button"
              aria-label="Notifications"
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4b5563] transition-colors hover:bg-[#f3f5f4] dark:text-[#cbd5d0] dark:hover:bg-[#192420]">
              <BellIcon className="h-4 w-4" />
              <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#059669] text-[10px] font-bold text-white">
                2
              </span>
            </button>

            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#dff5ea] text-xs font-bold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
              {PATIENT_PROFILE.initials}
            </span>
          </div>
        </header>

        {/* Mobile Nav */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-[#e5e9e7] bg-white px-4 py-2 dark:border-[#24332d] dark:bg-[#111917] md:hidden">
          {NAV_GROUPS.flatMap((g) => g.items).map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  active
                    ? 'bg-[#eaf7f0] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                    : 'text-[#4b5563] dark:text-[#9ca3af]'
                }`}>
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-[1160px] flex-1 px-6 py-7 lg:px-8">
          <div className="mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf7f0] px-3 py-1 text-[11px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
              <ShieldCheckIcon className="h-3.5 w-3.5" />
              <span>Demo portal · Synthetic data</span>
            </span>
          </div>

          {/* MEDICAL RECORDS VIEW */}
          {activeSection === 'medical-records' && (
            <div className="flex flex-col gap-5">
              {/* Header & Action Buttons */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
                    My Medical Records
                  </h1>
                  <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                    Your released healthcare records, organized in one place.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowPreviewForms((v) => !v)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#6b7280] hover:text-[#111827] dark:text-[#9ca3af] dark:hover:text-white">
                    <span>{showPreviewForms ? '▾' : '▸'} Upload and sharing unavailable · Preview forms</span>
                  </button>
                  {showPreviewForms && (
                    <div className="mt-2 rounded-xl border border-[#e5e9e7] bg-white px-4 py-2.5 text-xs text-[#4b5563] dark:border-[#24332d] dark:bg-[#111917] dark:text-[#9ca3af]">
                      Document upload and external sharing are read-only in this synthetic preview. Use the buttons on the right to inspect the preview forms.
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModalNotice('upload')}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#d7deda] bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#f7f9f8] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-[#cbd5d0]">
                    <UploadIcon className="h-3.5 w-3.5" />
                    <span>Upload Document</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalNotice('share')}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#d7deda] bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#f7f9f8] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-[#cbd5d0]">
                    <ShareIcon className="h-3.5 w-3.5" />
                    <span>Share Records</span>
                  </button>
                </div>
              </div>

              {/* 4 KPI Stat Cards */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#e5e9e7] bg-white p-4 dark:border-[#24332d] dark:bg-[#111917]">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#eaf7f0] text-[#059669] dark:bg-[#12382a] dark:text-[#34d399]">
                    <RecordsIcon className="h-4 w-4" />
                  </span>
                  <div className="mt-3 text-2xl font-bold text-[#111827] dark:text-white">{MEDICAL_DOCUMENTS.length}</div>
                  <div className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">Total Records</div>
                </div>

                <div className="rounded-2xl border border-[#e5e9e7] bg-white p-4 dark:border-[#24332d] dark:bg-[#111917]">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#eaf7f0] text-[#059669] dark:bg-[#12382a] dark:text-[#34d399]">
                    <HospitalIcon className="h-4 w-4" />
                  </span>
                  <div className="mt-3 text-2xl font-bold text-[#111827] dark:text-white">{HOSPITALS.length}</div>
                  <div className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">Connected Hospitals</div>
                </div>

                <div className="rounded-2xl border border-[#e5e9e7] bg-white p-4 dark:border-[#24332d] dark:bg-[#111917]">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#eaf7f0] text-[#059669] dark:bg-[#12382a] dark:text-[#34d399]">
                    <FlaskIcon className="h-4 w-4" />
                  </span>
                  <div className="mt-3 text-2xl font-bold text-[#111827] dark:text-white">{reportsCount}</div>
                  <div className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">Medical Reports</div>
                </div>

                <div className="rounded-2xl border border-[#e5e9e7] bg-white p-4 dark:border-[#24332d] dark:bg-[#111917]">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#eaf7f0] text-[#059669] dark:bg-[#12382a] dark:text-[#34d399]">
                    <ShieldCheckIcon className="h-4 w-4" />
                  </span>
                  <div className="mt-3 text-2xl font-bold text-[#111827] dark:text-white">1</div>
                  <div className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">Recorded Allergies</div>
                </div>
              </div>

              {/* Patient Health Profile */}
              <section className="rounded-2xl border border-[#e5e9e7] bg-white p-5 dark:border-[#24332d] dark:bg-[#111917]">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                  <h2 className="text-sm font-bold text-[#111827] dark:text-white">Patient Health Profile</h2>
                  <span className="text-xs text-[#6b7280] dark:text-[#9ca3af]">{PATIENT_PROFILE.updatedAt}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  <div>
                    <div className="text-[11px] text-[#6b7280] dark:text-[#9ca3af]">Patient name</div>
                    <div className="mt-1 text-xs font-bold text-[#111827] dark:text-white">{PATIENT_PROFILE.name}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#6b7280] dark:text-[#9ca3af]">Patient ID</div>
                    <div className="mt-1 text-xs font-bold text-[#111827] dark:text-white">{PATIENT_PROFILE.patientId}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#6b7280] dark:text-[#9ca3af]">Age</div>
                    <div className="mt-1 text-xs font-bold text-[#111827] dark:text-white">{PATIENT_PROFILE.age}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#6b7280] dark:text-[#9ca3af]">Blood group</div>
                    <div className="mt-1 text-xs font-bold text-[#111827] dark:text-white">{PATIENT_PROFILE.bloodGroup}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#6b7280] dark:text-[#9ca3af]">Recorded allergies</div>
                    <div className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#111827] dark:text-white">
                      <ShieldCheckIcon className="h-3.5 w-3.5 text-[#059669]" />
                      <span>{PATIENT_PROFILE.recordedAllergies}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#6b7280] dark:text-[#9ca3af]">Known conditions</div>
                    <div className="mt-1 text-xs font-bold text-[#111827] dark:text-white">{PATIENT_PROFILE.knownConditions}</div>
                  </div>
                </div>
              </section>

              {/* Tabs, Search & Filters */}
              <section className="rounded-2xl border border-[#e5e9e7] bg-white p-5 dark:border-[#24332d] dark:bg-[#111917]">
                {/* Category Tabs */}
                <div className="flex gap-5 overflow-x-auto border-b border-[#eef1ef] pb-0 dark:border-[#24332d]">
                  {CATEGORY_TABS.map((tab) => {
                    const active = activeTab === tab;
                    const count = getCategoryCount(tab);
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveTab(tab)}
                        className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 pb-3 text-xs transition-colors ${
                          active
                            ? 'border-[#059669] font-semibold text-[#047857] dark:border-[#34d399] dark:text-[#34d399]'
                            : 'border-transparent font-medium text-[#6b7280] hover:text-[#111827] dark:text-[#9ca3af] dark:hover:text-white'
                        }`}>
                        <span>{tab}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                            active
                              ? 'bg-[#eaf7f0] text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                              : 'bg-[#f3f5f4] text-[#6b7280] dark:bg-[#192420] dark:text-[#9ca3af]'
                          }`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Search + View Mode Switch */}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <div className="relative min-w-[240px] flex-1">
                    <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
                    <input
                      id="records-search-input"
                      type="text"
                      value={recordQuery}
                      onChange={(e) => setRecordQuery(e.target.value)}
                      placeholder="Search your medical records..."
                      className="h-10 w-full rounded-xl border border-[#059669] bg-white pl-10 pr-4 text-xs text-[#111827] outline-none ring-1 ring-[#059669]/20 dark:bg-[#141e1b] dark:text-white"
                    />
                  </div>

                  <div className="inline-flex rounded-xl border border-[#e5e9e7] bg-[#f7f9f8] p-1 dark:border-[#24332d] dark:bg-[#16201d]">
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                        viewMode === 'list'
                          ? 'bg-[#eaf7f0] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                          : 'text-[#6b7280] dark:text-[#9ca3af]'
                      }`}>
                      <ListIcon className="h-3.5 w-3.5" />
                      <span>List</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                        viewMode === 'grid'
                          ? 'bg-[#eaf7f0] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                          : 'text-[#6b7280] dark:text-[#9ca3af]'
                      }`}>
                      <GridIcon className="h-3.5 w-3.5" />
                      <span>Grid</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('timeline')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                        viewMode === 'timeline'
                          ? 'bg-[#eaf7f0] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                          : 'text-[#6b7280] dark:text-[#9ca3af]'
                      }`}>
                      <TimelineIcon className="h-3.5 w-3.5" />
                      <span>Timeline</span>
                    </button>
                  </div>
                </div>

                {/* Dropdown & Date Filters */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-[#6b7280] dark:text-[#9ca3af]">Hospital</span>
                    <select
                      value={hospitalFilter}
                      onChange={(e) => setHospitalFilter(e.target.value)}
                      className="h-9 rounded-xl border border-[#e5e9e7] bg-white px-3 text-xs font-medium text-[#111827] outline-none focus:border-[#059669] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white">
                      <option value="all">All hospitals</option>
                      {HOSPITALS.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-[#6b7280] dark:text-[#9ca3af]">Category</span>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="h-9 rounded-xl border border-[#e5e9e7] bg-white px-3 text-xs font-medium text-[#111827] outline-none focus:border-[#059669] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white">
                      <option value="all">All categories</option>
                      {CATEGORY_TABS.filter((t) => t !== 'All Records').map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-[#6b7280] dark:text-[#9ca3af]">Verification</span>
                    <select
                      value={verificationFilter}
                      onChange={(e) => setVerificationFilter(e.target.value)}
                      className="h-9 rounded-xl border border-[#e5e9e7] bg-white px-3 text-xs font-medium text-[#111827] outline-none focus:border-[#059669] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white">
                      <option value="all">All statuses</option>
                      <option value="Verified">Verified</option>
                      <option value="Pending Review">Pending Review</option>
                    </select>
                  </label>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-[#6b7280] dark:text-[#9ca3af]">From date</span>
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="h-9 rounded-xl border border-[#e5e9e7] bg-white px-3 text-xs text-[#111827] outline-none focus:border-[#059669] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-[#6b7280] dark:text-[#9ca3af]">To date</span>
                    <input
                      type="date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      className="h-9 rounded-xl border border-[#e5e9e7] bg-white px-3 text-xs text-[#111827] outline-none focus:border-[#059669] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-[#6b7280] dark:text-[#9ca3af]">Sort</span>
                    <select
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest' | 'name')}
                      className="h-9 rounded-xl border border-[#e5e9e7] bg-white px-3 text-xs font-medium text-[#111827] outline-none focus:border-[#059669] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white">
                      <option value="newest">Newest first</option>
                      <option value="oldest">Oldest first</option>
                      <option value="name">Document Name A–Z</option>
                    </select>
                  </label>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#eef1ef] pt-3 text-xs dark:border-[#24332d]">
                  <span className="text-[#6b7280] dark:text-[#9ca3af]">
                    {matchingRecords.length} matching records
                  </span>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="font-semibold text-[#374151] hover:text-[#047857] dark:text-[#cbd5d0]">
                    Clear filters
                  </button>
                </div>

                {/* List View (Table) */}
                {viewMode === 'list' && (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-y border-[#eef1ef] bg-[#f9fbfa] text-[11px] font-semibold text-[#6b7280] dark:border-[#24332d] dark:bg-[#151f1c] dark:text-[#9ca3af]">
                          <th className="px-3 py-2.5">Document Name</th>
                          <th className="px-3 py-2.5">Category</th>
                          <th className="px-3 py-2.5">Hospital</th>
                          <th className="px-3 py-2.5">Doctor</th>
                          <th className="px-3 py-2.5">Date</th>
                          <th className="px-3 py-2.5">Source</th>
                          <th className="px-3 py-2.5">Verification Status</th>
                          <th className="px-3 py-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                        {matchingRecords.map((doc) => (
                          <tr key={doc.id} className="hover:bg-[#f9fbfa] dark:hover:bg-[#151f1c]">
                            <td className="px-3 py-3 font-semibold text-[#111827] dark:text-white">{doc.documentName}</td>
                            <td className="px-3 py-3 text-[#4b5563] dark:text-[#cbd5d0]">{doc.category}</td>
                            <td className="px-3 py-3 text-[#4b5563] dark:text-[#cbd5d0]">{doc.hospitalName}</td>
                            <td className="px-3 py-3 text-[#4b5563] dark:text-[#cbd5d0]">{doc.doctor}</td>
                            <td className="px-3 py-3 text-[#4b5563] dark:text-[#cbd5d0]">{doc.dateLabel}</td>
                            <td className="px-3 py-3 text-[#4b5563] dark:text-[#cbd5d0]">{doc.source}</td>
                            <td className="px-3 py-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  doc.verificationStatus === 'Verified'
                                    ? 'bg-[#eaf7f0] text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                                    : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                                }`}>
                                {doc.verificationStatus}
                              </span>
                            </td>
                            <td className="px-3 py-3 text-right">
                              <button
                                type="button"
                                aria-label={`Inspect ${doc.documentName}`}
                                onClick={() => setSelectedDoc(doc)}
                                className="rounded-lg p-1.5 text-[#6b7280] hover:bg-[#eef1ef] hover:text-[#111827] dark:text-[#9ca3af] dark:hover:bg-[#192420]">
                                <EyeIcon className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Grid View */}
                {viewMode === 'grid' && (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {matchingRecords.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-col justify-between rounded-xl border border-[#e5e9e7] bg-[#f9fbfa] p-4 dark:border-[#24332d] dark:bg-[#151f1c]">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-[#6b7280] dark:text-[#9ca3af]">{doc.category}</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                doc.verificationStatus === 'Verified'
                                  ? 'bg-[#eaf7f0] text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                                  : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                              }`}>
                              {doc.verificationStatus}
                            </span>
                          </div>
                          <div className="mt-1.5 text-sm font-bold text-[#111827] dark:text-white">{doc.documentName}</div>
                          <div className="mt-1 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                            {doc.doctor} · {doc.hospitalName}
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-[#eef1ef] pt-2.5 text-[11px] dark:border-[#24332d]">
                          <span className="text-[#6b7280] dark:text-[#9ca3af]">{doc.dateLabel}</span>
                          <button
                            type="button"
                            onClick={() => setSelectedDoc(doc)}
                            className="font-semibold text-[#047857] hover:underline dark:text-[#34d399]">
                            View
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Timeline View */}
                {viewMode === 'timeline' && (
                  <div className="mt-4 flex flex-col gap-3 border-l-2 border-[#d1e7db] pl-4 dark:border-[#24332d]">
                    {matchingRecords.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e5e9e7] bg-[#f9fbfa] p-3.5 dark:border-[#24332d] dark:bg-[#151f1c]">
                        <div>
                          <div className="text-[11px] font-semibold text-[#047857] dark:text-[#34d399]">
                            {doc.dateLabel} · {doc.category}
                          </div>
                          <div className="mt-0.5 text-sm font-bold text-[#111827] dark:text-white">{doc.documentName}</div>
                          <div className="text-xs text-[#6b7280] dark:text-[#9ca3af]">
                            {doc.doctor} · {doc.hospitalName} · {doc.source}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedDoc(doc)}
                          className="rounded-lg border border-[#d7deda] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] dark:border-[#2a3b34] dark:bg-[#111917] dark:text-white">
                          Open
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* MEDICATIONS VIEW (from first screenshot) */}
          {activeSection === 'medications' && (
            <div className="flex flex-col gap-6">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl dark:text-white">
                  Greenfield Medical Centre
                </h1>
                <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                  Review medications and their recorded status at this hospital.
                </p>
              </div>

              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                    <div className="mb-4">
                      <h2 className="text-base font-bold text-[#111827] dark:text-white">Hospital prescriptions</h2>
                      <p className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                        {PRESCRIPTIONS.length} total · {PRESCRIPTIONS.filter((r) => r.status === 'Active').length} active ·{' '}
                        {PRESCRIPTIONS.filter((r) => r.status === 'Completed').length} completed
                      </p>
                    </div>
                    <div className="divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                      {PRESCRIPTIONS.map((rx) => (
                        <div key={rx.id} className="flex items-center justify-between gap-4 py-4 first:pt-2 last:pb-1">
                          <div className="flex min-w-0 items-center gap-3.5">
                            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eaf7f0] text-[#059669] dark:bg-[#12382a] dark:text-[#34d399]">
                              <PillIcon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-sm font-semibold text-[#111827] dark:text-white">{rx.name}</div>
                              <div className="mt-0.5 truncate text-xs text-[#6b7280] dark:text-[#9ca3af]">
                                {rx.doctor} · {rx.dateRange}
                              </div>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                rx.status === 'Active'
                                  ? 'bg-[#eaf7f0] text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                                  : 'bg-[#f1f5f3] text-[#4b5563] dark:bg-[#1f2c27] dark:text-[#cbd5d0]'
                              }`}>
                              {rx.status}
                            </span>
                            <button
                              type="button"
                              aria-label={`View ${rx.name}`}
                              onClick={() => setSelectedRx(rx)}
                              className="rounded-lg p-1.5 text-[#6b7280] hover:bg-[#f3f5f4] dark:text-[#9ca3af] dark:hover:bg-[#192420]">
                              <EyeIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <aside className="lg:col-span-4">
                  <div className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                    <h2 className="text-sm font-bold text-[#111827] dark:text-white">View QR code</h2>
                    <div className="mt-4 flex justify-center rounded-xl border border-[#eef1ef] bg-white p-3 dark:border-[#24332d]">
                      <QrCodeSvg seed={17} />
                    </div>
                    <p className="mt-4 text-xs leading-5 text-[#6b7280] dark:text-[#9ca3af]">
                      Scan to open this demo view on another device. The link requires a demo session.
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyDemoLink}
                      className="mt-2 text-xs font-semibold text-[#047857] underline underline-offset-2 dark:text-[#34d399]">
                      {linkCopied ? 'Demo link copied' : 'Open demo link'}
                    </button>
                  </div>
                </aside>
              </div>
            </div>
          )}

          {/* DASHBOARD VIEW */}
          {activeSection === 'dashboard' && (
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[#111827] dark:text-white">Dashboard</h1>
                <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                  Welcome back, {PATIENT_PROFILE.name}.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setActiveSection('medical-records')}
                  className="rounded-2xl border border-[#e5e9e7] bg-white p-5 text-left transition-colors hover:border-[#059669] dark:border-[#24332d] dark:bg-[#111917]">
                  <div className="text-xs font-medium text-[#6b7280] dark:text-[#9ca3af]">My Medical Records</div>
                  <div className="mt-1 text-2xl font-bold text-[#111827] dark:text-white">{MEDICAL_DOCUMENTS.length} records</div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('medications')}
                  className="rounded-2xl border border-[#e5e9e7] bg-white p-5 text-left transition-colors hover:border-[#059669] dark:border-[#24332d] dark:bg-[#111917]">
                  <div className="text-xs font-medium text-[#6b7280] dark:text-[#9ca3af]">Medications</div>
                  <div className="mt-1 text-2xl font-bold text-[#111827] dark:text-white">{PRESCRIPTIONS.length} prescriptions</div>
                </button>
              </div>
            </div>
          )}

          {/* SOON PLACEHOLDERS */}
          {activeNavItem?.soon && (
            <section className="rounded-2xl border border-[#e5e9e7] bg-white p-8 text-center dark:border-[#24332d] dark:bg-[#111917]">
              <span className="inline-flex rounded-full bg-[#eaf7f0] px-3 py-1 text-xs font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                Coming Soon
              </span>
              <h2 className="mt-3 text-base font-bold text-[#111827] dark:text-white">{activeNavItem.label}</h2>
              <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[#6b7280] dark:text-[#9ca3af]">
                This section is not yet enabled in the demo preview.
              </p>
            </section>
          )}
        </main>
      </div>

      {/* Document Detail Modal */}
      {selectedDoc && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedDoc(null)}>
          <div
            className="w-full max-w-md rounded-2xl border border-[#e5e9e7] bg-white p-6 shadow-xl dark:border-[#24332d] dark:bg-[#111917]"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-full bg-[#eaf7f0] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                  {selectedDoc.verificationStatus}
                </span>
                <h3 className="mt-2 text-lg font-bold text-[#111827] dark:text-white">{selectedDoc.documentName}</h3>
                <p className="text-xs text-[#6b7280] dark:text-[#9ca3af]">
                  {selectedDoc.doctor} · {selectedDoc.hospitalName} · {selectedDoc.dateLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
                className="rounded-lg px-2 py-1 text-xs font-medium text-[#6b7280] hover:bg-[#f3f5f4]">
                Close
              </button>
            </div>
            <p className="mt-4 rounded-xl border border-[#eef1ef] bg-[#f7f9f8] p-4 text-xs leading-5 text-[#4b5563] dark:border-[#24332d] dark:bg-[#16201d] dark:text-[#cbd5d0]">
              {selectedDoc.summary}
            </p>
          </div>
        </div>
      )}

      {/* Prescription Detail Modal */}
      {selectedRx && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedRx(null)}>
          <div
            className="w-full max-w-md rounded-2xl border border-[#e5e9e7] bg-white p-6 shadow-xl dark:border-[#24332d] dark:bg-[#111917]"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-full bg-[#eaf7f0] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                  {selectedRx.status}
                </span>
                <h3 className="mt-2 text-lg font-bold text-[#111827] dark:text-white">{selectedRx.name}</h3>
                <p className="text-xs text-[#6b7280] dark:text-[#9ca3af]">
                  {selectedRx.doctor} · {selectedRx.hospitalName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRx(null)}
                className="rounded-lg px-2 py-1 text-xs font-medium text-[#6b7280] hover:bg-[#f3f5f4]">
                Close
              </button>
            </div>
            <div className="mt-4 flex flex-col gap-2 rounded-xl border border-[#eef1ef] bg-[#f7f9f8] p-4 text-xs dark:border-[#24332d] dark:bg-[#16201d]">
              <div><strong>Period:</strong> {selectedRx.dateRange}</div>
              <div><strong>Dosage:</strong> {selectedRx.dosage}</div>
              <div><strong>Instructions:</strong> {selectedRx.instructions}</div>
            </div>
          </div>
        </div>
      )}

      {/* Upload / Share Preview Modal */}
      {modalNotice && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setModalNotice(null)}>
          <div
            className="w-full max-w-md rounded-2xl border border-[#e5e9e7] bg-white p-6 shadow-xl dark:border-[#24332d] dark:bg-[#111917]"
            onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-bold text-[#111827] dark:text-white">
              {modalNotice === 'upload' ? 'Upload Document (Preview)' : 'Share Records (Preview)'}
            </h3>
            <p className="mt-2 text-xs leading-5 text-[#6b7280] dark:text-[#9ca3af]">
              {modalNotice === 'upload'
                ? 'Document uploads are disabled in this synthetic demo portal.'
                : 'External record sharing is disabled in this synthetic demo portal.'}
            </p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setModalNotice(null)}
                className="rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
