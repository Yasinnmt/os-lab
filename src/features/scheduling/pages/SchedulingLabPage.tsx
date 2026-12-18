import { useMemo, useRef, useState } from 'react';
import { Download, Image as ImageIcon } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { downloadCsvFile } from '@/core/export/csv';
import { exportGanttChartPng } from '@/core/export/png';
import { calculateProcessMetrics, calculateSystemMetrics } from '@/core/metrics';
import { getSnapshotAt } from '@/core/scheduling/engine';
import { ALGORITHM_METADATA } from '@/core/scheduling/types';
import { AlgorithmSelector } from '@/features/scheduling/components/AlgorithmSelector';
import { EventLog } from '@/features/scheduling/components/EventLog';
import { GanttChart } from '@/features/scheduling/components/GanttChart';
import { MetricsPanel } from '@/features/scheduling/components/MetricsPanel';
import { ProcessTable } from '@/features/scheduling/components/ProcessTable';
import { ReadyQueueBoard } from '@/features/scheduling/components/ReadyQueueBoard';
import { SimulationControls } from '@/features/scheduling/components/SimulationControls';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';

export function SchedulingLabPage() {
  const simulationResult = useSchedulingStore((s) => s.simulationResult);
  const currentStepIndex = useSchedulingStore((s) => s.currentStepIndex);
  const mode = useSchedulingStore((s) => s.mode);

  const ganttSvgRef = useRef<SVGSVGElement | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const currentSnapshot = useMemo(() => {
    if (!simulationResult) return null;
    return getSnapshotAt(simulationResult, currentStepIndex);
  }, [simulationResult, currentStepIndex]);

  const metrics = useMemo(() => {
    if (!simulationResult) return null;
    const processMetrics = calculateProcessMetrics(simulationResult);
    const systemMetrics = calculateSystemMetrics(simulationResult, processMetrics);
    return { processMetrics, systemMetrics };
  }, [simulationResult]);

  const latestEventIds = useMemo(
    () => new Set(currentSnapshot?.latestEvents.map((e) => e.id) ?? []),
    [currentSnapshot]
  );

  const handleExportCsv = () => {
    if (!simulationResult) return;
    const filename = downloadCsvFile(simulationResult);
    setExportStatus(`Exported ${filename}`);
  };

  const handleExportPng = async () => {
    if (!simulationResult || !ganttSvgRef.current) return;
    try {
      const filename = await exportGanttChartPng(
        ganttSvgRef.current,
        simulationResult.algorithm
      );
      setExportStatus(`Exported ${filename}`);
    } catch (err) {
      setExportStatus(
        err instanceof Error ? err.message : 'Failed to export Gantt Chart PNG.'
      );
    }
  };

  return (
    <section aria-labelledby="lab-heading" className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="lab-heading" className="text-[28px] font-bold tracking-tight">
            CPU Scheduling Lab
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Create or edit processes, choose a scheduling policy, and inspect full or step-by-step execution.
          </p>
        </div>

        {simulationResult && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleExportCsv}>
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export CSV
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportPng}>
              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
              Export Gantt PNG
            </Button>
          </div>
        )}
      </div>

      {exportStatus && (
        <p
          role="status"
          className="text-xs text-[var(--success)] bg-[var(--success)]/10 border border-[var(--success)]/25 rounded-[6px] px-3 py-2"
        >
          {exportStatus}
        </p>
      )}

      {/* Configuration Section */}
      <div className="space-y-4">
        <AlgorithmSelector />
        <ProcessTable />
      </div>

      {/* Visualization & Analysis Section */}
      {simulationResult && currentSnapshot && metrics ? (
        <div className="space-y-4">
          {/* Gantt Chart */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle>
                  Gantt Chart — {ALGORITHM_METADATA[simulationResult.algorithm].fullName}
                </CardTitle>
                <Badge tone="accent" className="font-mono-tabular">
                  {simulationResult.algorithm}
                </Badge>
                {simulationResult.algorithm === 'RR' && (
                  <Badge tone="neutral" className="font-mono-tabular">
                    Q = {simulationResult.config.quantum}
                  </Badge>
                )}
                {simulationResult.config.contextSwitchOverhead > 0 && (
                  <Badge tone="warning" className="font-mono-tabular">
                    CS = {simulationResult.config.contextSwitchOverhead}
                  </Badge>
                )}
              </div>
              <Badge tone="neutral" className="font-mono-tabular">
                Total: {simulationResult.totalDuration}u
              </Badge>
            </CardHeader>
            <CardContent>
              <GanttChart
                svgRef={ganttSvgRef}
                segments={currentSnapshot.segments}
                totalDuration={simulationResult.totalDuration}
                currentTime={currentSnapshot.time}
                highlightLastSegment={mode === 'step' && !currentSnapshot.isComplete}
              />
            </CardContent>
          </Card>

          {/* Step-by-Step Controls & Decision Explanation */}
          <SimulationControls snapshot={currentSnapshot} />

          {/* Ready Queue & Process State Board */}
          <ReadyQueueBoard snapshot={currentSnapshot} />

          {/* Event Log */}
          <EventLog
            events={currentSnapshot.events}
            latestEventIds={latestEventIds}
          />

          {/* Performance Metrics */}
          <MetricsPanel
            processMetrics={metrics.processMetrics}
            systemMetrics={metrics.systemMetrics}
          />
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Ready to simulate
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Click <strong>Run Full Simulation</strong> or <strong>Step-by-Step</strong> above to visualize execution, Ready Queue transitions, and performance metrics.
            </p>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
