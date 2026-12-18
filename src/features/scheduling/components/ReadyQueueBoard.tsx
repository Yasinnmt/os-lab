import { ArrowRight, Cpu, ListOrdered } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type {
  ProcessRuntimeState,
  SimulationStepSnapshot,
} from '@/core/scheduling/types';

export interface ReadyQueueBoardProps {
  snapshot: SimulationStepSnapshot;
}

const STATE_BADGE_TONE: Record<
  ProcessRuntimeState['state'],
  'neutral' | 'accent' | 'warning' | 'success'
> = {
  new: 'neutral',
  ready: 'warning',
  running: 'accent',
  completed: 'success',
};

const STATE_LABELS: Record<ProcessRuntimeState['state'], string> = {
  new: 'New',
  ready: 'Ready',
  running: 'Running',
  completed: 'Completed',
};

export function ReadyQueueBoard({ snapshot }: ReadyQueueBoardProps) {
  const processMap = new Map(snapshot.processes.map((p) => [p.pid, p]));
  const runningProc = snapshot.runningPid
    ? processMap.get(snapshot.runningPid) ?? null
    : null;

  const runningExecuted = runningProc
    ? runningProc.burstTime - runningProc.remainingTime
    : 0;
  const runningPct = runningProc
    ? Math.round((runningExecuted / runningProc.burstTime) * 100)
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Running CPU + Ready Queue Pipeline */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <CardTitle>CPU & Ready Queue</CardTitle>
          </div>
          <Badge tone="neutral" className="font-mono-tabular">
            t = {snapshot.time}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* CPU Core Slot */}
          <div>
            <p className="text-[11px] uppercase tracking-wider font-semibold text-[var(--text-muted)] mb-2">
              Active CPU Core
            </p>
            {runningProc ? (
              <div className="p-3.5 rounded-[9px] bg-[var(--bg-primary)]/90 border border-[var(--accent)]/45 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: runningProc.color }}
                    />
                    <span className="font-mono-tabular font-bold text-base text-[var(--text-primary)]">
                      {runningProc.pid}
                    </span>
                    <Badge tone="accent">Running</Badge>
                  </div>
                  <div className="text-xs font-mono-tabular text-[var(--text-secondary)]">
                    Remaining:{' '}
                    <strong className="text-[var(--text-primary)]">
                      {runningProc.remainingTime}
                    </strong>{' '}
                    / {runningProc.burstTime}
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${runningPct}%`,
                      backgroundColor: runningProc.color,
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-[9px] bg-[var(--bg-primary)]/60 border border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-xs text-[var(--text-muted)] font-mono-tabular">
                  {snapshot.isComplete ? 'All processes completed' : 'CPU Idle / Waiting'}
                </span>
                <Badge tone={snapshot.isComplete ? 'success' : 'neutral'}>
                  {snapshot.isComplete ? 'Completed' : 'Idle'}
                </Badge>
              </div>
            )}
          </div>

          {/* Ready Queue Pipeline */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <ListOrdered className="w-3.5 h-3.5" aria-hidden="true" />
                Ready Queue (Next → Back)
              </p>
              <span className="text-[11px] font-mono-tabular text-[var(--text-muted)]">
                {snapshot.readyQueue.length} queued
              </span>
            </div>

            {snapshot.readyQueue.length === 0 ? (
              <div className="p-3.5 rounded-[8px] border border-dashed border-[var(--border)] bg-[var(--bg-primary)]/40 text-xs text-[var(--text-muted)] text-center font-mono-tabular">
                Ready Queue is empty
              </div>
            ) : (
              <div
                className="flex flex-wrap items-center gap-1.5"
                aria-label="Ready Queue processes"
              >
                {snapshot.readyQueue.map((pid, idx) => {
                  const proc = processMap.get(pid);
                  if (!proc) return null;
                  return (
                    <div key={pid} className="inline-flex items-center gap-1.5">
                      <div
                        className={`px-2.5 py-2 rounded-[8px] border flex items-center gap-2 transition-colors ${
                          idx === 0
                            ? 'bg-[var(--surface-elevated)] border-[var(--accent)]/40'
                            : 'bg-[var(--bg-primary)]/70 border-[var(--border)]'
                        }`}
                      >
                        <span className="text-[10px] font-mono-tabular text-[var(--text-muted)]">
                          #{idx + 1}
                        </span>
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: proc.color }}
                        />
                        <span className="font-mono-tabular text-xs font-semibold text-[var(--text-primary)]">
                          {proc.pid}
                        </span>
                        <span className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                          {proc.remainingTime}u
                        </span>
                        {proc.responseRatio !== undefined && (
                          <span className="font-mono-tabular text-[10px] px-1.5 py-0.5 rounded bg-[var(--info)]/12 text-[var(--info)]">
                            RR {proc.responseRatio.toFixed(2)}
                          </span>
                        )}
                      </div>
                      {idx < snapshot.readyQueue.length - 1 && (
                        <ArrowRight
                          className="w-3 h-3 text-[var(--text-muted)] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Process State Board */}
      <Card>
        <CardHeader>
          <CardTitle>Process State Board</CardTitle>
          <Badge tone="neutral" className="font-mono-tabular">
            {snapshot.processes.filter((p) => p.state === 'completed').length}/
            {snapshot.processes.length} done
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-[var(--text-muted)] uppercase tracking-wider text-[10px] border-b border-[var(--border)]">
                  <th className="py-2 pr-2 font-semibold">PID</th>
                  <th className="py-2 px-2 font-semibold">State</th>
                  <th className="py-2 px-2 font-semibold">AT</th>
                  <th className="py-2 px-2 font-semibold">Progress</th>
                  <th className="py-2 pl-2 font-semibold text-right">Wait</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {snapshot.processes.map((proc) => {
                  const done = proc.burstTime - proc.remainingTime;
                  const pct = Math.round((done / proc.burstTime) * 100);
                  return (
                    <tr
                      key={proc.pid}
                      className="hover:bg-[var(--surface-hover)]/35 transition-colors"
                    >
                      <td className="py-2.5 pr-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: proc.color }}
                          />
                          <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                            {proc.pid}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-2">
                        <Badge tone={STATE_BADGE_TONE[proc.state]}>
                          {STATE_LABELS[proc.state]}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-2 font-mono-tabular text-[var(--text-secondary)]">
                        {proc.arrivalTime}
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full bg-[var(--bg-primary)] overflow-hidden border border-[var(--border-subtle)]">
                            <div
                              className="h-full rounded-full transition-all duration-200"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: proc.color,
                              }}
                            />
                          </div>
                          <span className="font-mono-tabular text-[var(--text-secondary)]">
                            {proc.remainingTime}/{proc.burstTime}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 pl-2 font-mono-tabular text-right text-[var(--text-secondary)]">
                        {proc.waitingTime}u
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
