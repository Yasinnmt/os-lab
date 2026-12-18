import { BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { ProcessMetrics, SystemMetrics } from '@/core/scheduling/types';

export interface MetricsPanelProps {
  processMetrics: readonly ProcessMetrics[];
  systemMetrics: SystemMetrics;
}

export function MetricsPanel({ processMetrics, systemMetrics }: MetricsPanelProps) {
  const summaryCards = [
    {
      label: 'Avg Waiting Time',
      value: systemMetrics.averageWaitingTime.toFixed(2),
      unit: 'time units',
      accent: '#818CF8',
    },
    {
      label: 'Avg Turnaround',
      value: systemMetrics.averageTurnaroundTime.toFixed(2),
      unit: 'time units',
      accent: '#C084FC',
    },
    {
      label: 'Avg Response Time',
      value: systemMetrics.averageResponseTime.toFixed(2),
      unit: 'time units',
      accent: '#34D399',
    },
    {
      label: 'CPU Utilization',
      value: `${systemMetrics.cpuUtilization.toFixed(1)}%`,
      unit: `${systemMetrics.totalBusyTime}/${systemMetrics.totalDuration}u busy`,
      accent: '#22D3EE',
      progress: Math.min(100, Math.max(0, systemMetrics.cpuUtilization)),
    },
    {
      label: 'Throughput',
      value: systemMetrics.throughput.toFixed(3),
      unit: 'proc / unit',
      accent: '#38BDF8',
    },
    {
      label: 'Context Switches',
      value: String(systemMetrics.contextSwitchCount),
      unit:
        systemMetrics.totalContextSwitchTime > 0
          ? `${systemMetrics.totalContextSwitchTime}u overhead`
          : '0u overhead',
      accent: '#FBBF24',
    },
  ];

  return (
    <div className="space-y-4">
      {/* System-Level KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {summaryCards.map((item) => (
          <div
            key={item.label}
            className="p-3.5 rounded-[10px] surface-card border border-[var(--border)] flex flex-col justify-between gap-2"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] text-[var(--text-secondary)] font-medium truncate">
                {item.label}
              </p>
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: item.accent }}
                aria-hidden="true"
              />
            </div>
            <div>
              <p className="text-xl font-bold font-mono-tabular text-[var(--text-primary)] tracking-tight">
                {item.value}
              </p>
              <p className="mt-0.5 text-[11px] font-mono-tabular text-[var(--text-muted)]">
                {item.unit}
              </p>
            </div>
            {item.progress !== undefined && (
              <div className="h-1 w-full rounded-full bg-[var(--bg-primary)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${item.progress}%`,
                    backgroundColor: item.accent,
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Process-Level Metrics Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <CardTitle>Process Performance Metrics</CardTitle>
          </div>
          <span className="text-[11px] font-mono-tabular text-[var(--text-muted)]">
            TAT = CT − AT · WT = TAT − BT · RT = Start − AT
          </span>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border)]">
                  <th className="py-2 pr-3 font-semibold">PID</th>
                  <th className="py-2 px-3 font-semibold">AT</th>
                  <th className="py-2 px-3 font-semibold">BT</th>
                  <th className="py-2 px-3 font-semibold">CT</th>
                  <th className="py-2 px-3 font-semibold">TAT</th>
                  <th className="py-2 px-3 font-semibold">WT</th>
                  <th className="py-2 pl-3 font-semibold">RT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-mono-tabular text-[13px]">
                {processMetrics.map((m) => (
                  <tr
                    key={m.pid}
                    className="hover:bg-[var(--surface-hover)]/40 transition-colors"
                  >
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: m.color }}
                        />
                        <span className="font-semibold text-[var(--text-primary)]">
                          {m.pid}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-secondary)]">
                      {m.arrivalTime}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-secondary)]">
                      {m.burstTime}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-primary)]">
                      {m.completionTime}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-primary)]">
                      {m.turnaroundTime}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-primary)] font-semibold">
                      {m.waitingTime}
                    </td>
                    <td className="py-2.5 pl-3 text-[var(--text-primary)]">
                      {m.responseTime}
                    </td>
                  </tr>
                ))}
              </tbody>
              {processMetrics.length > 0 && (
                <tfoot>
                  <tr className="border-t border-[var(--border)] bg-[var(--bg-primary)]/50 font-mono-tabular text-xs text-[var(--text-secondary)]">
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)]">
                      Average
                    </td>
                    <td className="py-2.5 px-3">—</td>
                    <td className="py-2.5 px-3">—</td>
                    <td className="py-2.5 px-3">—</td>
                    <td className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">
                      {systemMetrics.averageTurnaroundTime.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">
                      {systemMetrics.averageWaitingTime.toFixed(2)}
                    </td>
                    <td className="py-2.5 pl-3 font-semibold text-[var(--text-primary)]">
                      {systemMetrics.averageResponseTime.toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
