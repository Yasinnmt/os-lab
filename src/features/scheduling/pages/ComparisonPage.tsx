import { useMemo, useState } from 'react';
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
import { GanttChart } from '@/features/scheduling/components/GanttChart';
import { MetricsPanel } from '@/features/scheduling/components/MetricsPanel';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';

export function ComparisonPage() {
  const processes = useSchedulingStore((s) => s.processes);
  const quantum = useSchedulingStore((s) => s.quantum);
  const contextSwitchOverhead = useSchedulingStore((s) => s.contextSwitchOverhead);
  const setQuantum = useSchedulingStore((s) => s.setQuantum);
  const setContextSwitchOverhead = useSchedulingStore((s) => s.setContextSwitchOverhead);

  const [selectedAlgo, setSelectedAlgo] = useState<SchedulingAlgorithmId>('FCFS');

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
          <h1 id="comparison-heading" className="text-[28px] font-bold tracking-tight">
            Algorithm Comparison
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Evaluate FCFS, SPN, HRRN, Round Robin, and SRTF side by side on the exact same process dataset.
          </p>
        </div>
        <Link to="/scheduling">
          <Button variant="secondary" size="sm">
            Edit Dataset in Lab
          </Button>
        </Link>
      </div>

      {/* Shared Configuration Bar */}
      <Card>
        <CardContent className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Active Dataset:
            </span>
            <Badge tone="neutral" className="font-mono-tabular">
              {processes.length} processes
            </Badge>
            <div className="flex flex-wrap gap-1.5">
              {processes.map((proc) => (
                <span
                  key={proc.pid}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs font-mono-tabular text-[var(--text-secondary)]"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: proc.color }}
                  />
                  {proc.pid} ({proc.arrivalTime},{proc.burstTime})
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
              RR Quantum
              <input
                type="number"
                aria-label="Comparison RR Quantum"
                min={1}
                step={1}
                value={quantum}
                onChange={(e) => setQuantum(Number(e.target.value))}
                className="w-24 h-9 px-2.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border)] text-sm font-mono-tabular text-[var(--text-primary)]"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
              Context Switch Overhead
              <input
                type="number"
                aria-label="Comparison Context Switch Overhead"
                min={0}
                step={1}
                value={contextSwitchOverhead}
                onChange={(e) => setContextSwitchOverhead(Number(e.target.value))}
                className="w-28 h-9 px-2.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border)] text-sm font-mono-tabular text-[var(--text-primary)]"
              />
            </label>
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
              <span className="text-xs text-[var(--text-muted)]">
                Best per metric highlighted in green (no single algorithm is universally optimal)
              </span>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="text-xs text-[var(--text-secondary)] border-b border-[var(--border)]">
                      <th className="py-2.5 pr-3 font-medium">Algorithm</th>
                      <th className="py-2.5 px-3 font-medium">Type</th>
                      <th className="py-2.5 px-3 font-medium">Avg WT</th>
                      <th className="py-2.5 px-3 font-medium">Avg TAT</th>
                      <th className="py-2.5 px-3 font-medium">Avg RT</th>
                      <th className="py-2.5 px-3 font-medium">CPU Util</th>
                      <th className="py-2.5 px-3 font-medium">Throughput</th>
                      <th className="py-2.5 pl-3 font-medium text-right">Switches</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] font-mono-tabular">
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
                              : 'hover:bg-[var(--surface-hover)]/50'
                          }`}
                        >
                          <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)]">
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
                          <td
                            className={`py-2.5 px-3 ${
                              isClose(sm.averageWaitingTime, bestValues.minAvgWT)
                                ? 'text-[var(--success)] font-semibold'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {sm.averageWaitingTime.toFixed(2)}
                          </td>
                          <td
                            className={`py-2.5 px-3 ${
                              isClose(sm.averageTurnaroundTime, bestValues.minAvgTAT)
                                ? 'text-[var(--success)] font-semibold'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {sm.averageTurnaroundTime.toFixed(2)}
                          </td>
                          <td
                            className={`py-2.5 px-3 ${
                              isClose(sm.averageResponseTime, bestValues.minAvgRT)
                                ? 'text-[var(--success)] font-semibold'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {sm.averageResponseTime.toFixed(2)}
                          </td>
                          <td
                            className={`py-2.5 px-3 ${
                              isClose(sm.cpuUtilization, bestValues.maxCpuUtil)
                                ? 'text-[var(--success)] font-semibold'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {sm.cpuUtilization.toFixed(1)}%
                          </td>
                          <td
                            className={`py-2.5 px-3 ${
                              isClose(sm.throughput, bestValues.maxThroughput)
                                ? 'text-[var(--success)] font-semibold'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {sm.throughput.toFixed(3)}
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
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1D2935" />
                    <XAxis
                      dataKey="algorithm"
                      stroke="#9AA9B8"
                      tick={{ fill: '#9AA9B8', fontSize: 12 }}
                    />
                    <YAxis
                      stroke="#9AA9B8"
                      tick={{ fill: '#9AA9B8', fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#18222E',
                        borderColor: '#263341',
                        borderRadius: '8px',
                        color: '#E8EEF5',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Avg WT" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Avg TAT" fill="#A78BFA" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Avg RT" fill="#34D399" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Individual Algorithm Inspector */}
          {inspectedEntry && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>
                      Individual Timeline — {ALGORITHM_METADATA[inspectedEntry.algorithm].fullName}
                    </CardTitle>
                  </div>
                  <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Select algorithm to inspect">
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
                            : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] border border-[var(--border)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {e.algorithm}
                      </button>
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  <GanttChart
                    segments={inspectedEntry.result.segments}
                    totalDuration={inspectedEntry.result.totalDuration}
                    compact
                  />
                </CardContent>
              </Card>

              <MetricsPanel
                processMetrics={inspectedEntry.processMetrics}
                systemMetrics={inspectedEntry.systemMetrics}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
}
