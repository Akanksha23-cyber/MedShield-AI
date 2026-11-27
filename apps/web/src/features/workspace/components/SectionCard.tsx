import React from 'react';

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
    <div className="flex flex-wrap items-start justify-between gap-3 pb-1">
      <div className="min-w-0 flex-1">
        <div className="mb-2 h-1 w-10 rounded-full bg-emerald-600 dark:bg-emerald-400" />
        <h1 className="text-2xl font-bold tracking-tight text-[#13231d] sm:text-3xl dark:text-[#edf5f1]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1.5 text-sm leading-5 text-[#42554c] dark:text-[#b9cbc2]">{subtitle}</p>
        ) : null}
      </div>
      {right ? <div className="pt-1">{right}</div> : null}
    </div>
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
    <div className="rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm dark:border-[#30443a] dark:bg-[#121c19]">
      {(title || right) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#eef2ef] pb-3 dark:border-[#24342c]">
          <div className="min-w-0 flex-1">
            {title ? (
              <h2 className="text-base font-bold tracking-tight text-[#13231d] dark:text-[#edf5f1]">
                {title}
              </h2>
            ) : null}
            {subtitle ? (
              <p className="mt-0.5 text-xs leading-4 text-[#52655b] dark:text-[#9cb0a5]">{subtitle}</p>
            ) : null}
          </div>
          {right}
        </div>
      )}
      {children}
    </div>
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
    <div className="flex min-w-[170px] flex-1 overflow-hidden rounded-2xl border border-[#dce5df] bg-white shadow-sm transition-transform duration-150 hover:scale-[1.01] dark:border-[#30443a] dark:bg-[#121c19]">
      <div className="w-1 bg-emerald-600 dark:bg-emerald-400" />
      <div className="flex-1 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#52655b] dark:text-[#9cb0a5]">
            {label}
          </span>
          {icon ? <span className="text-base">{icon}</span> : null}
        </div>
        <div className="mt-1.5 text-3xl font-bold tracking-tight text-[#13231d] dark:text-[#edf5f1]">
          {value}
        </div>
        {hint ? <div className="mt-1 text-xs text-[#42554c] dark:text-[#b9cbc2]">{hint}</div> : null}
      </div>
    </div>
  );
}
