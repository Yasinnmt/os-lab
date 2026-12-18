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
      unit: 'units',
    },
    {
      label: 'Avg Turnaround Time',
      value: systemMetrics.averageTurnaroundTime.toFixed(2),
      unit: 'units',
    },
    {
      label: 'Avg Response Time',
      value: systemMetrics.averageResponseTime.toFixed(2),
      unit: 'units',
    },
    {
      label: 'CPU Utilization',
      value: `${systemMetrics.cpuUtilization.toFixed(1)}%`,
      unit: `${systemMetrics.totalBusyTime}/${systemMetrics.totalDuration} busy`,
    },
    {
      label: 'Throughput',
      value: systemMetrics.throughput.toFixed(3),
      unit: 'proc / unit',
    },
    {
      label: 'Context Switches',
      value: String(systemMetrics.contextSwitchCount),
      unit:
        systemMetrics.totalContextSwitchTime > 0
          ? `${systemMetrics.totalContextSwitchTime}u overhead`
          : '0u overhead',
    },
  ];

  return (
    <div className="space-y-4">
      {/* System-Level Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {summaryCards.map((item) => (
          <div
            key={item.label}
            className="p-3.5 rounded-[10px] bg-[var(--surface)] border border-[var(--border)]"
          >
            <p className="text-xs text-[var(--text-secondary)] font-medium">
              {item.label}
            </p>
            <p className="mt-1.5 text-xl font-bold font-mono-tabular text-[var(--text-primary)]">
              {item.value}
            </p>
            <p className="mt-0.5 text-[11px] font-mono-tabular text-[var(--text-muted)]">
              {item.unit}
            </p>
          </div>
        ))}
      </div>

      {/* Process-Level Metrics Table */}
      <Card>
        <CardHeader>
          <CardTitle>Process Performance Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="text-xs text-[var(--text-secondary)] border-b border-[var(--border)]">
                  <th className="py-2 pr-3 font-medium">PID</th>
                  <th className="py-2 px-3 font-medium">AT</th>
                  <th className="py-2 px-3 font-medium">BT</th>
                  <th className="py-2 px-3 font-medium">CT</th>
                  <th className="py-2 px-3 font-medium">TAT</th>
                  <th className="py-2 px-3 font-medium">WT</th>
                  <th className="py-2 pl-3 font-medium">RT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-mono-tabular">
                {processMetrics.map((m) => (
                  <tr
                    key={m.pid}
                    className="hover:bg-[var(--surface-hover)]/40 transition-colors"
                  >
                    <td className="py-2 pr-3">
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
                    <td className="py-2 px-3 text-[var(--text-secondary)]">{m.arrivalTime}</td>
                    <td className="py-2 px-3 text-[var(--text-secondary)]">{m.burstTime}</td>
                    <td className="py-2 px-3 text-[var(--text-primary)]">{m.completionTime}</td>
                    <td className="py-2 px-3 text-[var(--text-primary)]">{m.turnaroundTime}</td>
                    <td className="py-2 px-3 text-[var(--text-primary)]">{m.waitingTime}</td>
                    <td className="py-2 pl-3 text-[var(--text-primary)]">{m.responseTime}</td>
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
