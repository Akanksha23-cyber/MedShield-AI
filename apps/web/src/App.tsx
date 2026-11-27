import { useEffect, useState, type ComponentType, type SVGProps } from 'react';

import {
  BrandShieldIcon,
  DashboardIcon,
  DischargeIcon,
  EyeIcon,
  FlaskIcon,
  HeartIcon,
  HelpIcon,
  HospitalIcon,
  MoonIcon,
  PillIcon,
  RecordsIcon,
  SearchIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SidebarIcon,
  SparklesIcon,
  SunIcon,
  UsersIcon,
  VitalsIcon,
} from './components/Icons';
import { QrCodeSvg } from './components/QrCodeSvg';
import {
  DISCHARGE_SUMMARIES,
  HOSPITALS,
  MEDICAL_RECORDS,
  PRESCRIPTIONS,
  type NavSectionId,
  type PrescriptionItem,
  type RecordItem,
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
      { id: 'discharge-summaries', label: 'Discharge Summaries', icon: DischargeIcon },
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

export function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('medications');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('greenfield');
  const [showHospitalMenu, setShowHospitalMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [selectedRx, setSelectedRx] = useState<PrescriptionItem | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<RecordItem | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const activeHospitalName =
    selectedHospitalId === 'all'
      ? 'All hospitals'
      : HOSPITALS.find((h) => h.id === selectedHospitalId)?.name ?? 'Greenfield Medical Centre';

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPrescriptions = PRESCRIPTIONS.filter((rx) => {
    const matchesHosp = selectedHospitalId === 'all' || rx.hospitalId === selectedHospitalId;
    const matchesQuery =
      !normalizedQuery ||
      rx.name.toLowerCase().includes(normalizedQuery) ||
      rx.doctor.toLowerCase().includes(normalizedQuery) ||
      rx.hospitalName.toLowerCase().includes(normalizedQuery);
    return matchesHosp && matchesQuery;
  });

  const activeCount = filteredPrescriptions.filter((r) => r.status === 'Active').length;
  const completedCount = filteredPrescriptions.filter((r) => r.status === 'Completed').length;

  const filteredRecords = MEDICAL_RECORDS.filter(
    (rec) =>
      (selectedHospitalId === 'all' || rec.hospitalId === selectedHospitalId) &&
      (!normalizedQuery || rec.title.toLowerCase().includes(normalizedQuery) || rec.doctor.toLowerCase().includes(normalizedQuery))
  );

  const filteredDischarges = DISCHARGE_SUMMARIES.filter(
    (rec) =>
      (selectedHospitalId === 'all' || rec.hospitalId === selectedHospitalId) &&
      (!normalizedQuery || rec.title.toLowerCase().includes(normalizedQuery) || rec.doctor.toLowerCase().includes(normalizedQuery))
  );

  const activeNavItem = NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeSection);

  function handleCopyDemoLink() {
    const url = window.location.href;
    navigator.clipboard?.writeText(url).catch(() => undefined);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2500);
  }

  return (
    <div className="flex min-h-screen bg-[#f7f9f8] text-[#111827] dark:bg-[#0d1412] dark:text-[#edf5f1]">
      {/* Left Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-[#e5e9e7] bg-white transition-all duration-150 dark:border-[#24332d] dark:bg-[#111917] md:flex ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[244px]'
        }`}>
        {/* Brand Header */}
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

        {/* Grouped Nav */}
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

          <div className="flex items-center gap-2">
            {searchOpen && (
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search prescriptions or doctors..."
                className="h-8 w-52 rounded-lg border border-[#d1d8d4] bg-[#f7f9f8] px-3 text-xs text-[#111827] outline-none focus:border-[#059669] dark:border-[#2e4038] dark:bg-[#192420] dark:text-white"
              />
            )}
            <button
              type="button"
              aria-label="Search"
              onClick={() => {
                setSearchOpen((v) => !v);
                if (searchOpen) setSearchQuery('');
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4b5563] transition-colors hover:bg-[#f3f5f4] dark:text-[#cbd5d0] dark:hover:bg-[#192420]">
              <SearchIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#374151] transition-colors hover:bg-[#f3f5f4] dark:text-[#cbd5d0] dark:hover:bg-[#192420]">
              {darkMode ? <MoonIcon className="h-4 w-4" /> : <SunIcon className="h-4 w-4" />}
              <span>{darkMode ? 'Dark' : 'Light'}</span>
            </button>
          </div>
        </header>

        {/* Mobile Horizontal Nav */}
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

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1160px] flex-1 px-6 py-8 lg:px-10">
          {/* Demo Pill */}
          <div className="mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf7f0] px-3 py-1 text-[11px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
              <ShieldCheckIcon className="h-3.5 w-3.5" />
              <span>Demo portal · Synthetic data</span>
            </span>
          </div>

          {/* Hospital Heading + Filter */}
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl dark:text-white">
                {activeHospitalName}
              </h1>
              <p className="mt-1 text-sm text-[#4b5563] dark:text-[#9ca3af]">
                {activeSection === 'medications' && 'Review medications and their recorded status at this hospital.'}
                {activeSection === 'dashboard' && 'Overview of your active prescriptions, records, and discharge summaries.'}
                {activeSection === 'medical-records' && 'Review verified clinical consultation notes and records.'}
                {activeSection === 'discharge-summaries' && 'Review released hospital discharge summaries.'}
                {activeNavItem?.soon && `The ${activeNavItem.label} section is coming soon in this preview.`}
              </p>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowHospitalMenu((v) => !v)}
                className="rounded-lg border border-[#d7deda] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] shadow-xs transition-colors hover:bg-[#f7f9f8] dark:border-[#2a3b34] dark:bg-[#141e1b] dark:text-white">
                {selectedHospitalId === 'all' ? 'Greenfield Medical Centre' : 'All hospitals'}
              </button>
              {showHospitalMenu && (
                <div className="absolute right-0 z-10 mt-1.5 w-60 rounded-xl border border-[#e5e9e7] bg-white p-1.5 shadow-lg dark:border-[#24332d] dark:bg-[#141e1b]">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedHospitalId('all');
                      setShowHospitalMenu(false);
                    }}
                    className={`w-full rounded-lg px-3 py-2 text-left text-xs font-medium ${
                      selectedHospitalId === 'all'
                        ? 'bg-[#eaf7f0] text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                        : 'text-[#374151] hover:bg-[#f3f5f4] dark:text-[#cbd5d0] dark:hover:bg-[#192420]'
                    }`}>
                    All hospitals
                  </button>
                  {HOSPITALS.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => {
                        setSelectedHospitalId(h.id);
                        setShowHospitalMenu(false);
                      }}
                      className={`w-full rounded-lg px-3 py-2 text-left text-xs font-medium ${
                        selectedHospitalId === h.id
                          ? 'bg-[#eaf7f0] text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]'
                          : 'text-[#374151] hover:bg-[#f3f5f4] dark:text-[#cbd5d0] dark:hover:bg-[#192420]'
                      }`}>
                      {h.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Two-Column Content Grid */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Left Main Card */}
            <div className="lg:col-span-8">
              {activeSection === 'medications' && (
                <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                  <div className="mb-4">
                    <h2 className="text-base font-bold text-[#111827] dark:text-white">
                      Hospital prescriptions
                    </h2>
                    <p className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                      {filteredPrescriptions.length} total · {activeCount} active · {completedCount} completed
                    </p>
                  </div>

                  <div className="divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                    {filteredPrescriptions.map((rx) => (
                      <div key={rx.id} className="flex items-center justify-between gap-4 py-4 first:pt-2 last:pb-1">
                        <div className="flex min-w-0 items-center gap-3.5">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eaf7f0] text-[#059669] dark:bg-[#12382a] dark:text-[#34d399]">
                            <PillIcon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-[#111827] dark:text-white">
                              {rx.name}
                            </div>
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
                            aria-label={`View details for ${rx.name}`}
                            onClick={() => setSelectedRx(rx)}
                            className="rounded-lg p-1.5 text-[#6b7280] transition-colors hover:bg-[#f3f5f4] hover:text-[#111827] dark:text-[#9ca3af] dark:hover:bg-[#192420] dark:hover:text-white">
                            <EyeIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {filteredPrescriptions.length === 0 && (
                      <div className="py-8 text-center text-xs text-[#6b7280] dark:text-[#9ca3af]">
                        No prescriptions match your current filter.
                      </div>
                    )}
                  </div>
                </section>
              )}

              {activeSection === 'dashboard' && (
                <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                  <h2 className="text-base font-bold text-[#111827] dark:text-white">Portal summary</h2>
                  <p className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                    Quick overview of your health records at {activeHospitalName}.
                  </p>
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => setActiveSection('medications')}
                      className="rounded-xl border border-[#e5e9e7] p-4 text-left transition-colors hover:border-[#059669] dark:border-[#24332d]">
                      <div className="text-xs text-[#6b7280] dark:text-[#9ca3af]">Active prescriptions</div>
                      <div className="mt-1 text-2xl font-bold text-[#111827] dark:text-white">{activeCount}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('medical-records')}
                      className="rounded-xl border border-[#e5e9e7] p-4 text-left transition-colors hover:border-[#059669] dark:border-[#24332d]">
                      <div className="text-xs text-[#6b7280] dark:text-[#9ca3af]">Medical records</div>
                      <div className="mt-1 text-2xl font-bold text-[#111827] dark:text-white">{filteredRecords.length}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('discharge-summaries')}
                      className="rounded-xl border border-[#e5e9e7] p-4 text-left transition-colors hover:border-[#059669] dark:border-[#24332d]">
                      <div className="text-xs text-[#6b7280] dark:text-[#9ca3af]">Discharge summaries</div>
                      <div className="mt-1 text-2xl font-bold text-[#111827] dark:text-white">{filteredDischarges.length}</div>
                    </button>
                  </div>
                </section>
              )}

              {(activeSection === 'medical-records' || activeSection === 'discharge-summaries') && (
                <section className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                  <div className="mb-4">
                    <h2 className="text-base font-bold text-[#111827] dark:text-white">
                      {activeSection === 'medical-records' ? 'Hospital medical records' : 'Discharge summaries'}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
                      {(activeSection === 'medical-records' ? filteredRecords : filteredDischarges).length} total records
                    </p>
                  </div>
                  <div className="divide-y divide-[#eef1ef] dark:divide-[#202d28]">
                    {(activeSection === 'medical-records' ? filteredRecords : filteredDischarges).map((rec) => (
                      <div key={rec.id} className="flex items-center justify-between gap-4 py-4 first:pt-2 last:pb-1">
                        <div className="flex min-w-0 items-center gap-3.5">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eaf7f0] text-[#059669] dark:bg-[#12382a] dark:text-[#34d399]">
                            <RecordsIcon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-[#111827] dark:text-white">{rec.title}</div>
                            <div className="mt-0.5 truncate text-xs text-[#6b7280] dark:text-[#9ca3af]">
                              {rec.doctor} · {rec.date}
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="rounded-full bg-[#eaf7f0] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                            {rec.status}
                          </span>
                          <button
                            type="button"
                            aria-label={`View ${rec.title}`}
                            onClick={() => setSelectedRecord(rec)}
                            className="rounded-lg p-1.5 text-[#6b7280] transition-colors hover:bg-[#f3f5f4] hover:text-[#111827] dark:text-[#9ca3af] dark:hover:bg-[#192420]">
                            <EyeIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {activeNavItem?.soon && (
                <section className="rounded-2xl border border-[#e5e9e7] bg-white p-8 text-center dark:border-[#24332d] dark:bg-[#111917]">
                  <span className="inline-flex rounded-full bg-[#eaf7f0] px-3 py-1 text-xs font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                    Coming Soon
                  </span>
                  <h2 className="mt-3 text-base font-bold text-[#111827] dark:text-white">
                    {activeNavItem.label}
                  </h2>
                  <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[#6b7280] dark:text-[#9ca3af]">
                    This section is not yet enabled in the demo preview. Select Medications, Medical Records, or Discharge Summaries to inspect available synthetic records.
                  </p>
                </section>
              )}

              {/* Disclaimer Footer */}
              <p className="mt-5 text-[11px] text-[#6b7280] dark:text-[#86968f]">
                MediShield AI patient portal preview. For urgent medical concerns, contact your local emergency service.
              </p>
            </div>

            {/* Right QR Code Card */}
            <aside className="lg:col-span-4">
              <div className="rounded-2xl border border-[#e5e9e7] bg-white p-6 dark:border-[#24332d] dark:bg-[#111917]">
                <h2 className="text-sm font-bold text-[#111827] dark:text-white">View QR code</h2>
                <div className="mt-4 flex justify-center rounded-xl border border-[#eef1ef] bg-white p-3 dark:border-[#24332d]">
                  <QrCodeSvg seed={selectedHospitalId === 'all' ? 29 : 17} />
                </div>
                <p className="mt-4 text-xs leading-5 text-[#6b7280] dark:text-[#9ca3af]">
                  Scan to open this demo view on another device. The link requires a demo session.
                </p>
                <button
                  type="button"
                  onClick={handleCopyDemoLink}
                  className="mt-2 text-xs font-semibold text-[#047857] underline underline-offset-2 hover:text-[#065f46] dark:text-[#34d399]">
                  {linkCopied ? 'Demo link copied' : 'Open demo link'}
                </button>
              </div>
            </aside>
          </div>
        </main>
      </div>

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
                className="rounded-lg px-2 py-1 text-xs font-medium text-[#6b7280] hover:bg-[#f3f5f4] dark:hover:bg-[#192420]">
                Close
              </button>
            </div>
            <div className="mt-4 flex flex-col gap-2.5 rounded-xl border border-[#eef1ef] bg-[#f7f9f8] p-4 text-xs dark:border-[#24332d] dark:bg-[#16201d]">
              <div>
                <span className="font-semibold text-[#111827] dark:text-white">Period: </span>
                <span className="text-[#4b5563] dark:text-[#cbd5d0]">{selectedRx.dateRange}</span>
              </div>
              <div>
                <span className="font-semibold text-[#111827] dark:text-white">Dosage: </span>
                <span className="text-[#4b5563] dark:text-[#cbd5d0]">{selectedRx.dosage}</span>
              </div>
              <div>
                <span className="font-semibold text-[#111827] dark:text-white">Instructions: </span>
                <span className="text-[#4b5563] dark:text-[#cbd5d0]">{selectedRx.instructions}</span>
              </div>
              <div>
                <span className="font-semibold text-[#111827] dark:text-white">Refills remaining: </span>
                <span className="text-[#4b5563] dark:text-[#cbd5d0]">{selectedRx.refillsRemaining}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Record Detail Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedRecord(null)}>
          <div
            className="w-full max-w-md rounded-2xl border border-[#e5e9e7] bg-white p-6 shadow-xl dark:border-[#24332d] dark:bg-[#111917]"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-full bg-[#eaf7f0] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:bg-[#12382a] dark:text-[#34d399]">
                  {selectedRecord.status}
                </span>
                <h3 className="mt-2 text-lg font-bold text-[#111827] dark:text-white">{selectedRecord.title}</h3>
                <p className="text-xs text-[#6b7280] dark:text-[#9ca3af]">
                  {selectedRecord.doctor} · {selectedRecord.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="rounded-lg px-2 py-1 text-xs font-medium text-[#6b7280] hover:bg-[#f3f5f4] dark:hover:bg-[#192420]">
                Close
              </button>
            </div>
            <p className="mt-4 rounded-xl border border-[#eef1ef] bg-[#f7f9f8] p-4 text-xs leading-5 text-[#4b5563] dark:border-[#24332d] dark:bg-[#16201d] dark:text-[#cbd5d0]">
              {selectedRecord.summary}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
