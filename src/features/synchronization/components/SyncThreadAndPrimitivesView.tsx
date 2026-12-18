import { AlertTriangle, ArrowRight, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { type SyncSimulationState } from '@/core/synchronization/types';

interface SyncThreadAndPrimitivesViewProps {
  state: SyncSimulationState;
}

export function SyncThreadAndPrimitivesView({ state }: SyncThreadAndPrimitivesViewProps) {
  const primitiveList = Object.values(state.primitives);

  return (
    <div className="space-y-6">
      {/* Anomaly Banners */}
      {state.anomalies.length > 0 && (
        <div className="space-y-2">
          {state.anomalies.map((anomaly) => (
            <div
              key={`${anomaly.kind}-${anomaly.step}`}
              role="alert"
              className={`p-3 rounded-[9px] border text-xs flex items-start gap-2.5 ${
                anomaly.kind === 'STARVATION_WARNING'
                  ? 'bg-[var(--warning)]/12 border-[var(--warning)]/35'
                  : 'bg-[var(--danger)]/12 border-[var(--danger)]/35'
              }`}
            >
              <AlertTriangle
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  anomaly.kind === 'STARVATION_WARNING'
                    ? 'text-[var(--warning)]'
                    : 'text-[var(--danger)]'
                }`}
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <div className="font-semibold text-[var(--text-primary)]">
                  {anomaly.kind.replace(/_/g, ' ')}
                </div>
                <p className="text-[var(--text-secondary)]">{anomaly.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Thread Instruction Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {state.threads.map((thread) => (
          <Card
            key={thread.id}
            className={
              thread.state === 'Running'
                ? 'border-[var(--accent)]/60'
                : thread.state === 'Blocked'
                  ? 'border-[var(--danger)]/45'
                  : ''
            }
          >
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: thread.color }}
                  />
                  <CardTitle className="font-mono-tabular">{thread.id}</CardTitle>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {thread.role}
                  </span>
                </div>
                <Badge
                  tone={
                    thread.state === 'Running'
                      ? 'accent'
                      : thread.state === 'Blocked'
                        ? 'danger'
                        : thread.state === 'Completed'
                          ? 'success'
                          : 'neutral'
                  }
                >
                  {thread.state}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {Object.keys(thread.registers).length > 0 && (
                <div className="flex flex-wrap gap-1.5 font-mono-tabular text-[11px]">
                  {Object.entries(thread.registers).map(([reg, val]) => (
                    <Badge key={reg} tone="info">
                      {reg} = {val}
                    </Badge>
                  ))}
                </div>
              )}

              {thread.blockedOn && (
                <div className="text-[11px] font-mono-tabular text-[var(--danger)]">
                  Blocked on: {thread.blockedOn}
                </div>
              )}

              <ol className="space-y-1 font-mono-tabular text-[11px]">
                {thread.instructions.map((instr, idx) => {
                  const isPc = idx === thread.pc && thread.state !== 'Completed';
                  const isDone = idx < thread.pc;
                  return (
                    <li
                      key={`${thread.id}-pc-${idx}`}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-[6px] ${
                        isPc
                          ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] font-semibold'
                          : isDone
                            ? 'text-[var(--text-muted)] line-through opacity-60'
                            : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <span className="w-3.5 shrink-0 flex items-center justify-center">
                        {isPc && (
                          <ArrowRight
                            className="w-3 h-3 text-[var(--accent)]"
                            aria-label="Program Counter"
                          />
                        )}
                      </span>
                      <span className="truncate">{instr.label}</span>
                    </li>
                  );
                })}
              </ol>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Semaphore / Mutex Panel + Event Trace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Semaphores &amp; Mutexes (FIFO Wait Queues)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {primitiveList.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No synchronization primitives active (unsynchronized mode).
              </p>
            ) : (
              primitiveList.map((prim) => (
                <div
                  key={prim.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs font-mono-tabular"
                >
                  <div className="flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span className="font-semibold text-[var(--text-primary)]">
                      {prim.id}
                    </span>
                    <Badge tone="neutral">{prim.kind}</Badge>
                    <Badge tone={prim.value <= 0 ? 'warning' : 'success'}>
                      val={prim.value}
                    </Badge>
                    {prim.owner && <Badge tone="info">owner: {prim.owner}</Badge>}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-[var(--text-muted)]">Queue:</span>
                    {prim.waitQueue.length === 0 ? (
                      <span className="text-[11px] text-[var(--text-muted)]">empty</span>
                    ) : (
                      prim.waitQueue.map((tid) => (
                        <Badge key={tid} tone="danger">
                          {tid}
                        </Badge>
                      ))
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Execution Event Trace ({state.events.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {state.events.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Click Play, Next, or a Manual Thread Stepper button to begin stepping.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-1 text-xs">
                {[...state.events].reverse().map((ev) => (
                  <div
                    key={ev.step}
                    className="p-2 rounded-[7px] bg-[var(--surface-elevated)]/70 border border-[var(--border-subtle)] flex items-start justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 font-mono-tabular">
                        <Badge tone="neutral">#{ev.step}</Badge>
                        <span className="font-bold text-[var(--text-primary)]">
                          {ev.threadId}
                        </span>
                        <span className="text-[var(--accent)]">{ev.instruction}</span>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {ev.detail}
                      </p>
                    </div>
                    <Badge tone={ev.mode === 'manual' ? 'info' : 'neutral'}>
                      {ev.mode}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
