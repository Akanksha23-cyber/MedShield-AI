import React from 'react';
import { Text, View } from 'react-native';

export function SectionHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <View className="flex-row flex-wrap items-start justify-between gap-3 pb-1">
      <View className="min-w-0 flex-1">
        <View className="mb-2 h-1 w-10 rounded-full bg-emerald-600 dark:bg-emerald-400" />
        <Text className="text-2xl font-bold tracking-tight text-[#13231d] web:sm:text-3xl dark:text-[#edf5f1]">
          {title}
        </Text>
        {subtitle ? (
          <Text className="mt-1.5 text-sm leading-5 text-[#42554c] dark:text-[#b9cbc2]">{subtitle}</Text>
        ) : null}
      </View>
      {right ? <View className="pt-1">{right}</View> : null}
    </View>
  );
}

export function Card({
  title,
  subtitle,
  right,
  children,
}: {
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <View className="rounded-2xl border border-[#dce5df] bg-white p-5 web:shadow-sm dark:border-[#30443a] dark:bg-[#121c19]">
      {(title || right) && (
        <View className="mb-4 flex-row flex-wrap items-center justify-between gap-2 border-b border-[#eef2ef] pb-3 dark:border-[#24342c]">
          <View className="min-w-0 flex-1">
            {title ? (
              <Text className="text-base font-bold tracking-tight text-[#13231d] dark:text-[#edf5f1]">
                {title}
              </Text>
            ) : null}
            {subtitle ? (
              <Text className="mt-0.5 text-xs leading-4 text-[#52655b] dark:text-[#9cb0a5]">{subtitle}</Text>
            ) : null}
          </View>
          {right}
        </View>
      )}
      {children}
    </View>
  );
}

export function KpiTile({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: string;
}) {
  return (
    <View className="min-w-[170px] flex-1 overflow-hidden rounded-2xl border border-[#dce5df] bg-white web:shadow-sm web:transition-transform web:duration-150 web:hover:scale-[1.01] dark:border-[#30443a] dark:bg-[#121c19]">
      <View className="flex-row flex-1">
        <View className="w-1 bg-emerald-600 dark:bg-emerald-400" />
        <View className="flex-1 p-4">
          <View className="flex-row items-center justify-between gap-2">
            <Text className="text-xs font-semibold uppercase tracking-wider text-[#52655b] dark:text-[#9cb0a5]">
              {label}
            </Text>
            {icon ? <Text className="text-base">{icon}</Text> : null}
          </View>
          <Text className="mt-1.5 text-3xl font-bold tracking-tight text-[#13231d] dark:text-[#edf5f1]">
            {value}
          </Text>
          {hint ? <Text className="mt-1 text-xs text-[#42554c] dark:text-[#b9cbc2]">{hint}</Text> : null}
        </View>
      </View>
    </View>
  );
}
