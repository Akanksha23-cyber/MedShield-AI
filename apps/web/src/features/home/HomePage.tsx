import { useState } from 'react';
import { Link } from 'react-router-dom';

import { useWebTheme, type WebTheme } from '../theme';
import { StatusBadge } from '../workspace/components/StatusBadge';

const CHALLENGES = [
  { icon: '🛡️', title: 'Medication Errors', desc: 'Missed doses, duplicate medication, and incomplete records complicate medication rounds.' },
  { icon: '🤝', title: 'Communication Gaps', desc: 'Important clinical context can be lost when responsibility passes between shifts.' },
  { icon: '🗂️', title: 'Fragmented Records', desc: 'Reports and treatment history are often spread across disconnected facilities.' },
  { icon: '⏱️', title: 'Delayed Awareness', desc: 'Changes in patient vitals may reach the care team too late without early warning.' },
];

const CAPABILITIES = [
  { icon: '🏥', title: 'Hospital & Patient Management', desc: 'Organize departments, wards, staff, patient registrations, and admissions.' },
  { icon: '💊', title: 'Dual-Lock Medication Safety', desc: 'Verify patient wristband QR and medication barcode while blocking concurrent doses.' },
  { icon: '📡', title: 'Real-Time Patient Monitoring', desc: 'Bring connected sensor readings and NEWS2 early-warning alerts into a shared dashboard.' },
  { icon: '✨', title: 'Scoped Clinical RAG', desc: 'Help authorized clinicians query verified encounter records with source citations.' },
  { icon: '🔬', title: 'Lab OCR Verification', desc: 'Compare extracted lab values side-by-side against source scans before patient release.' },
  { icon: '🔗', title: 'Secure QR Referrals', desc: 'Share permitted medical history with an authorized receiving care team via expiring tokens.' },
  { icon: '🎙️', title: 'Multilingual Voice & SBAR', desc: 'Capture English, Hindi, and Hinglish voice drafts and build structured SBAR handoffs.' },
  { icon: '🧪', title: 'Predictive AI Research', desc: 'Explore early-warning models and OOD-abstained decision support in an isolated track.' },
];

const WORKFLOW = [
  { step: '01', title: 'Onboard Your Hospital', desc: 'Submit hospital details for review and configure your isolated hospital workspace.' },
  { step: '02', title: 'Register Patients', desc: 'Create synthetic patient records, assign beds, and print QR wristbands.' },
  { step: '03', title: 'Coordinate Care', desc: 'Manage allergy-checked prescriptions, dual-lock doses, vitals, and shift handoffs.' },
  { step: '04', title: 'Continue Care', desc: 'Sign discharge summaries, issue expiring referral tokens, and empower patient portals.' },
];

const FAQS = [
  {
    q: 'What is MediShield AI?',
    a: 'MediShield AI is a healthcare clinical safety platform focused on dual-lock medication administration, connected hospital operations, and patient continuity.',
  },
  {
    q: 'Who is it designed for?',
    a: 'It supports 11 distinct roles: Super Admins, Hospital Admins, Receptionists, Ward Staff, Doctors, Nurses, Lab Techs, Patients, Caregivers, Referral Doctors, and Researchers.',
  },
  {
    q: 'Does MediShield AI replace doctors?',
    a: 'No. AI features are human-supervised decision support. Licensed clinicians retain full responsibility for verification, prescribing, and medical decisions.',
  },
  {
    q: 'Can patients access their records?',
    a: 'Yes. The Patient & Caregiver Portal provides verified access to released reports, discharge summaries, caregiver grants, and correction requests.',
  },
];

export function HomePage() {
  const [theme, setTheme] = useWebTheme();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const themeIcon = theme === 'dark' ? '🌙' : theme === 'light' ? '☀️' : '◐';

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#13231d] dark:bg-[#0b1110] dark:text-[#edf5f1]">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#dce5df] bg-white/95 backdrop-blur dark:border-[#30443a] dark:bg-[#121c19]/95">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 text-base font-bold text-white dark:bg-emerald-400 dark:text-emerald-950">
              ✚
            </span>
            <span className="text-lg font-bold tracking-tight">MediShield AI</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#42554c] dark:text-[#b9cbc2] md:flex">
            <a href="#about" className="hover:text-emerald-700 dark:hover:text-emerald-300">About</a>
            <a href="#features" className="hover:text-emerald-700 dark:hover:text-emerald-300">Features</a>
            <a href="#workflow" className="hover:text-emerald-700 dark:hover:text-emerald-300">How It Works</a>
            <a href="#faq" className="hover:text-emerald-700 dark:hover:text-emerald-300">FAQ</a>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                const next: WebTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
                setTheme(next);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce5df] bg-[#f4f7f5] px-3 py-1.5 text-xs font-semibold text-[#42554c] dark:border-[#30443a] dark:bg-[#192622] dark:text-[#b9cbc2]">
              <span>{themeIcon}</span>
              <span>{theme.charAt(0).toUpperCase() + theme.slice(1)}</span>
            </button>
            <Link
              to="/login"
              className="rounded-xl border border-[#dce5df] px-3.5 py-2 text-xs font-semibold hover:border-emerald-600 dark:border-[#30443a]">
              Sign In
            </Link>
            <Link
              to="/workspace"
              className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
              Launch Workspace →
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-[1200px] px-6 py-14 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-7">
            <StatusBadge label="Intelligent Healthcare · Web Clinical Workspace" tone="success" />
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Safer Care. <span className="text-emerald-700 dark:text-emerald-400">Smarter Decisions.</span> Connected Healthcare.
            </h1>
            <p className="max-w-[600px] text-base leading-7 text-[#42554c] dark:text-[#b9cbc2]">
              MediShield AI brings hospital management, dual-lock medication safety, IoT NEWS2 monitoring, AI-assisted clinical workflows, and patient portals together in one unified web platform.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/workspace"
                className="rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
                Launch Interactive Workspace
              </Link>
              <Link
                to="/register-hospital"
                className="rounded-xl border border-[#b6c8bf] bg-white px-6 py-3.5 text-sm font-bold text-[#13231d] transition-colors hover:border-emerald-600 dark:border-[#526d60] dark:bg-[#121c19] dark:text-[#edf5f1]">
                Register Hospital
              </Link>
              <Link
                to="/login"
                className="rounded-xl px-4 py-3.5 text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300">
                1-Click Role Sign-In →
              </Link>
            </div>
          </div>

          {/* Live Ward Preview Card */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#dce5df] bg-white shadow-md dark:border-[#30443a] dark:bg-[#121c19]">
              <img
                src="/images/hospital-ward-hero.webp"
                alt="Hospital ward monitoring"
                className="h-48 w-full object-cover"
              />
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Ward A · Live Telemetry
                    </div>
                    <div className="text-base font-bold">Apex Care Hospital (Demo)</div>
                  </div>
                  <StatusBadge label="NEWS2 Active" tone="info" />
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  {[
                    { bed: 'Bed A-01 · Meera K.', vitals: 'HR 82 · SpO₂ 97%', news: 'NEWS2 1', tone: 'success' as const },
                    { bed: 'Bed A-02 · Rohan D.', vitals: 'HR 108 · SpO₂ 92%', news: 'NEWS2 6', tone: 'warning' as const },
                    { bed: 'Bed A-03 · Dual-Lock', vitals: 'Cefuroxime IV · Ready', news: 'Locked', tone: 'info' as const },
                  ].map((row) => (
                    <div
                      key={row.bed}
                      className="flex items-center justify-between rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-2.5 dark:border-[#30443a] dark:bg-[#192622]">
                      <div>
                        <div className="text-xs font-bold">{row.bed}</div>
                        <div className="text-[11px] text-[#52655b] dark:text-[#9cb0a5]">{row.vitals}</div>
                      </div>
                      <StatusBadge label={row.news} tone={row.tone} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About & Challenges */}
      <section id="about" className="border-y border-[#dce5df] bg-white py-16 dark:border-[#30443a] dark:bg-[#121c19]">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <img
                src="/images/clinical-team.webp"
                alt="Clinical care team"
                className="h-72 w-full rounded-2xl object-cover shadow-sm"
              />
            </div>
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="h-1 w-10 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              <h2 className="text-3xl font-bold tracking-tight">
                Building a More Connected Future for Healthcare
              </h2>
              <p className="text-sm leading-6 text-[#42554c] dark:text-[#b9cbc2]">
                MediShield AI is a healthcare clinical safety platform for doctors, nurses, hospitals, and patients — reducing gaps in care, preventing medication errors, and keeping critical patient context accessible to authorized teams.
              </p>
              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                {CHALLENGES.map((c) => (
                  <div key={c.title} className="rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-4 dark:border-[#30443a] dark:bg-[#192622]">
                    <div className="text-lg">{c.icon}</div>
                    <div className="mt-1.5 text-sm font-bold">{c.title}</div>
                    <p className="mt-1 text-xs leading-4 text-[#42554c] dark:text-[#b9cbc2]">{c.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-[1200px] px-6 py-16">
        <div className="mb-10 max-w-[640px]">
          <div className="h-1 w-10 rounded-full bg-emerald-600 dark:bg-emerald-400" />
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Platform Capabilities</h2>
          <p className="mt-2 text-sm text-[#42554c] dark:text-[#b9cbc2]">
            Every clinical workflow is role-scoped, auditable, and backed by human verification.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((cap) => (
            <div
              key={cap.title}
              className="rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm transition-transform hover:-translate-y-0.5 dark:border-[#30443a] dark:bg-[#121c19]">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xl dark:bg-[#123b2c]">
                {cap.icon}
              </div>
              <h3 className="mt-3 text-sm font-bold">{cap.title}</h3>
              <p className="mt-1.5 text-xs leading-5 text-[#42554c] dark:text-[#b9cbc2]">{cap.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="border-y border-[#dce5df] bg-white py-16 dark:border-[#30443a] dark:bg-[#121c19]">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="mb-10">
            <div className="h-1 w-10 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            <h2 className="mt-3 text-3xl font-bold tracking-tight">How It Works</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW.map((w) => (
              <div key={w.step} className="rounded-2xl border border-[#dce5df] bg-[#f6f8f7] p-5 dark:border-[#30443a] dark:bg-[#192622]">
                <div className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">STEP {w.step}</div>
                <h3 className="mt-2 text-base font-bold">{w.title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-[#42554c] dark:text-[#b9cbc2]">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-[900px] px-6 py-16">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight">Frequently Asked Questions</h2>
        </div>
        <div className="flex flex-col gap-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-[#dce5df] bg-white dark:border-[#30443a] dark:bg-[#121c19]">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-bold">
                  <span>{item.q}</span>
                  <span className="text-emerald-700 dark:text-emerald-400">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && (
                  <div className="border-t border-[#eef2ef] px-5 py-3.5 text-xs leading-5 text-[#42554c] dark:border-[#24342c] dark:text-[#b9cbc2]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#dce5df] bg-white py-8 dark:border-[#30443a] dark:bg-[#121c19]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 text-xs text-[#52655b] dark:text-[#9cb0a5]">
          <div className="flex items-center gap-2 font-semibold text-[#13231d] dark:text-[#edf5f1]">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-700 text-xs font-bold text-white dark:bg-emerald-400 dark:text-emerald-950">
              ✚
            </span>
            <span>MediShield AI · Web Clinical Safety Platform</span>
          </div>
          <div className="flex flex-wrap gap-5">
            <Link to="/workspace" className="hover:underline">Workspace</Link>
            <Link to="/login" className="hover:underline">Sign In</Link>
            <Link to="/register-hospital" className="hover:underline">Register Hospital</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
