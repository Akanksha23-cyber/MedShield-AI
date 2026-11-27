import { wardRooms } from '../content';
import { Icon } from '../Icon';

export function DashboardPreview() {
  const reading = wardRooms[0];

  return (
    <div className="flex flex-wrap items-center gap-3.5 rounded-xl border border-border bg-surface p-4 text-ink shadow-lg sm:w-max">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-on-accent">
        <Icon name="activity" />
      </span>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold leading-tight">Ward 4B · Live Telemetry</p>
          <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold text-on-accent">
            NEWS2 0
          </span>
        </div>
        <p className="mt-1 text-xs leading-tight text-secondary">
          Room {reading.room} · Dual-Lock Active
        </p>
      </div>
      <div className="ml-auto flex items-center gap-3 border-l border-border pl-3.5 text-right">
        <div>
          <p className="whitespace-nowrap text-sm font-semibold tabular-nums">{reading.pulse}</p>
          <p className="whitespace-nowrap text-[11px] leading-tight text-secondary">SpO₂ 96%</p>
        </div>
        <div className="hidden sm:block">
          <p className="whitespace-nowrap text-xs font-semibold text-primary">Demo data</p>
          <p className="whitespace-nowrap text-[11px] leading-tight text-secondary">Synthetic</p>
        </div>
      </div>
    </div>
  );
}
