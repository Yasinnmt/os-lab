import { Activity } from 'lucide-react';
import { Badge, type BadgeProps } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { SimulationEvent, SimulationEventType } from '@/core/scheduling/types';

export interface EventLogProps {
  events: readonly SimulationEvent[];
  latestEventIds?: ReadonlySet<string>;
}

const EVENT_BADGE_META: Record<
  SimulationEventType,
  { label: string; tone: NonNullable<BadgeProps['tone']> }
> = {
  PROCESS_ARRIVED: { label: 'Arrived', tone: 'info' },
  PROCESS_STARTED: { label: 'Started', tone: 'accent' },
  PROCESS_RESUMED: { label: 'Resumed', tone: 'accent' },
  PROCESS_PREEMPTED: { label: 'Preempted', tone: 'warning' },
  QUANTUM_EXPIRED: { label: 'Quantum Expired', tone: 'warning' },
  PROCESS_COMPLETED: { label: 'Completed', tone: 'success' },
  CONTEXT_SWITCH_STARTED: { label: 'CS Started', tone: 'neutral' },
  CONTEXT_SWITCH_COMPLETED: { label: 'CS Done', tone: 'neutral' },
  CPU_IDLE: { label: 'CPU Idle', tone: 'neutral' },
  SIMULATION_COMPLETED: { label: 'Finished', tone: 'success' },
};

export function EventLog({ events, latestEventIds }: EventLogProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <CardTitle>Simulation Event Log</CardTitle>
        </div>
        <Badge tone="neutral" className="font-mono-tabular">
          {events.length} {events.length === 1 ? 'event' : 'events'}
        </Badge>
      </CardHeader>
      <CardContent>
        {events.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] text-center py-6">
            No simulation events recorded yet.
          </p>
        ) : (
          <ol
            className="space-y-1.5 max-h-72 overflow-y-auto pr-1"
            aria-label="Chronological simulation events"
          >
            {events.map((ev) => {
              const meta = EVENT_BADGE_META[ev.type];
              const isLatest = latestEventIds?.has(ev.id) ?? false;
              return (
                <li
                  key={ev.id}
                  className={`flex items-start gap-2.5 px-2.5 py-2 rounded-[6px] text-xs border transition-colors ${
                    isLatest
                      ? 'bg-[var(--accent-soft)]/50 border-[var(--accent)]/40'
                      : 'bg-[var(--surface-elevated)]/60 border-[var(--border-subtle)]'
                  }`}
                >
                  <span className="font-mono-tabular text-[var(--text-muted)] shrink-0 w-10">
                    t={ev.time}
                  </span>
                  <Badge tone={meta.tone} className="shrink-0">
                    {meta.label}
                  </Badge>
                  {ev.pid && (
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)] shrink-0">
                      {ev.pid}
                    </span>
                  )}
                  <span className="text-[var(--text-secondary)] leading-relaxed">
                    {ev.message}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
