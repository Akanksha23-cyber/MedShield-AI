import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { useWorkspace } from '@/features/workspace/store';
import type { UserRole } from '@/features/workspace/types';

export type AccountMode = 'login' | 'recovery' | 'hospital';

export const accountPages = {
  login: {
    title: 'Sign in to your workspace',
    description: 'Enter your credentials or pick a 1-click demo role below to explore MediShield AI.',
    sidebarTitle: 'Connected healthcare starts here.',
    sidebarText: 'A unified clinical safety workspace for care teams, hospital admins, and patients.',
    submit: 'Sign in',
    unavailable: 'Sign-in is unavailable in this preview.',
  },
  recovery: {
    title: 'Forgot your password?',
    description: 'Enter the email address associated with your account to simulate a reset link.',
    sidebarTitle: 'Get back to your workspace.',
    sidebarText: 'Use your account email to request a password reset.',
    submit: 'Request password reset',
    unavailable: 'Password reset is unavailable in this preview. No email was sent.',
  },
  hospital: {
    title: 'Register Hospital',
    description: 'Enter your hospital details and the contact for your onboarding application.',
    sidebarTitle: 'Bring your hospital onboard.',
    sidebarText: 'The platform team reviews hospital applications before provisioning an isolated workspace.',
    submit: 'Submit application',
    unavailable: 'Hospital registration is unavailable in this preview. The application remains on this page.',
  },
} satisfies Record<AccountMode, { title: string; description: string; sidebarTitle: string; sidebarText: string; submit: string; unavailable: string }>;

type Field = { key: string; label: string; placeholder: string; icon: string; type?: 'email' | 'password' };

const email: Field = {
  key: 'email',
  label: 'Email address',
  placeholder: 'e.g. doctor@apex.demo',
  icon: '✉️',
  type: 'email',
};

const fields: Record<AccountMode, Field[]> = {
  login: [
    email,
    { key: 'password', label: 'Password', placeholder: 'Enter any demo password', icon: '🔒', type: 'password' },
  ],
  recovery: [email],
  hospital: [
    { key: 'legalName', label: 'Hospital legal name', placeholder: 'e.g. Sunrise Care Hospital', icon: '🏥' },
    { key: 'businessReference', label: 'Registration number', placeholder: 'e.g. REG-MH-2026-410', icon: '📄' },
    { key: 'city', label: 'City', placeholder: 'e.g. Pune', icon: '📍' },
    { key: 'timezone', label: 'Time zone', placeholder: 'e.g. Asia/Kolkata', icon: '🕒' },
    { ...email, label: 'Onboarding contact email', placeholder: 'admin@hospital.org' },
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

const linkStyle = 'self-start py-1.5 text-sm font-semibold text-emerald-800 dark:text-emerald-300 web:!text-primary web:hover:underline';
const errorStyle = 'text-xs font-medium text-red-700 dark:text-red-300';

export function AccountForm({ mode }: { mode: AccountMode }) {
  const router = useRouter();
  const { signInWithEmail, submitHospitalApplication, switchRole } = useWorkspace();
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ ok?: boolean; text: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const page = accountPages[mode];

  function submit() {
    const nextErrors: Record<string, string> = {};
    for (const field of fields[mode]) {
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
      if (res.ok) router.push('/workspace');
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
    router.push('/workspace');
  }

  return (
    <View className="gap-4">
      <View className="flex-row items-center gap-2 rounded-xl border border-emerald-700/20 bg-[#eef6f1] px-3.5 py-2.5 dark:border-emerald-400/20 dark:bg-[#20352c] web:!bg-accent">
        <Text className="text-sm">ℹ️</Text>
        <Text className="flex-1 text-xs font-medium leading-4 text-[#25483b] dark:text-emerald-100 web:!text-on-accent">
          Interactive prototype · Use sample info or click any demo role below.
        </Text>
      </View>

      {fields[mode].map(({ key, label, placeholder, icon, type }, index) => (
        <View key={key} className="gap-1.5">
          <View className="min-h-6 flex-row items-center justify-between">
            <Text className="text-sm font-semibold text-[#13231d] dark:text-[#edf5f1] web:!text-ink">
              {icon} {label}
            </Text>
            {type === 'password' && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                hitSlop={8}
                onPress={() => setShowPassword((shown) => !shown)}>
                <Text className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 web:!text-primary">
                  {showPassword ? 'Hide' : 'Show'}
                </Text>
              </Pressable>
            )}
          </View>
          <TextInput
            accessibilityLabel={label}
            aria-invalid={Boolean(errors[key])}
            aria-describedby={errors[key] ? `${key}-error` : undefined}
            autoCapitalize={type ? 'none' : 'sentences'}
            autoComplete={type === 'password' ? 'current-password' : type === 'email' ? 'email' : 'off'}
            autoCorrect={!type}
            keyboardType={type === 'email' ? 'email-address' : 'default'}
            secureTextEntry={type === 'password' && !showPassword}
            placeholder={placeholder}
            placeholderTextColor="#788c80"
            value={values[key] ?? ''}
            onChangeText={(value) => {
              setValues((current) => ({ ...current, [key]: value }));
              setErrors((current) => ({ ...current, [key]: '' }));
              setStatus(null);
            }}
            onSubmitEditing={index === fields[mode].length - 1 ? submit : undefined}
            className={`min-h-12 rounded-xl border bg-white px-3.5 text-sm text-[#13231d] web:transition-colors web:duration-150 focus:border-emerald-600 dark:bg-[#182621] dark:text-[#edf5f1] web:!bg-surface web:!text-ink ${
              errors[key]
                ? 'border-red-600'
                : 'border-[#b6c8bf] dark:border-[#526d60] web:!border-control web:focus:!border-primary'
            }`}
          />
          {errors[key] ? <Text nativeID={`${key}-error`} className={errorStyle}>{errors[key]}</Text> : null}
        </View>
      ))}

      {mode === 'login' && (
        <View className="flex-row justify-end">
          <Link href="/forgot-password" className={linkStyle}>Forgot password?</Link>
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        onPress={submit}
        className="min-h-12 items-center justify-center rounded-xl bg-emerald-800 px-5 py-3.5 active:bg-emerald-950 web:shadow-sm web:transition-all web:duration-150 dark:bg-emerald-400 web:!bg-primary web:hover:!bg-primary-hover">
        <Text className="text-base font-bold text-white dark:text-emerald-950 web:!text-on-primary">{page.submit}</Text>
      </Pressable>

      {status ? (
        <View
          role="alert"
          accessibilityLiveRegion="polite"
          className={`rounded-xl border px-3.5 py-2.5 ${
            status.ok
              ? 'border-emerald-700/30 bg-emerald-50 dark:bg-emerald-950/50'
              : 'border-red-700/30 bg-red-50 dark:bg-red-950/50'
          }`}>
          <Text
            className={`text-xs font-semibold leading-5 ${
              status.ok ? 'text-emerald-900 dark:text-emerald-200' : 'text-red-900 dark:text-red-200'
            }`}>
            {status.text}
          </Text>
        </View>
      ) : null}

      {mode === 'login' && (
        <View className="gap-3 pt-1">
          <View className="flex-row items-center gap-3">
            <View className="h-[1px] flex-1 bg-[#dce5df] dark:bg-[#30443a]" />
            <Text className="text-[11px] font-bold uppercase tracking-wider text-[#52655b] dark:text-[#9cb0a5]">
              or 1-click demo role
            </Text>
            <View className="h-[1px] flex-1 bg-[#dce5df] dark:bg-[#30443a]" />
          </View>

          <View className="flex-row flex-wrap gap-2">
            {DEMO_ROLES.map((item) => (
              <Pressable
                key={item.role}
                onPress={() => quickDemoLogin(item.role)}
                className="min-w-[47%] flex-1 flex-row items-center gap-2.5 rounded-xl border border-[#dce5df] bg-[#f6f8f7] p-2.5 web:transition-all web:duration-150 web:hover:border-emerald-600 web:hover:bg-emerald-50/70 dark:border-[#30443a] dark:bg-[#192622] dark:web:hover:border-emerald-400">
                <View className="h-8 w-8 items-center justify-center rounded-lg bg-white dark:bg-[#121c19]">
                  <Text className="text-base">{item.icon}</Text>
                </View>
                <View className="min-w-0 flex-1">
                  <Text numberOfLines={1} className="text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">
                    {item.label}
                  </Text>
                  <Text numberOfLines={1} className="text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                    {item.desc}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <View className="flex-row flex-wrap items-center justify-center gap-x-2 border-t border-[#dce5df] pt-3 dark:border-[#30443a] web:!border-border">
        {mode !== 'recovery' && (
          <Text className="text-sm text-[#42554c] dark:text-[#b9cbc2] web:!text-secondary">
            {mode === 'login' ? 'New hospital?' : 'Already have an account?'}
          </Text>
        )}
        {mode === 'login' ? (
          <Link href="/register-hospital" className={linkStyle}>Register Hospital</Link>
        ) : (
          <Link href="/login" className={linkStyle}>{mode === 'recovery' ? 'Back to sign in' : 'Sign in'}</Link>
        )}
      </View>
    </View>
  );
}
