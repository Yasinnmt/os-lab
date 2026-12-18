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
  { label: string; tone: NonNullable<BadgeProps['tone']>; dot: string }
> = {
  PROCESS_ARRIVED: { label: 'Arrived', tone: 'info', dot: '#38BDF8' },
  PROCESS_STARTED: { label: 'Started', tone: 'accent', dot: '#60A5FA' },
  PROCESS_RESUMED: { label: 'Resumed', tone: 'accent', dot: '#60A5FA' },
  PROCESS_PREEMPTED: { label: 'Preempted', tone: 'warning', dot: '#FBBF24' },
  QUANTUM_EXPIRED: { label: 'Quantum', tone: 'warning', dot: '#FBBF24' },
  PROCESS_COMPLETED: { label: 'Completed', tone: 'success', dot: '#34D399' },
  CONTEXT_SWITCH_STARTED: { label: 'CS Start', tone: 'neutral', dot: '#64748B' },
  CONTEXT_SWITCH_COMPLETED: { label: 'CS Done', tone: 'neutral', dot: '#64748B' },
  CPU_IDLE: { label: 'Idle', tone: 'neutral', dot: '#475569' },
  SIMULATION_COMPLETED: { label: 'Finished', tone: 'success', dot: '#34D399' },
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
          <p className="text-xs text-[var(--text-muted)] text-center py-6 font-mono-tabular">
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
                  className={`flex items-start gap-2.5 px-3 py-2 rounded-[8px] text-xs border transition-colors ${
                    isLatest
                      ? 'bg-[var(--accent-soft)]/45 border-[var(--accent)]/40'
                      : 'bg-[var(--bg-primary)]/60 border-[var(--border-subtle)] hover:border-[var(--border)]'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                    style={{ backgroundColor: meta.dot }}
                    aria-hidden="true"
                  />
                  <span className="font-mono-tabular text-[var(--text-muted)] shrink-0 w-10 pt-0.5">
                    t={ev.time}
                  </span>
                  <Badge tone={meta.tone} className="shrink-0">
                    {meta.label}
                  </Badge>
                  {ev.pid && (
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)] shrink-0 pt-0.5">
                      {ev.pid}
                    </span>
                  )}
                  <span className="text-[var(--text-secondary)] leading-relaxed pt-0.5">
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
