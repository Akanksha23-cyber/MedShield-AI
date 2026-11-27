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
  ENCOUNTER_SUMMARIES,
  HOSPITALS,
  INITIAL_CAREGIVER_GRANTS,
  INITIAL_CORRECTION_REQUESTS,
  INITIAL_SHARING_GRANTS,
  INITIAL_UPLOADED_DOCUMENTS,
  MEDICAL_DOCUMENTS,
  PATIENT_PROFILE,
  PORTAL_LINKS,
  PORTAL_NOTIFICATIONS,
  PRESCRIPTIONS,
  type CaregiverGrant,
  type CorrectionRequest,
  type MedicalDocument,
  type NavSectionId,
  type PatientUploadedDocument,
  type PrescriptionItem,
  type RecordCategory,
  type SharingGrant,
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
      { id: 'lab-reports', label: 'Lab Reports', icon: FlaskIcon },
      { id: 'medications', label: 'Medications', icon: PillIcon },
      { id: 'health-vitals', label: 'Health Vitals', icon: VitalsIcon },
      { id: 'hospital-visits', label: 'Hospital Visits', icon: HospitalIcon },
      { id: 'discharge-summaries', label: 'Discharge Summaries', icon: DischargeIcon },
    ],
  },
  {
    heading: 'CONNECTED CARE',
    items: [
      { id: 'referrals', label: 'Referrals', icon: HeartIcon },
      { id: 'ai-assistant', label: 'AI Health Assistant', icon: SparklesIcon, soon: true },
      { id: 'family-caregivers', label: 'Family & Caregivers', icon: UsersIcon },
    ],
  },
  {
    heading: 'ACCOUNT & PREFERENCES',
    items: [
      { id: 'privacy-consent', label: 'Privacy & Consent', icon: ShieldCheckIcon },
      { id: 'settings', label: 'Settings', icon: SettingsIcon },
      { id: 'help-support', label: 'Help & Support', icon: HelpIcon },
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
  const [showNotifications, setShowNotifications] = useState(false);
  const [downloadTicket, setDownloadTicket] = useState<{ releaseId: string; ticket: string; expiresIn: number } | null>(null);

  // M04A Patient Portal State (links, sharing, caregivers, corrections, uploads, notifications)
  const [notifications, setNotifications] = useState(PORTAL_NOTIFICATIONS);
  const [portalLinks, setPortalLinks] = useState(PORTAL_LINKS);
  const [sharingGrants, setSharingGrants] = useState<SharingGrant[]>(INITIAL_SHARING_GRANTS);
  const [shareRecipient, setShareRecipient] = useState('St. Jude Community Hospital');
  const [sharePurpose, setSharePurpose] = useState('CONTINUITY_OF_CARE');

  const [caregiverGrants, setCaregiverGrants] = useState<CaregiverGrant[]>(INITIAL_CAREGIVER_GRANTS);
  const [caregiverEmail, setCaregiverEmail] = useState('');
  const [caregiverRelationship, setCaregiverRelationship] = useState('Spouse');
  const [caregiverScope, setCaregiverScope] = useState('RELEASED_SUMMARIES');
  const [caregiverExpiry, setCaregiverExpiry] = useState('2026-12-31');

  const [uploadedDocs, setUploadedDocs] = useState<PatientUploadedDocument[]>(INITIAL_UPLOADED_DOCUMENTS);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState<RecordCategory>('Other Documents');
  const [uploadHospital, setUploadHospital] = useState('');

  const [correctionRequests, setCorrectionRequests] = useState<CorrectionRequest[]>(INITIAL_CORRECTION_REQUESTS);
  const [correctionModal, setCorrectionModal] = useState<{
    category: 'DEMOGRAPHICS' | 'CLINICAL_RECORD' | 'ALLERGY' | 'MEDICATION';
    targetId: string;
    targetLabel: string;
  } | null>(null);
  const [correctionDescription, setCorrectionDescription] = useState('');
  const [genericAlertsOnly, setGenericAlertsOnly] = useState(true);
  const [supportTickets, setSupportTickets] = useState<
    { id: string; subject: string; category: string; status: 'OPEN' | 'RESOLVED'; createdAt: string }[]
  >([
    {
      id: 'sup_01',
      subject: 'Linking St. Jude Community Hospital record',
      category: 'PORTAL_LINK',
      status: 'RESOLVED',
      createdAt: '05 Nov 2026',
    },
  ]);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('PORTAL_ACCESS');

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

            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setShowNotifications((v) => !v)}
                className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4b5563] transition-colors hover:bg-[#f3f5f4] dark:text-[#cbd5d0] dark:hover:bg-[#192420]">
                <BellIcon className="h-4 w-4" />
                {notifications.some((n) => !n.readAt) && (
                  <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#059669] text-[10px] font-bold text-white">
                    {notifications.filter((n) => !n.readAt).length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-10 z-30 w-80 rounded-2xl border border-[#e5e9e7] bg-white p-4 shadow-lg dark:border-[#24332d] dark:bg-[#111917]">
                  <div className="flex items-center justify-between border-b border-[#eef1ef] pb-2.5 dark:border-[#24332d]">
                    <span className="text-xs font-bold text-[#111827] dark:text-white">Portal Notifications</span>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="text-[11px] font-medium text-[#6b7280] hover:text-[#111827] dark:text-[#9ca3af]">
                      Close
                    </button>
                  </div>
                  <div className="mt-2 divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotifications((prev) =>
                            prev.map((item) =>
                              item.id === n.id ? { ...item, readAt: new Date().toISOString() } : item,
                            ),
                          );
                          setActiveSection(n.targetRoute);
                          setShowNotifications(false);
                        }}
                        className="w-full py-2.5 text-left transition-colors hover:bg-[#f7f9f8] dark:hover:bg-[#192420]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#111827] dark:text-white">{n.title}</span>
                          {!n.readAt && <span className="h-2 w-2 shrink-0 rounded-full bg-[#059669]" />}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#6b7280] dark:text-[#9ca3af]">{n.genericMessage}</div>
                        <div className="mt-0.5 text-[10px] text-[#9ca3af]">{n.timestamp}</div>
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 border-t border-[#eef1ef] pt-2 text-[10px] text-[#6b7280] dark:border-[#24332d] dark:text-[#9ca3af]">
                    Generic alerts only — sensitive clinical details are never shown on lock screens.
                  </p>
                </div>
              )}
            </div>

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
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-[#6b7280] dark:text-[#9ca3af]">{PATIENT_PROFILE.updatedAt}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCorrectionDescription('');
                        setCorrectionModal({
                          category: 'DEMOGRAPHICS',
                          targetId: PATIENT_PROFILE.patientId,
                          targetLabel: 'Patient Health Profile',
                        });
                      }}
                      className="text-xs font-semibold text-[#047857] hover:underline dark:text-[#34d399]">
                      Request correction
                    </button>
                  </div>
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
                  Welcome back, {PATIENT_PROFILE.name}. Showing verified released records only.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#e5e9e7] bg-white p-4 dark:border-[#24332d] dark:bg-[#111917]">
                  <div className="text-xs text-[#6b7280] dark:text-[#9ca3af]">Released Reports</div>
                  <div className="mt-1 text-2xl font-bold text-[#111827] dark:text-white">{reportsCount}</div>
                </div>
                <div className="rounded-2xl border border-[#e5e9e7] bg-white p-4 dark:border-[#24332d] dark:bg-[#111917]">
                  <div className="text-xs text-[#6b7280] dark:text-[#9ca3af]">Released Summaries</div>
                  <div className="mt-1 text-2xl font-bold text-[#111827] dark:text-white">
                    {ENCOUNTER_SUMMARIES.length}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#e5e9e7] bg-white p-4 dark:border-[#24332d] dark:bg-[#111917]">
                  <div className="text-xs text-[#6b7280] dark:text-[#9ca3af]">Open Correction Requests</div>
                  <div className="mt-1 text-2xl font-bold text-[#111827] dark:text-white">
                    {correctionRequests.filter((c) => c.status === 'OPEN').length}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#e5e9e7] bg-white p-4 dark:border-[#24332d] dark:bg-[#111917]">
                  <div className="text-xs text-[#6b7280] dark:text-[#9ca3af]">Verified Portal Links</div>
                  <div className="mt-1 text-2xl font-bold text-[#111827] dark:text-white">
                    {portalLinks.filter((l) => l.status === 'ACTIVE').length}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setActiveSection('medical-records')}
                  className="rounded-2xl border border-[#e5e9e7] bg-white p-5 text-left transition-colors hover:border-[#059669] dark:border-[#24332d] dark:bg-[#111917]">
                  <div className="text-xs font-medium text-[#6b7280] dark:text-[#9ca3af]">My Medical Records</div>
                  <div className="mt-1 text-2xl font-bold text-[#111827] dark:text-white">
                    {MEDICAL_DOCUMENTS.length} records
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('medications')}
                  className="rounded-2xl border border-[#e5e9e7] bg-white p-5 text-left transition-colors hover:border-[#059669] dark:border-[#24332d] dark:bg-[#111917]">
                  <div className="text-xs font-medium text-[#6b7280] dark:text-[#9ca3af]">Medications</div>
                  <div className="mt-1 text-2xl font-bold text-[#111827] dark:text-white">
                    {PRESCRIPTIONS.length} prescriptions
                  </div>
                </button>
              </div>

              <section className="rounded-2xl border border-[#e5e9e7] bg-white p-5 dark:border-[#24332d] dark:bg-[#111917]">
                <h2 className="text-sm font-bold text-[#111827] dark:text-white">Released Encounter Summaries</h2>
                <p className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                  Signed encounter summaries released to your portal link (raw internal notes are never exposed).
                </p>
                <div className="mt-3 divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                  {ENCOUNTER_SUMMARIES.map((enc) => (
                    <div key={enc.id} className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-1 last:pb-0">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#111827] dark:text-white">{enc.hospitalName}</span>
                          <span className="rounded-full bg-[#eaf7f0] px-2 py-0.5 text-[10px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                            {enc.status}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#6b7280] dark:text-[#9ca3af]">
                          {enc.clinician} · {enc.admittedAt} · {enc.id}
                        </div>
                        <p className="mt-1 text-xs text-[#4b5563] dark:text-[#cbd5d0]">{enc.summary}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* FAMILY & CAREGIVERS VIEW */}
          {activeSection === 'family-caregivers' && (
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
                  Family &amp; Caregivers
                </h1>
                <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                  Manage scoped caregiver access grants. Separate grants are issued per caregiver — never share your password.
                </p>
              </div>

              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 lg:col-span-7 dark:border-[#24332d] dark:bg-[#111917]">
                  <h2 className="text-base font-bold text-[#111827] dark:text-white">Caregiver Access Grants</h2>
                  <p className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                    {caregiverGrants.filter((g) => g.status !== 'REVOKED').length} active or pending ·{' '}
                    {caregiverGrants.filter((g) => g.status === 'REVOKED').length} revoked
                  </p>
                  <div className="mt-4 divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                    {caregiverGrants.map((grant) => (
                      <div key={grant.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-0">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[#111827] dark:text-white">
                              {grant.recipientEmail}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                grant.status === 'REVOKED'
                                  ? 'bg-[#f1f5f3] text-[#4b5563] dark:bg-[#1f2c27] dark:text-[#cbd5d0]'
                                  : 'bg-[#eaf7f0] text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                              }`}>
                              {grant.status}
                            </span>
                          </div>
                          <div className="mt-1 text-[11px] text-[#6b7280] dark:text-[#9ca3af]">
                            {grant.relationship} ({grant.authorityBasis}) · Scope: {grant.scope.join(', ')} · Expires: {grant.expiresAt} · v{grant.version}
                          </div>
                        </div>
                        {grant.status !== 'REVOKED' && (
                          <button
                            type="button"
                            onClick={() =>
                              setCaregiverGrants((prev) =>
                                prev.map((g) => (g.id === grant.id ? { ...g, status: 'REVOKED', version: g.version + 1 } : g)),
                              )
                            }
                            className="rounded-lg border border-[#d7deda] px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-[#f3f5f4] dark:border-[#2a3b34] dark:text-[#cbd5d0]">
                            Revoke
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 lg:col-span-5 dark:border-[#24332d] dark:bg-[#111917]">
                  <h2 className="text-sm font-bold text-[#111827] dark:text-white">Grant Caregiver Access</h2>
                  <p className="mt-1 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                    Minors or patients without capacity require institutional proxy review.
                  </p>
                  <form
                    className="mt-4 flex flex-col gap-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!caregiverEmail.trim()) return;
                      setCaregiverGrants((prev) => [
                        {
                          id: `cg_0${prev.length + 1}`,
                          recipientEmail: caregiverEmail.trim(),
                          relationship: caregiverRelationship,
                          authorityBasis: 'PATIENT_CONSENT',
                          scope: [caregiverScope],
                          status: 'PENDING',
                          expiresAt: caregiverExpiry,
                          reason: 'Patient requested support',
                          version: 1,
                        },
                        ...prev,
                      ]);
                      setCaregiverEmail('');
                    }}>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#6b7280]">Caregiver email</label>
                      <input
                        type="email"
                        required
                        value={caregiverEmail}
                        onChange={(e) => setCaregiverEmail(e.target.value)}
                        placeholder="caregiver@example.test"
                        className="h-9 w-full rounded-xl border border-[#d7deda] bg-white px-3 text-xs text-[#111827] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#6b7280]">Relationship</label>
                      <select
                        value={caregiverRelationship}
                        onChange={(e) => setCaregiverRelationship(e.target.value)}
                        className="h-9 w-full rounded-xl border border-[#d7deda] bg-white px-3 text-xs text-[#111827] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white">
                        <option value="Spouse">Spouse</option>
                        <option value="Parent">Parent</option>
                        <option value="Adult Child">Adult Child</option>
                        <option value="Legal Guardian">Legal Guardian</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#6b7280]">Access scope</label>
                      <select
                        value={caregiverScope}
                        onChange={(e) => setCaregiverScope(e.target.value)}
                        className="h-9 w-full rounded-xl border border-[#d7deda] bg-white px-3 text-xs text-[#111827] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white">
                        <option value="RELEASED_SUMMARIES">Released Summaries Only</option>
                        <option value="RELEASED_RECORDS">All Released Records</option>
                        <option value="MEDICATIONS">Medications View</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#6b7280]">Expiry date</label>
                      <input
                        type="date"
                        value={caregiverExpiry}
                        onChange={(e) => setCaregiverExpiry(e.target.value)}
                        className="h-9 w-full rounded-xl border border-[#d7deda] bg-white px-3 text-xs text-[#111827] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="mt-1 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857]">
                      Send Caregiver Invitation
                    </button>
                  </form>
                </section>
              </div>
            </div>
          )}

          {/* PRIVACY & CONSENT VIEW */}
          {activeSection === 'privacy-consent' && (
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
                  Privacy &amp; Consent
                </h1>
                <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                  Verified hospital links, external sharing grants, and versioned record correction requests.
                </p>
              </div>

              <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                <h2 className="text-sm font-bold text-[#111827] dark:text-white">Verified Hospital Portal Links</h2>
                <p className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                  Each hospital link requires independent intake identity verification. Wristband QR or national ID numbers are never used as login credentials.
                </p>
                <div className="mt-4 divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                  {portalLinks.map((link) => (
                    <div key={link.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-0">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#111827] dark:text-white">{link.hospitalName}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              link.status === 'ACTIVE'
                                ? 'bg-[#eaf7f0] text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                                : 'bg-[#f1f5f3] text-[#4b5563] dark:bg-[#1f2c27] dark:text-[#cbd5d0]'
                            }`}>
                            {link.status}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#6b7280] dark:text-[#9ca3af]">
                          Link ID: {link.id} · Local MRN: {link.mrn} · Verified {link.verifiedAt}
                        </div>
                      </div>
                      {link.status === 'ACTIVE' && (
                        <button
                          type="button"
                          onClick={() =>
                            setPortalLinks((prev) =>
                              prev.map((l) => (l.id === link.id ? { ...l, status: 'REVOKED' } : l)),
                            )
                          }
                          className="rounded-lg border border-[#d7deda] px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-[#f3f5f4] dark:border-[#2a3b34] dark:text-[#cbd5d0]">
                          Revoke Link
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-[#111827] dark:text-white">Correction &amp; Amendment Requests</h2>
                    <p className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                      Requests are reviewed via versioned amendment; signed clinical records are never destructively overwritten.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCorrectionDescription('');
                      setCorrectionModal({
                        category: 'DEMOGRAPHICS',
                        targetId: PATIENT_PROFILE.patientId,
                        targetLabel: 'Patient Health Profile',
                      });
                    }}
                    className="rounded-xl border border-[#d7deda] bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] hover:bg-[#f7f9f8] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-[#cbd5d0]">
                    New Request
                  </button>
                </div>
                <div className="mt-4 divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                  {correctionRequests.map((req) => (
                    <div key={req.id} className="py-3 first:pt-1 last:pb-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#111827] dark:text-white">{req.targetLabel}</span>
                        <span className="rounded-full bg-[#eaf7f0] px-2 py-0.5 text-[10px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                          {req.status}
                        </span>
                        <span className="text-[11px] text-[#6b7280]">
                          {req.category} · v{req.version}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#4b5563] dark:text-[#cbd5d0]">{req.description}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* LAB REPORTS VIEW */}
          {activeSection === 'lab-reports' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-[#111827] dark:text-white">Lab Reports</h1>
                  <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                    Verified laboratory panels and diagnostic imaging released to your portal.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUploadCategory('Lab Reports');
                    setModalNotice('upload');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#d7deda] bg-white px-3.5 py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#f7f9f8] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-[#cbd5d0]">
                  <UploadIcon className="h-3.5 w-3.5" />
                  <span>Upload Document</span>
                </button>
              </div>
              <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#111827] dark:text-white">Released Lab &amp; Imaging Reports</h2>
                    <p className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                      {reportsCount} verified reports · Signed revisions only
                    </p>
                  </div>
                </div>
                <div className="divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                  {uploadedDocs
                    .filter((d) => d.category === 'Lab Reports' || d.category === 'Imaging & Scans')
                    .map((doc) => (
                      <div key={doc.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-1">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#111827] dark:text-white">{doc.title}</span>
                            <span className="rounded-full bg-[#f1f5f3] px-2 py-0.5 text-[10px] font-semibold text-[#4b5563] dark:bg-[#1f2c27] dark:text-[#cbd5d0]">
                              {doc.status}
                            </span>
                          </div>
                          <div className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                            Patient Upload · {doc.reportedHospitalName || 'External'} · {doc.documentDate}
                          </div>
                          <p className="mt-1 text-xs text-[#4b5563] dark:text-[#cbd5d0]">{doc.description}</p>
                        </div>
                      </div>
                    ))}
                  {MEDICAL_DOCUMENTS.filter(
                    (d) => d.category === 'Lab Reports' || d.category === 'Imaging & Scans',
                  ).map((doc) => (
                    <div key={doc.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-0">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#111827] dark:text-white">{doc.documentName}</span>
                          <span className="rounded-full bg-[#eaf7f0] px-2 py-0.5 text-[10px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                            {doc.verificationStatus}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                          {doc.doctor} · {doc.hospitalName} · {doc.dateLabel} · {doc.source}
                        </div>
                        <p className="mt-1 text-xs text-[#4b5563] dark:text-[#cbd5d0]">{doc.summary}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedDoc(doc)}
                        className="rounded-lg border border-[#d7deda] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#f7f9f8] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white">
                        View &amp; Download
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* HEALTH VITALS VIEW */}
          {activeSection === 'health-vitals' && (
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[#111827] dark:text-white">Health Vitals</h1>
                <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                  Clinician-verified vital sign observations released from your latest visit (raw live device telemetry is not exposed).
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { label: 'Blood Pressure', value: '118 / 76 mmHg', note: 'Normal · Sitting' },
                  { label: 'Heart Rate', value: '72 bpm', note: 'Regular sinus rhythm' },
                  { label: 'Oxygen Saturation (SpO₂)', value: '98%', note: 'Room air' },
                  { label: 'Temperature', value: '36.7 °C', note: 'Oral · Afebrile' },
                ].map((v) => (
                  <div key={v.label} className="rounded-2xl border border-[#e5e9e7] bg-white p-4 dark:border-[#24332d] dark:bg-[#111917]">
                    <div className="text-xs text-[#6b7280] dark:text-[#9ca3af]">{v.label}</div>
                    <div className="mt-2 text-2xl font-bold text-[#111827] dark:text-white">{v.value}</div>
                    <div className="mt-1 text-[11px] font-medium text-[#047857] dark:text-[#34d399]">{v.note}</div>
                  </div>
                ))}
              </div>
              <section className="rounded-2xl border border-[#e5e9e7] bg-white p-5 dark:border-[#24332d] dark:bg-[#111917]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-[#111827] dark:text-white">Observation Provenance</h2>
                    <p className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                      Observed 20 Nov 2026 · 09:05 · Verified by Dr. Neha Rao at Greenfield Medical Centre · NEWS2: 0 (Low Risk)
                    </p>
                  </div>
                  <span className="rounded-full bg-[#eaf7f0] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                    Verified Observation
                  </span>
                </div>
              </section>
            </div>
          )}

          {/* HOSPITAL VISITS VIEW */}
          {activeSection === 'hospital-visits' && (
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[#111827] dark:text-white">Hospital Visits</h1>
                <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                  Released encounter summaries across your verified hospital links.
                </p>
              </div>
              <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                <div className="divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                  {ENCOUNTER_SUMMARIES.map((enc) => (
                    <div key={enc.id} className="py-4 first:pt-1 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#111827] dark:text-white">{enc.hospitalName}</span>
                          <span className="rounded-full bg-[#eaf7f0] px-2.5 py-0.5 text-[10px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                            {enc.status}
                          </span>
                        </div>
                        <span className="text-xs text-[#6b7280] dark:text-[#9ca3af]">{enc.admittedAt}</span>
                      </div>
                      <div className="mt-1 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                        Attending Clinician: {enc.clinician} · Encounter ID: {enc.id}
                      </div>
                      <p className="mt-2 rounded-xl border border-[#eef1ef] bg-[#f7f9f8] p-3 text-xs text-[#4b5563] dark:border-[#24332d] dark:bg-[#16201d] dark:text-[#cbd5d0]">
                        {enc.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* DISCHARGE SUMMARIES VIEW */}
          {activeSection === 'discharge-summaries' && (
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[#111827] dark:text-white">Discharge Summaries</h1>
                <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                  Signed hospital discharge documents and follow-up care instructions.
                </p>
              </div>
              <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                <div className="divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                  {MEDICAL_DOCUMENTS.filter((d) => d.category === 'Discharge Summaries').map((doc) => (
                    <div key={doc.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-0">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#111827] dark:text-white">{doc.documentName}</span>
                          <span className="rounded-full bg-[#eaf7f0] px-2 py-0.5 text-[10px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                            {doc.verificationStatus}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                          {doc.doctor} · {doc.hospitalName} · {doc.dateLabel}
                        </div>
                        <p className="mt-1 text-xs text-[#4b5563] dark:text-[#cbd5d0]">{doc.summary}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedDoc(doc)}
                        className="rounded-lg bg-[#059669] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#047857]">
                        Open Summary
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* REFERRALS VIEW */}
          {activeSection === 'referrals' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-[#111827] dark:text-white">Referrals</h1>
                  <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                    Inter-hospital referral grants and continuity-of-care sharing permissions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalNotice('share')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857]">
                  <ShareIcon className="h-3.5 w-3.5" />
                  <span>Request Referral Share</span>
                </button>
              </div>
              <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                <h2 className="text-sm font-bold text-[#111827] dark:text-white">Active &amp; Past Referral Grants</h2>
                <div className="mt-3 divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                  {sharingGrants.map((grant) => (
                    <div key={grant.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-0">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#111827] dark:text-white">{grant.recipient}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              grant.status === 'REVOKED'
                                ? 'bg-[#f1f5f3] text-[#4b5563] dark:bg-[#1f2c27] dark:text-[#cbd5d0]'
                                : 'bg-[#eaf7f0] text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                            }`}>
                            {grant.status}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#6b7280] dark:text-[#9ca3af]">
                          Purpose: {grant.purpose} · Scope: {grant.scope.join(', ')} · Expires {grant.expiresAt}
                        </div>
                      </div>
                      {grant.status !== 'REVOKED' && (
                        <button
                          type="button"
                          onClick={() =>
                            setSharingGrants((prev) =>
                              prev.map((g) => (g.id === grant.id ? { ...g, status: 'REVOKED' } : g)),
                            )
                          }
                          className="rounded-lg border border-[#d7deda] px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-[#f3f5f4] dark:border-[#2a3b34] dark:text-[#cbd5d0]">
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* SETTINGS VIEW */}
          {activeSection === 'settings' && (
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[#111827] dark:text-white">Settings</h1>
                <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                  Manage display preferences, notification privacy, and portal account details.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                  <h2 className="text-sm font-bold text-[#111827] dark:text-white">Appearance</h2>
                  <p className="mt-1 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                    Choose your preferred color theme for the patient portal.
                  </p>
                  <div className="mt-4 flex gap-2">
                    {(['system', 'light', 'dark'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setThemeMode(mode)}
                        className={`rounded-xl border px-4 py-2 text-xs font-semibold capitalize transition-colors ${
                          themeMode === mode
                            ? 'border-[#059669] bg-[#eaf7f0] text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                            : 'border-[#d7deda] text-[#374151] dark:border-[#2a3b34] dark:text-[#cbd5d0]'
                        }`}>
                        {mode}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                  <h2 className="text-sm font-bold text-[#111827] dark:text-white">Notification Privacy</h2>
                  <p className="mt-1 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                    Keep lock-screen and email alerts generic so clinical details are never exposed.
                  </p>
                  <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl border border-[#eef1ef] p-3 dark:border-[#24332d]">
                    <span className="text-xs font-medium text-[#111827] dark:text-white">
                      Generic notifications only (recommended)
                    </span>
                    <input
                      type="checkbox"
                      checked={genericAlertsOnly}
                      onChange={(e) => setGenericAlertsOnly(e.target.checked)}
                      className="h-4 w-4 accent-[#059669]"
                    />
                  </label>
                </section>
              </div>
            </div>
          )}

          {/* HELP & SUPPORT VIEW */}
          {activeSection === 'help-support' && (
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[#111827] dark:text-white">Help &amp; Support</h1>
                <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                  Portal guidance and support ticket requests for linking, corrections, or account recovery.
                </p>
              </div>
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 lg:col-span-7 dark:border-[#24332d] dark:bg-[#111917]">
                  <h2 className="text-sm font-bold text-[#111827] dark:text-white">Your Support Tickets</h2>
                  <div className="mt-3 divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                    {supportTickets.map((t) => (
                      <div key={t.id} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0">
                        <div>
                          <div className="text-xs font-semibold text-[#111827] dark:text-white">{t.subject}</div>
                          <div className="mt-0.5 text-[11px] text-[#6b7280] dark:text-[#9ca3af]">
                            {t.id} · {t.category} · {t.createdAt}
                          </div>
                        </div>
                        <span className="rounded-full bg-[#eaf7f0] px-2.5 py-0.5 text-[10px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                          {t.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 lg:col-span-5 dark:border-[#24332d] dark:bg-[#111917]">
                  <h2 className="text-sm font-bold text-[#111827] dark:text-white">Open a Support Ticket</h2>
                  <form
                    className="mt-3 flex flex-col gap-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!ticketSubject.trim()) return;
                      setSupportTickets((prev) => [
                        {
                          id: `sup_0${prev.length + 1}`,
                          subject: ticketSubject.trim(),
                          category: ticketCategory,
                          status: 'OPEN',
                          createdAt: '20 Nov 2026',
                        },
                        ...prev,
                      ]);
                      setTicketSubject('');
                    }}>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#6b7280]">Category</label>
                      <select
                        value={ticketCategory}
                        onChange={(e) => setTicketCategory(e.target.value)}
                        className="h-9 w-full rounded-xl border border-[#d7deda] bg-white px-3 text-xs text-[#111827] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white">
                        <option value="PORTAL_ACCESS">Portal Access &amp; Recovery</option>
                        <option value="PORTAL_LINK">Hospital Record Linking</option>
                        <option value="CORRECTION_HELP">Record Correction Help</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#6b7280]">Subject</label>
                      <input
                        type="text"
                        required
                        value={ticketSubject}
                        onChange={(e) => setTicketSubject(e.target.value)}
                        placeholder="Briefly describe your question..."
                        className="h-9 w-full rounded-xl border border-[#d7deda] bg-white px-3 text-xs text-[#111827] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857]">
                      Submit Ticket
                    </button>
                  </form>
                </section>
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

          <footer className="mt-8 border-t border-[#e5e9e7] pt-4 text-xs text-[#6b7280] dark:border-[#24332d] dark:text-[#9ca3af]">
            MediShield AI patient portal preview. Emergency care never depends on portal login. For urgent medical concerns, contact your local emergency service.
          </footer>
        </main>
      </div>

      {/* Document Detail Modal */}
      {selectedDoc && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
          onClick={() => {
            setSelectedDoc(null);
            setDownloadTicket(null);
          }}>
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
                onClick={() => {
                  setSelectedDoc(null);
                  setDownloadTicket(null);
                }}
                className="rounded-lg px-2 py-1 text-xs font-medium text-[#6b7280] hover:bg-[#f3f5f4]">
                Close
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[#6b7280] dark:text-[#9ca3af]">
              <span>Release: {selectedDoc.releaseId ?? `rel_${selectedDoc.id.replace('doc-', '')}`}</span>
              <span>·</span>
              <span>Version: v{selectedDoc.sourceVersion ?? 1} (Signed Revision)</span>
              <span>·</span>
              <span>Source: {selectedDoc.source}</span>
            </div>

            <p className="mt-3 rounded-xl border border-[#eef1ef] bg-[#f7f9f8] p-4 text-xs leading-5 text-[#4b5563] dark:border-[#24332d] dark:bg-[#16201d] dark:text-[#cbd5d0]">
              {selectedDoc.summary}
            </p>

            {downloadTicket?.releaseId === selectedDoc.id && (
              <div className="mt-3 rounded-xl border border-[#cce9da] bg-[#eaf7f0] p-3 text-[11px] text-[#047857] dark:border-[#1c4b39] dark:bg-[#12382a] dark:text-[#34d399]">
                <div className="font-semibold">Short-lived download ticket issued (expires in {downloadTicket.expiresIn}s)</div>
                <div className="mt-0.5 font-mono text-[10px]">
                  Ticket: {downloadTicket.ticket} · Gateway rechecks grant on fetch.
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const targetDoc = selectedDoc;
                  setSelectedDoc(null);
                  setDownloadTicket(null);
                  setCorrectionDescription('');
                  setCorrectionModal({
                    category: 'CLINICAL_RECORD',
                    targetId: targetDoc.id,
                    targetLabel: targetDoc.documentName,
                  });
                }}
                className="rounded-lg border border-[#d7deda] px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-[#f3f5f4] dark:border-[#2a3b34] dark:text-[#cbd5d0]">
                Request Correction
              </button>
              <button
                type="button"
                onClick={() =>
                  setDownloadTicket({
                    releaseId: selectedDoc.id,
                    ticket: `tk_${selectedDoc.id}_60s`,
                    expiresIn: 60,
                  })
                }
                className="rounded-lg bg-[#059669] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#047857]">
                Download (60s Ticket)
              </button>
            </div>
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

      {/* Upload / Share Modal */}
      {modalNotice && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setModalNotice(null)}>
          <div
            className="w-full max-w-lg rounded-2xl border border-[#e5e9e7] bg-white p-6 shadow-xl dark:border-[#24332d] dark:bg-[#111917]"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#111827] dark:text-white">
                {modalNotice === 'upload' ? 'Upload Document (Preview)' : 'Share Records & Consent'}
              </h3>
              <button
                type="button"
                onClick={() => setModalNotice(null)}
                className="rounded-lg px-2 py-1 text-xs font-medium text-[#6b7280] hover:bg-[#f3f5f4]">
                Close
              </button>
            </div>

            {modalNotice === 'upload' ? (
              <div className="mt-3 flex flex-col gap-4">
                <p className="text-xs leading-5 text-[#6b7280] dark:text-[#9ca3af]">
                  Patient-uploaded documents enter <span className="font-semibold">PENDING_REVIEW</span> until verified by a clinician.
                </p>

                <div className="divide-y divide-[#eef1ef] rounded-xl border border-[#eef1ef] px-3 dark:divide-[#202d28] dark:border-[#24332d]">
                  {uploadedDocs.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#111827] dark:text-white">{doc.title}</span>
                          <span className="rounded-full bg-[#eaf7f0] px-2 py-0.5 text-[10px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                            {doc.status}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#6b7280] dark:text-[#9ca3af]">
                          {doc.category} · {doc.reportedHospitalName || 'External'} · v{doc.version}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <form
                  className="flex flex-col gap-2.5 border-t border-[#eef1ef] pt-3 dark:border-[#24332d]"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!uploadTitle.trim()) return;
                    setUploadedDocs((prev) => [
                      {
                        id: `up_0${prev.length + 1}`,
                        title: uploadTitle.trim(),
                        category: uploadCategory,
                        reportedHospitalName: uploadHospital.trim() || 'External Clinic',
                        documentDate: '2026-11-20',
                        description: 'Submitted by patient for review.',
                        status: 'PENDING_REVIEW',
                        version: 1,
                      },
                      ...prev,
                    ]);
                    setUploadTitle('');
                    setUploadHospital('');
                  }}>
                  <div className="text-xs font-semibold text-[#111827] dark:text-white">Submit External Document</div>
                  <input
                    type="text"
                    required
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="Document title (e.g. Prior Lab Report)"
                    className="h-9 rounded-xl border border-[#d7deda] bg-white px-3 text-xs text-[#111827] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white"
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <select
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value as RecordCategory)}
                      className="h-9 rounded-xl border border-[#d7deda] bg-white px-3 text-xs text-[#111827] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white">
                      {CATEGORY_TABS.filter((t) => t !== 'All Records').map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={uploadHospital}
                      onChange={(e) => setUploadHospital(e.target.value)}
                      placeholder="Source clinic / hospital"
                      className="h-9 rounded-xl border border-[#d7deda] bg-white px-3 text-xs text-[#111827] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="rounded-lg bg-[#059669] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#047857]">
                      Submit for Review
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="mt-3 flex flex-col gap-4">
                <p className="text-xs leading-5 text-[#6b7280] dark:text-[#9ca3af]">
                  Withdrawal stops future sharing, downloads, and streams — it does not recall already downloaded copies or required retained records.
                </p>

                <div className="divide-y divide-[#eef1ef] rounded-xl border border-[#eef1ef] px-3 dark:divide-[#202d28] dark:border-[#24332d]">
                  {sharingGrants.map((grant) => (
                    <div key={grant.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#111827] dark:text-white">{grant.recipient}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              grant.status === 'REVOKED'
                                ? 'bg-[#f1f5f3] text-[#4b5563] dark:bg-[#1f2c27] dark:text-[#cbd5d0]'
                                : 'bg-[#eaf7f0] text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                            }`}>
                            {grant.status}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#6b7280] dark:text-[#9ca3af]">
                          {grant.scope.join(', ')} · Expires {grant.expiresAt}
                        </div>
                      </div>
                      {grant.status !== 'REVOKED' && (
                        <button
                          type="button"
                          onClick={() =>
                            setSharingGrants((prev) =>
                              prev.map((g) => (g.id === grant.id ? { ...g, status: 'REVOKED' } : g)),
                            )
                          }
                          className="rounded-lg border border-[#d7deda] px-2.5 py-1 text-[11px] font-medium text-[#374151] hover:bg-[#f3f5f4] dark:border-[#2a3b34] dark:text-[#cbd5d0]">
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <form
                  className="flex flex-col gap-2.5 border-t border-[#eef1ef] pt-3 dark:border-[#24332d]"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSharingGrants((prev) => [
                      {
                        id: `grant_0${prev.length + 1}`,
                        type: 'REFERRAL',
                        status: 'PENDING',
                        recipient: shareRecipient,
                        scope: ['DISCHARGE_SUMMARY'],
                        purpose: sharePurpose,
                        expiresAt: '31 Dec 2026',
                        version: 1,
                      },
                      ...prev,
                    ]);
                  }}>
                  <div className="text-xs font-semibold text-[#111827] dark:text-white">Request New Hospital Share</div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <select
                      value={shareRecipient}
                      onChange={(e) => setShareRecipient(e.target.value)}
                      className="h-9 rounded-xl border border-[#d7deda] bg-white px-3 text-xs text-[#111827] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white">
                      {HOSPITALS.map((h) => (
                        <option key={h.id} value={h.name}>
                          {h.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={sharePurpose}
                      onChange={(e) => setSharePurpose(e.target.value)}
                      className="h-9 rounded-xl border border-[#d7deda] bg-white px-3 text-xs text-[#111827] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white">
                      <option value="CONTINUITY_OF_CARE">Continuity of Care</option>
                      <option value="SPECIALIST_REFERRAL">Specialist Referral</option>
                    </select>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="rounded-lg bg-[#059669] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#047857]">
                      Submit Share Request
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Correction Request Modal (M04A.16) */}
      {correctionModal && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setCorrectionModal(null)}>
          <div
            className="w-full max-w-md rounded-2xl border border-[#e5e9e7] bg-white p-6 shadow-xl dark:border-[#24332d] dark:bg-[#111917]"
            onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-bold text-[#111827] dark:text-white">Request Record Correction</h3>
            <p className="mt-1 text-xs text-[#6b7280] dark:text-[#9ca3af]">
              Target: {correctionModal.targetLabel} ({correctionModal.category})
            </p>
            <p className="mt-2 text-[11px] leading-4 text-[#6b7280] dark:text-[#9ca3af]">
              Reviewers use versioned amendments — signed clinical records are never destructively overwritten.
            </p>
            <form
              className="mt-3 flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!correctionDescription.trim()) return;
                setCorrectionRequests((prev) => [
                  {
                    id: `cor_0${prev.length + 1}`,
                    category: correctionModal.category,
                    targetId: correctionModal.targetId,
                    targetLabel: correctionModal.targetLabel,
                    description: correctionDescription.trim(),
                    status: 'OPEN',
                    version: 1,
                    createdAt: '20 Nov 2026',
                  },
                  ...prev,
                ]);
                setCorrectionModal(null);
                setCorrectionDescription('');
              }}>
              <textarea
                rows={3}
                required
                value={correctionDescription}
                onChange={(e) => setCorrectionDescription(e.target.value)}
                placeholder="Describe the demographic or record detail to review..."
                className="w-full rounded-xl border border-[#d7deda] bg-white p-3 text-xs text-[#111827] outline-none focus:border-[#059669] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCorrectionModal(null)}
                  className="rounded-lg border border-[#d7deda] px-3 py-1.5 text-xs font-medium text-[#374151] dark:border-[#2a3b34] dark:text-[#cbd5d0]">
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#059669] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#047857]">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
