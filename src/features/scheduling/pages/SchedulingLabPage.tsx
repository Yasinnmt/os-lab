import { useMemo, useRef, useState } from 'react';
import { Clock, Cpu, Download, Image as ImageIcon, Play, StepForward } from 'lucide-react';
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
  const processes = useSchedulingStore((s) => s.processes);
  const algorithm = useSchedulingStore((s) => s.algorithm);
  const executeSimulation = useSchedulingStore((s) => s.executeSimulation);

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
    <section aria-labelledby="lab-heading" className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="lab-heading" className="text-[28px] font-bold tracking-[-0.025em] leading-tight text-gradient-hero">
            CPU Scheduling Lab
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Configure your process workload on the left and inspect real-time scheduling execution on the right.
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
          className="text-xs text-[var(--success)] bg-[var(--success)]/10 border border-[var(--success)]/25 rounded-[8px] px-3 py-2 font-mono-tabular"
        >
          {exportStatus}
        </p>
      )}

      {/* 2-Column Technical Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-[390px_minmax(0,1fr)] gap-5 items-start">
        {/* Left Control Rail */}
        <div className="space-y-4 xl:sticky xl:top-20">
          <AlgorithmSelector />
          <ProcessTable />
        </div>

        {/* Right Live Simulation Stage */}
        <div className="space-y-4 min-w-0">
          {simulationResult && currentSnapshot && metrics ? (
            <>
              {/* Telemetry Status Strip */}
              <div className="grid grid-cols-3 gap-3">
                <div className="px-3.5 py-2.5 rounded-[10px] surface-card border border-[var(--border)] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <Clock className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Clock</span>
                  </div>
                  <span className="font-mono-tabular text-sm font-bold text-[var(--text-primary)]">
                    t = {currentSnapshot.time}
                  </span>
                </div>

                <div className="px-3.5 py-2.5 rounded-[10px] surface-card border border-[var(--border)] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <Cpu className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>CPU</span>
                  </div>
                  <span className="font-mono-tabular text-sm font-bold text-[var(--text-primary)]">
                    {currentSnapshot.runningPid ??
                      (currentSnapshot.isComplete ? 'DONE' : 'IDLE')}
                  </span>
                </div>

                <div className="px-3.5 py-2.5 rounded-[10px] surface-card border border-[var(--border)] flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--text-secondary)]">Policy</span>
                  <Badge tone="accent" className="font-mono-tabular">
                    {simulationResult.algorithm}
                    {simulationResult.algorithm === 'RR'
                      ? ` · Q=${simulationResult.config.quantum}`
                      : ''}
                  </Badge>
                </div>
              </div>

              {/* Hero Gantt Chart */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2 flex-wrap">
                    <CardTitle>
                      Gantt Timeline — {ALGORITHM_METADATA[simulationResult.algorithm].fullName}
                    </CardTitle>
                    {simulationResult.config.contextSwitchOverhead > 0 && (
                      <Badge tone="warning" className="font-mono-tabular">
                        CS = {simulationResult.config.contextSwitchOverhead}u
                      </Badge>
                    )}
                  </div>
                  <Badge tone="neutral" className="font-mono-tabular">
                    Span: 0 → {simulationResult.totalDuration}u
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

              {/* Transport Controls & Decision Inspector */}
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
            </>
          ) : (
            <Card className="overflow-hidden border-white/[0.1]">
              <div className="p-10 sm:p-14 text-center hero-surface bg-tech-grid relative">
                <div className="mx-auto w-12 h-12 rounded-[12px] bg-gradient-to-br from-[#6366F1]/25 to-[#22D3EE]/15 border border-[#818CF8]/40 flex items-center justify-center mb-4 shadow-[0_0_24px_-4px_rgba(99,102,241,0.5)]">
                  <Cpu className="w-6 h-6 text-[var(--accent)]" aria-hidden="true" />
                </div>
                <h2 className="text-lg font-semibold text-[var(--text-primary)] tracking-tight">
                  Ready to simulate {ALGORITHM_METADATA[algorithm].fullName}
                </h2>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                  {processes.length} {processes.length === 1 ? 'process is' : 'processes are'}{' '}
                  queued in your dataset. Run a full simulation for instant metrics or launch Step-by-Step mode to inspect every scheduling decision.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <Button
                    variant="primary"
                    disabled={processes.length === 0}
                    onClick={() => executeSimulation('full')}
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    Execute Now
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={processes.length === 0}
                    onClick={() => executeSimulation('step')}
                  >
                    <StepForward className="w-4 h-4" aria-hidden="true" />
                    Start Stepping
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}
