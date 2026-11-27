import { Text, View } from 'react-native';

export type BadgeTone = 'success' | 'warning' | 'critical' | 'info' | 'neutral';

const toneClasses: Record<BadgeTone, { box: string; dot: string; text: string }> = {
  success: {
    box: 'border-emerald-700/35 bg-emerald-50 dark:border-emerald-400/35 dark:bg-emerald-950/60',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
    text: 'text-emerald-900 dark:text-emerald-200',
  },
  warning: {
    box: 'border-amber-700/35 bg-amber-50 dark:border-amber-400/35 dark:bg-amber-950/60',
    dot: 'bg-amber-600 dark:bg-amber-400',
    text: 'text-amber-900 dark:text-amber-200',
  },
  critical: {
    box: 'border-red-700/35 bg-red-50 dark:border-red-400/35 dark:bg-red-950/60',
    dot: 'bg-red-600 dark:bg-red-400',
    text: 'text-red-900 dark:text-red-200',
  },
  info: {
    box: 'border-blue-700/35 bg-blue-50 dark:border-blue-400/35 dark:bg-blue-950/60',
    dot: 'bg-blue-600 dark:bg-blue-400',
    text: 'text-blue-900 dark:text-blue-200',
  },
  neutral: {
    box: 'border-slate-400/45 bg-slate-100 dark:border-slate-500/40 dark:bg-slate-800/70',
    dot: 'bg-slate-500 dark:bg-slate-300',
    text: 'text-slate-800 dark:text-slate-200',
  },
};

export function StatusBadge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  const cls = toneClasses[tone];
  return (
    <View
      className={`flex-row items-center gap-1.5 self-start rounded-full border px-2.5 py-1 web:transition-colors web:duration-150 ${cls.box}`}>
      <View className={`h-2 w-2 rounded-full ${cls.dot}`} />
      <Text className={`text-xs font-semibold ${cls.text}`}>{label}</Text>
    </View>
  );
}
