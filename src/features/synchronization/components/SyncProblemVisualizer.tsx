import { useRef } from 'react';
import { BookOpen, Download, Image as ImageIcon, PenLine } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { exportSvgElementToPng } from '@/core/export/svgPng';
import { exportSyncTraceCsv } from '@/core/export/syncExport';
import { type SyncSimulationState } from '@/core/synchronization/types';

interface SyncProblemVisualizerProps {
  state: SyncSimulationState;
}

const PHIL_STATE_COLORS: Record<string, string> = {
  Thinking: '#818CF8',
  Hungry: '#FBBF24',
  Eating: '#34D399',
  Blocked: '#FB7185',
};

export function SyncProblemVisualizer({ state }: SyncProblemVisualizerProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const hasSvg =
    state.problemId === 'PRODUCER_CONSUMER' || state.problemId === 'DINING_PHILOSOPHERS';

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>
            {state.problemId === 'RACE_CONDITION' && 'Shared Counter & Register State'}
            {state.problemId === 'PRODUCER_CONSUMER' && 'Bounded Circular Buffer (SVG)'}
            {state.problemId === 'READERS_WRITERS' && 'Shared Document Access State'}
            {state.problemId === 'DINING_PHILOSOPHERS' && 'Dining Philosophers Table (SVG)'}
          </CardTitle>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => exportSyncTraceCsv(state)}
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              CSV Trace
            </Button>
            {hasSvg && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  if (svgRef.current) {
                    void exportSvgElementToPng(
                      svgRef.current,
                      `sync-${state.problemId.toLowerCase()}`
                    );
                  }
                }}
              >
                <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                PNG
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* 1. Race Condition Visual */}
        {state.problemId === 'RACE_CONDITION' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono-tabular">
            <div className="p-4 rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--border)] flex flex-col items-center justify-center gap-1.5">
              <span className="text-[11px] text-[var(--text-muted)] font-sans">
                Shared Memory: counter
              </span>
              <span className="text-3xl font-bold text-[var(--accent)]">
                {state.shared.counter ?? 0}
              </span>
              {state.isComplete && state.expectedFinalCounter !== undefined && (
                <Badge
                  tone={
                    state.shared.counter === state.expectedFinalCounter
                      ? 'success'
                      : 'danger'
                  }
                >
                  Expected: {state.expectedFinalCounter} ·{' '}
                  {state.shared.counter === state.expectedFinalCounter
                    ? 'Exact Match'
                    : 'Lost Update!'}
                </Badge>
              )}
            </div>

            {state.threads.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-[10px] bg-[var(--surface-elevated)]/60 border border-[var(--border-subtle)] flex flex-col items-center justify-center gap-1.5"
              >
                <div className="flex items-center gap-1.5 text-xs">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: t.color }}
                  />
                  <span className="font-bold text-[var(--text-primary)]">
                    {t.id} Local Register (R1)
                  </span>
                </div>
                <span className="text-2xl font-bold text-[var(--text-primary)]">
                  {t.registers.R1 ?? 0}
                </span>
                <Badge tone={t.inCriticalSection ? 'warning' : 'neutral'}>
                  {t.inCriticalSection ? 'Inside Critical Section' : t.state}
                </Badge>
              </div>
            ))}
          </div>
        )}

        {/* 2. Producer-Consumer Circular Buffer SVG */}
        {state.problemId === 'PRODUCER_CONSUMER' && state.buffer && (
          <div className="flex flex-col items-center gap-3">
            <svg
              ref={svgRef}
              viewBox="0 0 540 240"
              width={540}
              height={240}
              role="img"
              aria-label={`Producer-Consumer Circular Buffer of capacity ${state.buffer.capacity}`}
              className="w-full max-w-[540px] h-auto"
            >
              <circle
                cx={270}
                cy={120}
                r={76}
                fill="none"
                stroke="var(--svg-border)"
                strokeWidth={2}
                strokeDasharray="4 4"
              />
              <text
                x={270}
                y={114}
                textAnchor="middle"
                fill="var(--svg-text-primary)"
                fontSize={14}
                fontWeight={700}
                fontFamily="JetBrains Mono, monospace"
              >
                {state.buffer.count} / {state.buffer.capacity}
              </text>
              <text
                x={270}
                y={132}
                textAnchor="middle"
                fill="var(--svg-text-secondary)"
                fontSize={10}
                fontFamily="Inter, sans-serif"
              >
                Items Buffered
              </text>

              {state.buffer.slots.map((item, idx) => {
                const angle = (idx / state.buffer!.capacity) * Math.PI * 2 - Math.PI / 2;
                const cx = 270 + Math.cos(angle) * 76;
                const cy = 120 + Math.sin(angle) * 76;
                const isIn = idx === state.buffer!.inPtr;
                const isOut = idx === state.buffer!.outPtr;

                return (
                  <g key={idx}>
                    <rect
                      x={cx - 26}
                      y={cy - 18}
                      width={52}
                      height={36}
                      rx={8}
                      fill={item ? 'var(--accent-soft)' : 'var(--svg-node-fill)'}
                      stroke={item ? 'var(--accent)' : 'var(--svg-border)'}
                      strokeWidth={isIn || isOut ? 2.5 : 1.5}
                    />
                    <text
                      x={cx}
                      y={cy - 3}
                      textAnchor="middle"
                      fill="var(--svg-text-secondary)"
                      fontSize={9}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      [{idx}]
                    </text>
                    <text
                      x={cx}
                      y={cy + 11}
                      textAnchor="middle"
                      fill={item ? 'var(--svg-text-primary)' : 'var(--svg-text-muted)'}
                      fontSize={11}
                      fontWeight={700}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {item ?? 'empty'}
                    </text>
                    {(isIn || isOut) && (
                      <text
                        x={cx}
                        y={cy - 24}
                        textAnchor="middle"
                        fill={
                          isIn && isOut
                            ? 'var(--accent-secondary)'
                            : isIn
                              ? 'var(--success)'
                              : 'var(--warning)'
                        }
                        fontSize={9}
                        fontWeight={700}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {isIn && isOut ? 'IN/OUT' : isIn ? 'IN' : 'OUT'}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        {/* 3. Readers-Writers Shared Document Visual */}
        {state.problemId === 'READERS_WRITERS' && state.rwResource && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--border)] space-y-2">
              <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                <BookOpen className="w-4 h-4 text-[var(--accent)]" />
                Active Readers (readCount = {state.shared.readCount ?? 0})
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono-tabular">
                {state.rwResource.activeReaders.length > 0 ? (
                  state.rwResource.activeReaders.map((id) => (
                    <Badge key={id} tone="info">
                      {id} Reading
                    </Badge>
                  ))
                ) : (
                  <span className="text-[var(--text-muted)]">No active readers</span>
                )}
              </div>
            </div>

            <div className="p-4 rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--border)] space-y-2">
              <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                <PenLine className="w-4 h-4 text-[var(--warning)]" />
                Exclusive Writer Lock
              </div>
              <div className="font-mono-tabular">
                {state.rwResource.activeWriter ? (
                  <Badge tone="warning">
                    {state.rwResource.activeWriter} Writing Exclusively
                  </Badge>
                ) : (
                  <span className="text-[var(--text-muted)]">No active writer</span>
                )}
              </div>
            </div>

            <div className="p-4 rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--border)] space-y-2">
              <div className="font-semibold text-[var(--text-primary)]">
                Waiting Writers &amp; Completions
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono-tabular">
                {state.rwResource.waitingWriters.length > 0 ? (
                  state.rwResource.waitingWriters.map((id) => (
                    <Badge key={id} tone="danger">
                      {id} Waiting
                    </Badge>
                  ))
                ) : (
                  <span className="text-[var(--text-muted)]">None waiting</span>
                )}
              </div>
              <div className="text-[11px] font-mono-tabular text-[var(--text-muted)]">
                Reads done: {state.rwResource.readCompletions} · Writes done:{' '}
                {state.rwResource.writeCompletions}
              </div>
            </div>
          </div>
        )}

        {/* 4. Dining Philosophers Circular Table SVG */}
        {state.problemId === 'DINING_PHILOSOPHERS' && state.diningTable && (
          <div className="flex flex-col items-center gap-3">
            <svg
              ref={svgRef}
              viewBox="0 0 540 280"
              width={540}
              height={280}
              role="img"
              aria-label={`Dining Philosophers Circular Table with ${state.diningTable.philosopherCount} philosophers`}
              className="w-full max-w-[540px] h-auto"
            >
              {/* Table */}
              <circle
                cx={270}
                cy={140}
                r={70}
                fill="var(--svg-table-fill)"
                stroke={state.isDeadlocked ? 'var(--danger)' : 'var(--svg-border)'}
                strokeWidth={state.isDeadlocked ? 3 : 2}
              />
              <text
                x={270}
                y={137}
                textAnchor="middle"
                fill={state.isDeadlocked ? 'var(--danger)' : 'var(--svg-text-secondary)'}
                fontSize={12}
                fontWeight={700}
                fontFamily="JetBrains Mono, monospace"
              >
                {state.isDeadlocked ? 'DEADLOCK' : 'DINING TABLE'}
              </text>
              <text
                x={270}
                y={153}
                textAnchor="middle"
                fill="var(--svg-text-muted)"
                fontSize={10}
                fontFamily="JetBrains Mono, monospace"
              >
                N = {state.diningTable.philosopherCount}
              </text>

              {/* Forks between philosophers + Ownership Connector Lines */}
              {state.diningTable.forkOwners.map((owner, fIdx) => {
                const n = state.diningTable!.philosopherCount;
                const fAngle = ((fIdx - 0.5) / n) * Math.PI * 2 - Math.PI / 2;
                const fx = 270 + Math.cos(fAngle) * 56;
                const fy = 140 + Math.sin(fAngle) * 56;

                const ownerIdx = owner
                  ? state.threads.findIndex((t) => t.id === owner)
                  : -1;
                const ownerAngle =
                  ownerIdx >= 0 ? (ownerIdx / n) * Math.PI * 2 - Math.PI / 2 : 0;
                const ox = 270 + Math.cos(ownerAngle) * 86;
                const oy = 140 + Math.sin(ownerAngle) * 86;

                return (
                  <g key={`fork-${fIdx}`}>
                    {ownerIdx >= 0 && (
                      <line
                        x1={fx}
                        y1={fy}
                        x2={ox}
                        y2={oy}
                        stroke={state.isDeadlocked ? 'var(--danger)' : 'var(--accent-secondary)'}
                        strokeWidth={2}
                        strokeDasharray={state.isDeadlocked ? '4 3' : undefined}
                      />
                    )}
                    <rect
                      x={fx - 18}
                      y={fy - 10}
                      width={36}
                      height={20}
                      rx={5}
                      fill={owner ? 'var(--accent-soft)' : 'var(--svg-node-fill)'}
                      stroke={owner ? 'var(--accent-secondary)' : 'var(--svg-border)'}
                      strokeWidth={1.5}
                    />
                    <text
                      x={fx}
                      y={fy + 3}
                      textAnchor="middle"
                      fill={owner ? 'var(--accent-secondary)' : 'var(--svg-text-secondary)'}
                      fontSize={9}
                      fontWeight={700}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      F{fIdx}:{owner ? owner.replace('Ph', '') : '·'}
                    </text>
                  </g>
                );
              })}

              {/* Philosopher Nodes */}
              {state.threads.map((ph, idx) => {
                const n = state.diningTable!.philosopherCount;
                const angle = (idx / n) * Math.PI * 2 - Math.PI / 2;
                const px = 270 + Math.cos(angle) * 108;
                const py = 140 + Math.sin(angle) * 108;
                const pState = ph.philosopherState ?? 'Thinking';
                const stroke = PHIL_STATE_COLORS[pState] ?? '#818CF8';
                const showHalo = pState === 'Eating' || pState === 'Blocked';

                return (
                  <g key={ph.id}>
                    {showHalo && (
                      <circle
                        cx={px}
                        cy={py}
                        r={29}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                        className="animate-soft-pulse"
                      />
                    )}
                    <circle
                      cx={px}
                      cy={py}
                      r={24}
                      fill="var(--svg-node-fill)"
                      stroke={stroke}
                      strokeWidth={2.5}
                    />
                    <text
                      x={px}
                      y={py - 2}
                      textAnchor="middle"
                      fill="var(--svg-text-primary)"
                      fontSize={11}
                      fontWeight={700}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {ph.id}
                    </text>
                    <text
                      x={px}
                      y={py + 11}
                      textAnchor="middle"
                      fill={stroke}
                      fontSize={8.5}
                      fontWeight={600}
                      fontFamily="Inter, sans-serif"
                    >
                      {pState}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
