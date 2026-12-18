import { useMemo, useState } from 'react';
import { Columns2, LayoutList, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { compareAllAlgorithms } from '@/core/scheduling/engine/compare';
import {
  ALGORITHM_METADATA,
  type SchedulingAlgorithmId,
} from '@/core/scheduling/types';
import { validateProcessDataset } from '@/core/validation';
import { PRESET_SCENARIOS } from '@/data/presets/scenarios';
import { GanttChart } from '@/features/scheduling/components/GanttChart';
import { MetricsPanel } from '@/features/scheduling/components/MetricsPanel';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';

export function ComparisonPage() {
  const processes = useSchedulingStore((s) => s.processes);
  const quantum = useSchedulingStore((s) => s.quantum);
  const contextSwitchOverhead = useSchedulingStore((s) => s.contextSwitchOverhead);
  const activeScenarioName = useSchedulingStore((s) => s.activeScenarioName);
  const setQuantum = useSchedulingStore((s) => s.setQuantum);
  const setContextSwitchOverhead = useSchedulingStore((s) => s.setContextSwitchOverhead);
  const loadScenario = useSchedulingStore((s) => s.loadScenario);

  const [selectedAlgo, setSelectedAlgo] = useState<SchedulingAlgorithmId>('FCFS');
  const [timelineView, setTimelineView] = useState<'single' | 'stacked'>('single');

  const datasetValidation = useMemo(
    () => validateProcessDataset(processes),
    [processes]
  );

  const validConfig =
    Number.isInteger(quantum) &&
    quantum >= 1 &&
    Number.isInteger(contextSwitchOverhead) &&
    contextSwitchOverhead >= 0;

  const entries = useMemo(() => {
    if (!datasetValidation.valid || !validConfig) return null;
    return compareAllAlgorithms(processes, { quantum, contextSwitchOverhead });
  }, [processes, quantum, contextSwitchOverhead, datasetValidation.valid, validConfig]);

  const bestValues = useMemo(() => {
    if (!entries || entries.length === 0) return null;
    return {
      minAvgWT: Math.min(...entries.map((e) => e.systemMetrics.averageWaitingTime)),
      minAvgTAT: Math.min(...entries.map((e) => e.systemMetrics.averageTurnaroundTime)),
      minAvgRT: Math.min(...entries.map((e) => e.systemMetrics.averageResponseTime)),
      maxCpuUtil: Math.max(...entries.map((e) => e.systemMetrics.cpuUtilization)),
      maxThroughput: Math.max(...entries.map((e) => e.systemMetrics.throughput)),
    };
  }, [entries]);

  const maxTotalDuration = useMemo(() => {
    if (!entries || entries.length === 0) return 1;
    return Math.max(...entries.map((e) => e.result.totalDuration), 1);
  }, [entries]);

  const chartData = useMemo(() => {
    if (!entries) return [];
    return entries.map((e) => ({
      algorithm: e.algorithm,
      'Avg WT': Number(e.systemMetrics.averageWaitingTime.toFixed(2)),
      'Avg TAT': Number(e.systemMetrics.averageTurnaroundTime.toFixed(2)),
      'Avg RT': Number(e.systemMetrics.averageResponseTime.toFixed(2)),
    }));
  }, [entries]);

  const inspectedEntry = useMemo(
    () => entries?.find((e) => e.algorithm === selectedAlgo) ?? entries?.[0] ?? null,
    [entries, selectedAlgo]
  );

  const isClose = (a: number, b: number) => Math.abs(a - b) < 1e-6;

  return (
    <section aria-labelledby="comparison-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="comparison-heading" className="text-[28px] font-bold tracking-[-0.025em] text-gradient-hero">
            Algorithm Comparison
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Benchmark FCFS, SPN, HRRN, Round Robin, and SRTF side by side on an identical process workload.
          </p>
        </div>
        <Link to="/scheduling">
          <Button variant="secondary" size="sm">
            Edit Dataset in Lab
          </Button>
        </Link>
      </div>

      {/* Shared Configuration & Quick Preset Switcher */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <CardTitle>Benchmark Configuration</CardTitle>
          </div>
          <Badge tone="neutral" className="font-mono-tabular">
            {processes.length} processes
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Quick Preset Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[var(--text-muted)] mr-1">
              Quick Preset:
            </span>
            {PRESET_SCENARIOS.map((preset) => {
              const isActive = activeScenarioName === preset.name;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => loadScenario(preset)}
                  className={`px-2.5 py-1 rounded-[6px] text-xs transition-colors cursor-pointer border ${
                    isActive
                      ? 'bg-[var(--accent-soft)]/80 border-[var(--accent)]/50 text-[var(--accent)] font-medium'
                      : 'bg-[var(--bg-primary)]/60 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-3 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap gap-1.5">
              {processes.map((proc) => (
                <span
                  key={proc.pid}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-[6px] bg-[var(--bg-primary)]/80 border border-[var(--border-subtle)] text-xs font-mono-tabular text-[var(--text-secondary)]"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: proc.color }}
                  />
                  <strong className="text-[var(--text-primary)]">{proc.pid}</strong>
                  <span className="text-[var(--text-muted)]">
                    AT:{proc.arrivalTime} BT:{proc.burstTime}
                  </span>
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1 text-[11px] font-medium text-[var(--text-secondary)]">
                RR Quantum
                <input
                  type="number"
                  aria-label="Comparison RR Quantum"
                  min={1}
                  step={1}
                  value={quantum}
                  onChange={(e) => setQuantum(Number(e.target.value))}
                  className="w-24 h-8 px-2.5 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-medium text-[var(--text-secondary)]">
                Context Switch Overhead
                <input
                  type="number"
                  aria-label="Comparison Context Switch Overhead"
                  min={0}
                  step={1}
                  value={contextSwitchOverhead}
                  onChange={(e) => setContextSwitchOverhead(Number(e.target.value))}
                  className="w-28 h-8 px-2.5 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)]"
                />
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {!entries || !bestValues ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-sm text-[var(--danger)]">
              Please ensure the dataset has at least one valid process and valid positive Quantum / non-negative Context Switch Overhead.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Comparison Summary Table */}
          <Card>
            <CardHeader>
              <CardTitle>System Metrics Comparison</CardTitle>
              <span className="text-[11px] text-[var(--text-muted)]">
                Best per metric highlighted — click any row to inspect
              </span>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border)]">
                      <th className="py-2.5 pr-3 font-semibold">Algorithm</th>
                      <th className="py-2.5 px-3 font-semibold">Type</th>
                      <th className="py-2.5 px-3 font-semibold">Avg WT</th>
                      <th className="py-2.5 px-3 font-semibold">Avg TAT</th>
                      <th className="py-2.5 px-3 font-semibold">Avg RT</th>
                      <th className="py-2.5 px-3 font-semibold">CPU Util</th>
                      <th className="py-2.5 px-3 font-semibold">Throughput</th>
                      <th className="py-2.5 pl-3 font-semibold text-right">Switches</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] font-mono-tabular text-[13px]">
                    {entries.map((entry) => {
                      const sm = entry.systemMetrics;
                      const meta = ALGORITHM_METADATA[entry.algorithm];
                      return (
                        <tr
                          key={entry.algorithm}
                          onClick={() => setSelectedAlgo(entry.algorithm)}
                          className={`cursor-pointer transition-colors ${
                            selectedAlgo === entry.algorithm
                              ? 'bg-[var(--accent-soft)]/35'
                              : 'hover:bg-[var(--surface-hover)]/45'
                          }`}
                        >
                          <td className="py-2.5 pr-3 font-bold text-[var(--text-primary)]">
                            {entry.algorithm}
                          </td>
                          <td className="py-2.5 px-3 font-sans">
                            <Badge
                              tone={
                                meta.classification === 'preemptive'
                                  ? 'warning'
                                  : 'info'
                              }
                            >
                              {meta.classification === 'preemptive'
                                ? 'Preemptive'
                                : 'Non-Preemptive'}
                            </Badge>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={
                                isClose(sm.averageWaitingTime, bestValues.minAvgWT)
                                  ? 'px-2 py-0.5 rounded bg-[var(--success)]/15 text-[var(--success)] font-semibold'
                                  : 'text-[var(--text-primary)]'
                              }
                            >
                              {sm.averageWaitingTime.toFixed(2)}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={
                                isClose(sm.averageTurnaroundTime, bestValues.minAvgTAT)
                                  ? 'px-2 py-0.5 rounded bg-[var(--success)]/15 text-[var(--success)] font-semibold'
                                  : 'text-[var(--text-primary)]'
                              }
                            >
                              {sm.averageTurnaroundTime.toFixed(2)}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={
                                isClose(sm.averageResponseTime, bestValues.minAvgRT)
                                  ? 'px-2 py-0.5 rounded bg-[var(--success)]/15 text-[var(--success)] font-semibold'
                                  : 'text-[var(--text-primary)]'
                              }
                            >
                              {sm.averageResponseTime.toFixed(2)}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={
                                isClose(sm.cpuUtilization, bestValues.maxCpuUtil)
                                  ? 'px-2 py-0.5 rounded bg-[var(--success)]/15 text-[var(--success)] font-semibold'
                                  : 'text-[var(--text-primary)]'
                              }
                            >
                              {sm.cpuUtilization.toFixed(1)}%
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={
                                isClose(sm.throughput, bestValues.maxThroughput)
                                  ? 'px-2 py-0.5 rounded bg-[var(--success)]/15 text-[var(--success)] font-semibold'
                                  : 'text-[var(--text-primary)]'
                              }
                            >
                              {sm.throughput.toFixed(3)}
                            </span>
                          </td>
                          <td className="py-2.5 pl-3 text-right text-[var(--text-secondary)]">
                            {sm.contextSwitchCount}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Recharts Bar Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Average Timing Metrics (Lower is Faster)</CardTitle>
              <span className="text-[11px] text-[var(--text-muted)] font-mono-tabular">
                WT · TAT · RT (time units)
              </span>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis
                      dataKey="algorithm"
                      stroke="var(--chart-axis)"
                      tick={{ fill: 'var(--chart-tick)', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                    />
                    <YAxis
                      stroke="var(--chart-axis)"
                      tick={{ fill: 'var(--chart-tick)', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(129, 140, 248, 0.1)' }}
                      contentStyle={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border-strong)',
                        borderRadius: '10px',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                        fontFamily: 'JetBrains Mono, monospace',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Avg WT" fill="#818CF8" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="Avg TAT" fill="#22D3EE" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="Avg RT" fill="#34D399" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Timeline Inspector: Single Focus vs Stacked All-5 Aligned */}
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>
                  {timelineView === 'stacked'
                    ? 'Aligned Timelines — All 5 Algorithms'
                    : `Individual Timeline — ${ALGORITHM_METADATA[inspectedEntry?.algorithm ?? 'FCFS'].fullName}`}
                </CardTitle>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] p-0.5">
                  <button
                    type="button"
                    onClick={() => setTimelineView('single')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-[5px] text-xs cursor-pointer transition-colors ${
                      timelineView === 'single'
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimelineView('stacked')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-[5px] text-xs cursor-pointer transition-colors ${
                      timelineView === 'stacked'
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
                    All 5 Stacked
                  </button>
                </div>

                {timelineView === 'single' && (
                  <div
                    className="flex flex-wrap gap-1"
                    role="tablist"
                    aria-label="Select algorithm to inspect"
                  >
                    {entries.map((e) => (
                      <button
                        key={e.algorithm}
                        type="button"
                        role="tab"
                        aria-selected={selectedAlgo === e.algorithm}
                        onClick={() => setSelectedAlgo(e.algorithm)}
                        className={`px-2.5 py-1 rounded-[6px] text-xs font-mono-tabular font-medium transition-colors cursor-pointer ${
                          selectedAlgo === e.algorithm
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40'
                            : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {e.algorithm}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              {timelineView === 'stacked' ? (
                <div className="space-y-4">
                  {entries.map((entry) => (
                    <div key={entry.algorithm} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                          {entry.algorithm}{' '}
                          <span className="font-sans font-normal text-[var(--text-muted)]">
                            — {ALGORITHM_METADATA[entry.algorithm].fullName}
                          </span>
                        </span>
                        <span className="font-mono-tabular text-[var(--text-secondary)]">
                          Avg WT: {entry.systemMetrics.averageWaitingTime.toFixed(2)} · Span:{' '}
                          {entry.result.totalDuration}u
                        </span>
                      </div>
                      <GanttChart
                        segments={entry.result.segments}
                        totalDuration={maxTotalDuration}
                        compact
                      />
                    </div>
                  ))}
                </div>
              ) : (
                inspectedEntry && (
                  <GanttChart
                    segments={inspectedEntry.result.segments}
                    totalDuration={inspectedEntry.result.totalDuration}
                    compact
                  />
                )
              )}
            </CardContent>
          </Card>

          {timelineView === 'single' && inspectedEntry && (
            <MetricsPanel
              processMetrics={inspectedEntry.processMetrics}
              systemMetrics={inspectedEntry.systemMetrics}
            />
          )}
        </>
      )}
    </section>
  );
}
