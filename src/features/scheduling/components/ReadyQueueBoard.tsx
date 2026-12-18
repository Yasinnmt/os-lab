import { Cpu, ListOrdered } from 'lucide-react';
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Running CPU + Ready Queue */}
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
          {/* Running Slot */}
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">
              Currently Running
            </p>
            {runningProc ? (
              <div className="p-3 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--accent)]/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: runningProc.color }}
                  />
                  <span className="font-mono-tabular font-semibold text-sm text-[var(--text-primary)]">
                    {runningProc.pid}
                  </span>
                  <Badge tone="accent">Running</Badge>
                </div>
                <div className="text-xs font-mono-tabular text-[var(--text-secondary)]">
                  Remaining: <strong className="text-[var(--text-primary)]">{runningProc.remainingTime}</strong> / {runningProc.burstTime}
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-between">
                <span className="text-xs text-[var(--text-muted)] font-mono-tabular">
                  {snapshot.isComplete ? 'Simulation Completed' : 'CPU Idle / Waiting'}
                </span>
                <Badge tone="neutral">{snapshot.isComplete ? 'Done' : 'Idle'}</Badge>
              </div>
            )}
          </div>

          {/* Ready Queue */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                <ListOrdered className="w-3.5 h-3.5" aria-hidden="true" />
                Ready Queue (Next → Back)
              </p>
              <span className="text-xs font-mono-tabular text-[var(--text-muted)]">
                {snapshot.readyQueue.length} waiting
              </span>
            </div>

            {snapshot.readyQueue.length === 0 ? (
              <div className="p-3 rounded-[8px] border border-dashed border-[var(--border)] text-xs text-[var(--text-muted)] text-center">
                Ready Queue is empty
              </div>
            ) : (
              <div className="flex flex-wrap gap-2" aria-label="Ready Queue processes">
                {snapshot.readyQueue.map((pid, idx) => {
                  const proc = processMap.get(pid);
                  if (!proc) return null;
                  return (
                    <div
                      key={pid}
                      className="px-2.5 py-2 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border)] flex items-center gap-2"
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
                        rem:{proc.remainingTime}
                      </span>
                      {proc.responseRatio !== undefined && (
                        <span className="font-mono-tabular text-[11px] text-[var(--info)]">
                          RR:{proc.responseRatio.toFixed(2)}
                        </span>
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
                <tr className="text-[var(--text-secondary)] border-b border-[var(--border)]">
                  <th className="py-2 pr-2 font-medium">PID</th>
                  <th className="py-2 px-2 font-medium">State</th>
                  <th className="py-2 px-2 font-medium">AT</th>
                  <th className="py-2 px-2 font-medium">Remaining</th>
                  <th className="py-2 pl-2 font-medium text-right">Wait</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {snapshot.processes.map((proc) => (
                  <tr key={proc.pid}>
                    <td className="py-2 pr-2">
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
                    <td className="py-2 px-2">
                      <Badge tone={STATE_BADGE_TONE[proc.state]}>
                        {STATE_LABELS[proc.state]}
                      </Badge>
                    </td>
                    <td className="py-2 px-2 font-mono-tabular text-[var(--text-secondary)]">
                      {proc.arrivalTime}
                    </td>
                    <td className="py-2 px-2 font-mono-tabular text-[var(--text-primary)]">
                      {proc.remainingTime} / {proc.burstTime}
                    </td>
                    <td className="py-2 pl-2 font-mono-tabular text-right text-[var(--text-secondary)]">
                      {proc.waitingTime}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
