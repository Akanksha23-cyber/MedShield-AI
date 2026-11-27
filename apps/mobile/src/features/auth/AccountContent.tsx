import { Text, View } from 'react-native';

import { AccountForm, accountPages, type AccountMode } from './AccountForm';

const SIDEBAR_HIGHLIGHTS = [
  { icon: '🔒', title: 'Dual-Lock Medication Safety', desc: 'Patient wristband + barcode verification' },
  { icon: '📡', title: 'Live IoT & NEWS2 Alerts', desc: 'Continuous vitals & early deterioration detection' },
  { icon: '🎙️', title: 'Multilingual Voice & SBAR', desc: 'English, Hindi & Hinglish shift handoff drafts' },
  { icon: '🛡️', title: '11-Role Scoped Access', desc: 'Strict tenant isolation & full clinical audit trail' },
];

export function AccountContent({ mode }: { mode: AccountMode }) {
  const page = accountPages[mode];
  return (
    <View className="mx-auto w-full max-w-[1140px] flex-1 justify-center px-5 py-8 web:lg:px-10">
      <View className="overflow-hidden rounded-3xl border border-[#dce5df] bg-white web:shadow-sm dark:border-[#30443a] dark:bg-[#121c19] web:!border-border web:!bg-surface web:lg:flex-row">
        {/* Left Branded Panel */}
        <View className="hidden w-[42%] justify-between bg-[#062e24] p-10 web:lg:flex">
          <View className="gap-8">
            <View className="flex-row items-center gap-3">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-emerald-400">
                <Text className="text-lg font-bold text-emerald-950">✚</Text>
              </View>
              <Text className="text-xl font-bold tracking-tight text-white">MediShield AI</Text>
            </View>

            <View className="gap-3">
              <View className="h-1 w-12 rounded-full bg-emerald-400" />
              <Text className="text-3xl font-bold leading-tight tracking-tight text-white">{page.sidebarTitle}</Text>
              <Text className="text-sm leading-6 text-emerald-100/90">{page.sidebarText}</Text>
            </View>

            <View className="gap-3.5 pt-2">
              {SIDEBAR_HIGHLIGHTS.map((item) => (
                <View key={item.title} className="flex-row items-start gap-3 rounded-xl bg-white/5 p-3">
                  <Text className="text-base">{item.icon}</Text>
                  <View className="flex-1">
                    <Text className="text-xs font-bold text-white">{item.title}</Text>
                    <Text className="mt-0.5 text-xs leading-4 text-emerald-100/75">{item.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View className="mt-8 border-t border-white/15 pt-4">
            <Text className="text-xs font-medium text-emerald-200/80">
              Clinical Safety Prototype · Synthetic Demo Data Only
            </Text>
          </View>
        </View>

        {/* Right Form Panel */}
        <View className="flex-1 items-center justify-center px-5 py-8 web:sm:px-10 web:lg:py-12">
          <View className="w-full max-w-[460px] gap-5">
            <View className="gap-1.5">
              <Text accessibilityRole="header" className="text-3xl font-bold tracking-tight text-[#13231d] dark:text-[#edf5f1] web:!text-ink">
                {page.title}
              </Text>
              <Text className="text-sm leading-6 text-[#42554c] dark:text-[#b9cbc2] web:!text-secondary">
                {page.description}
              </Text>
            </View>
            <AccountForm key={mode} mode={mode} />
          </View>
        </View>
      </View>
    </View>
  );
}
