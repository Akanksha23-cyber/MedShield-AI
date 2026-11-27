import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useWebTheme, type WebTheme } from '../theme';
import { useWorkspace } from '../workspace/store';
import type { UserRole } from '../workspace/types';

export type AccountMode = 'login' | 'recovery' | 'hospital';

const ACCOUNT_PAGES: Record<
  AccountMode,
  { title: string; description: string; sidebarTitle: string; sidebarText: string; submit: string }
> = {
  login: {
    title: 'Sign in to your workspace',
    description: 'Enter your credentials or pick a 1-click demo role below to explore MediShield AI.',
    sidebarTitle: 'Connected healthcare starts here.',
    sidebarText: 'A unified clinical safety workspace for care teams, hospital admins, and patients.',
    submit: 'Sign in',
  },
  recovery: {
    title: 'Forgot your password?',
    description: 'Enter the email address associated with your account to simulate a reset link.',
    sidebarTitle: 'Get back to your workspace.',
    sidebarText: 'Use your account email to request a password reset.',
    submit: 'Request password reset',
  },
  hospital: {
    title: 'Register Hospital',
    description: 'Enter your hospital details and the contact for your onboarding application.',
    sidebarTitle: 'Bring your hospital onboard.',
    sidebarText: 'The platform team reviews hospital applications before provisioning an isolated workspace.',
    submit: 'Submit application',
  },
};

const SIDEBAR_HIGHLIGHTS = [
  { icon: '🔒', title: 'Dual-Lock Medication Safety', desc: 'Patient wristband + barcode verification' },
  { icon: '📡', title: 'Live IoT & NEWS2 Alerts', desc: 'Continuous vitals & early deterioration detection' },
  { icon: '🎙️', title: 'Multilingual Voice & SBAR', desc: 'English, Hindi & Hinglish shift handoff drafts' },
  { icon: '🛡️', title: '11-Role Scoped Access', desc: 'Strict tenant isolation & full clinical audit trail' },
];

type Field = { key: string; label: string; placeholder: string; icon: string; type?: 'email' | 'password' };

const emailField: Field = {
  key: 'email',
  label: 'Email address',
  placeholder: 'e.g. doctor@apex.demo',
  icon: '✉️',
  type: 'email',
};

const FIELDS: Record<AccountMode, Field[]> = {
  login: [
    emailField,
    { key: 'password', label: 'Password', placeholder: 'Enter any demo password', icon: '🔒', type: 'password' },
  ],
  recovery: [emailField],
  hospital: [
    { key: 'legalName', label: 'Hospital legal name', placeholder: 'e.g. Sunrise Care Hospital', icon: '🏥' },
    { key: 'businessReference', label: 'Registration number', placeholder: 'e.g. REG-MH-2026-410', icon: '📄' },
    { key: 'city', label: 'City', placeholder: 'e.g. Pune', icon: '📍' },
    { key: 'timezone', label: 'Time zone', placeholder: 'e.g. Asia/Kolkata', icon: '🕒' },
    { ...emailField, label: 'Onboarding contact email', placeholder: 'admin@hospital.org' },
  ],
};

const DEMO_ROLES: { role: UserRole; label: string; icon: string; desc: string }[] = [
  { role: 'DOCTOR', label: 'Doctor', icon: '🩺', desc: 'Orders, allergies & discharge' },
  { role: 'NURSE', label: 'Nurse', icon: '💊', desc: 'Dual-lock med scan & vitals' },
  { role: 'PLATFORM_ADMIN', label: 'Super Admin', icon: '🛡️', desc: 'Tenants, approvals & audit' },
  { role: 'HOSPITAL_ADMIN', label: 'Hospital Admin', icon: '🏥', desc: 'Wards, beds & IoT fleet' },
  { role: 'RECEPTIONIST', label: 'Reception', icon: '📋', desc: 'Intake & QR wristbands' },
  { role: 'LAB_TECH', label: 'Lab Tech', icon: '🔬', desc: 'OCR verify & report release' },
  { role: 'PATIENT', label: 'Patient', icon: '👤', desc: 'Records & caregiver grants' },
  { role: 'REFERRAL_DOCTOR', label: 'Referral', icon: '🔗', desc: 'Expiring QR & scoped RAG' },
];

export function AccountPage({ mode }: { mode: AccountMode }) {
  const navigate = useNavigate();
  const { signInWithEmail, submitHospitalApplication, switchRole } = useWorkspace();
  const [theme, setTheme] = useWebTheme();
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ ok?: boolean; text: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const page = ACCOUNT_PAGES[mode];
  const themeIcon = theme === 'dark' ? '🌙' : theme === 'light' ? '☀️' : '◐';

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    for (const field of FIELDS[mode]) {
      const value = values[field.key] ?? '';
      if (!(field.type === 'password' ? value : value.trim())) {
        nextErrors[field.key] = 'This field is required.';
      } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        nextErrors[field.key] = 'Enter a valid email address.';
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus({ ok: false, text: 'Please check the highlighted fields.' });
      return;
    }

    if (mode === 'login') {
      const res = signInWithEmail(values.email ?? '');
      setStatus({ ok: res.ok, text: res.message });
      if (res.ok) navigate('/workspace');
      return;
    }

    if (mode === 'hospital') {
      const res = submitHospitalApplication({
        legalName: values.legalName.trim(),
        businessReference: values.businessReference.trim(),
        city: values.city.trim(),
        timezone: values.timezone.trim(),
        contactEmail: values.email.trim(),
      });
      setStatus({ ok: res.ok, text: res.message });
      return;
    }

    setStatus({ ok: true, text: 'Password reset link simulated for prototype email.' });
  }

  function quickDemoLogin(role: UserRole) {
    switchRole(role);
    navigate('/workspace');
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f5] dark:bg-[#0b1110]">
      <header className="border-b border-[#dce5df] bg-white px-6 py-3 dark:border-[#30443a] dark:bg-[#121c19]">
        <div className="mx-auto flex max-w-[1140px] items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 text-base font-bold text-white dark:bg-emerald-400 dark:text-emerald-950">
              ✚
            </span>
            <span className="text-base font-bold tracking-tight text-[#13231d] dark:text-[#edf5f1]">
              MediShield AI
            </span>
          </Link>
          <div className="flex items-center gap-3">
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
            <Link to="/workspace" className="rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
              Workspace
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1140px] flex-1 items-center justify-center px-5 py-8 lg:px-10">
        <div className="flex w-full overflow-hidden rounded-3xl border border-[#dce5df] bg-white shadow-sm dark:border-[#30443a] dark:bg-[#121c19]">
          {/* Left Branded Sidebar */}
          <div className="hidden w-[42%] flex-col justify-between bg-[#062e24] p-10 lg:flex">
            <div className="flex flex-col gap-8">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400 text-lg font-bold text-emerald-950">
                  ✚
                </span>
                <span className="text-xl font-bold tracking-tight text-white">MediShield AI</span>
              </div>

              <div className="flex flex-col gap-3">
                <div className="h-1 w-12 rounded-full bg-emerald-400" />
                <h2 className="text-3xl font-bold leading-tight tracking-tight text-white">{page.sidebarTitle}</h2>
                <p className="text-sm leading-6 text-emerald-100/90">{page.sidebarText}</p>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                {SIDEBAR_HIGHLIGHTS.map((item) => (
                  <div key={item.title} className="flex items-start gap-3 rounded-xl bg-white/5 p-3">
                    <span className="text-base">{item.icon}</span>
                    <div>
                      <div className="text-xs font-bold text-white">{item.title}</div>
                      <div className="mt-0.5 text-xs leading-4 text-emerald-100/75">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 border-t border-white/15 pt-4 text-xs font-medium text-emerald-200/80">
              Clinical Safety Prototype · Synthetic Demo Data Only
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="flex flex-1 items-center justify-center px-5 py-8 sm:px-10 lg:py-12">
            <div className="w-full max-w-[460px]">
              <h1 className="text-3xl font-bold tracking-tight text-[#13231d] dark:text-[#edf5f1]">
                {page.title}
              </h1>
              <p className="mt-1.5 text-sm leading-6 text-[#42554c] dark:text-[#b9cbc2]">
                {page.description}
              </p>

              <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
                <div className="flex items-center gap-2 rounded-xl border border-emerald-700/20 bg-[#eef6f1] px-3.5 py-2.5 dark:border-emerald-400/20 dark:bg-[#20352c]">
                  <span className="text-sm">ℹ️</span>
                  <span className="text-xs font-medium text-[#25483b] dark:text-emerald-100">
                    Interactive prototype · Use sample info or click any demo role below.
                  </span>
                </div>

                {FIELDS[mode].map(({ key, label, placeholder, icon, type }) => (
                  <div key={key} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor={key} className="text-sm font-semibold text-[#13231d] dark:text-[#edf5f1]">
                        {icon} {label}
                      </label>
                      {type === 'password' && (
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          className="text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-300">
                          {showPassword ? 'Hide' : 'Show'}
                        </button>
                      )}
                    </div>
                    <input
                      id={key}
                      type={type === 'password' ? (showPassword ? 'text' : 'password') : type === 'email' ? 'email' : 'text'}
                      placeholder={placeholder}
                      value={values[key] ?? ''}
                      onChange={(e) => {
                        setValues((c) => ({ ...c, [key]: e.target.value }));
                        setErrors((c) => ({ ...c, [key]: '' }));
                        setStatus(null);
                      }}
                      className={`h-12 w-full rounded-xl border bg-white px-3.5 text-sm text-[#13231d] outline-none transition-colors focus:border-emerald-600 dark:bg-[#182621] dark:text-[#edf5f1] ${
                        errors[key] ? 'border-red-600' : 'border-[#b6c8bf] dark:border-[#526d60]'
                      }`}
                    />
                    {errors[key] && <span className="text-xs font-medium text-red-700 dark:text-red-300">{errors[key]}</span>}
                  </div>
                ))}

                {mode === 'login' && (
                  <div className="flex justify-end">
                    <Link to="/forgot-password" className="text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300">
                      Forgot password?
                    </Link>
                  </div>
                )}

                <button
                  type="submit"
                  className="h-12 rounded-xl bg-emerald-800 px-5 text-base font-bold text-white shadow-sm transition-colors hover:bg-emerald-900 dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300">
                  {page.submit}
                </button>

                {status && (
                  <div
                    role="alert"
                    className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                      status.ok
                        ? 'border-emerald-700/30 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-red-700/30 bg-red-50 text-red-900 dark:bg-red-950/50 dark:text-red-200'
                    }`}>
                    {status.text}
                  </div>
                )}
              </form>

              {mode === 'login' && (
                <div className="mt-5 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-[1px] flex-1 bg-[#dce5df] dark:bg-[#30443a]" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#52655b] dark:text-[#9cb0a5]">
                      or 1-click demo role
                    </span>
                    <div className="h-[1px] flex-1 bg-[#dce5df] dark:bg-[#30443a]" />
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {DEMO_ROLES.map((item) => (
                      <button
                        key={item.role}
                        type="button"
                        onClick={() => quickDemoLogin(item.role)}
                        className="flex items-center gap-2.5 rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-2.5 text-left transition-all hover:border-emerald-600 hover:bg-emerald-50/70 dark:border-[#30443a] dark:bg-[#192622] dark:hover:border-emerald-400">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-base dark:bg-[#121c19]">
                          {item.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                            {item.label}
                          </span>
                          <span className="block truncate text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                            {item.desc}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 border-t border-[#dce5df] pt-4 text-sm dark:border-[#30443a]">
                {mode !== 'recovery' && (
                  <span className="text-[#42554c] dark:text-[#b9cbc2]">
                    {mode === 'login' ? 'New hospital?' : 'Already have an account?'}
                  </span>
                )}
                {mode === 'login' ? (
                  <Link to="/register-hospital" className="font-semibold text-emerald-800 hover:underline dark:text-emerald-300">
                    Register Hospital
                  </Link>
                ) : (
                  <Link to="/login" className="font-semibold text-emerald-800 hover:underline dark:text-emerald-300">
                    {mode === 'recovery' ? 'Back to sign in' : 'Sign in'}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
