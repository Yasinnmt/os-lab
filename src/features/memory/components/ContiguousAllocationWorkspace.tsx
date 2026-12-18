import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  Image as ImageIcon,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { exportAllocationCsv } from '@/core/export/memoryExport';
import { exportSvgElementToPng } from '@/core/export/svgPng';
import {
  ALL_ALLOCATION_ALGORITHMS,
  ALLOCATION_ALGORITHM_METADATA,
} from '@/core/memory/types';
import {
  type MemoryPlaybackSpeed,
  useMemoryStore,
} from '@/features/memory/stores/memoryStore';
import { MemoryMapSvg } from './MemoryMapSvg';

const SPEEDS: MemoryPlaybackSpeed[] = [0.5, 1, 2, 4];

export function ContiguousAllocationWorkspace() {
  const {
    allocAlgorithm,
    totalMemory,
    operations,
    allocResult,
    allocComparison,
    allocStepIndex,
    allocIsPlaying,
    allocSpeed,
    allocError,
    setAllocAlgorithm,
    setTotalMemory,
    addAllocationOperation,
    removeAllocationOperation,
    triggerCompactionOp,
    generateRandomAllocation,
    runAllocSimulation,
    allocNextStep,
    allocPrevStep,
    allocSetStep,
    allocReset,
    setAllocIsPlaying,
    setAllocSpeed,
  } = useMemoryStore();

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [opType, setOpType] = useState<'ALLOCATE' | 'DEALLOCATE'>('ALLOCATE');
  const [pidInput, setPidInput] = useState('P6');
  const [sizeInput, setSizeInput] = useState(32);

  useEffect(() => {
    if (!allocIsPlaying || !allocResult) return;
    const delayMs = Math.round(900 / allocSpeed);
    const id = window.setInterval(() => {
      allocNextStep();
    }, delayMs);
    return () => window.clearInterval(id);
  }, [allocIsPlaying, allocSpeed, allocResult, allocNextStep]);

  const activeStep = allocResult?.steps[allocStepIndex] ?? null;
  const totalSteps = allocResult?.steps.length ?? 0;

  const handleAddOp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pidInput.trim()) return;
    if (opType === 'ALLOCATE') {
      addAllocationOperation({
        type: 'ALLOCATE',
        pid: pidInput.trim(),
        size: Number(sizeInput),
      });
    } else {
      addAllocationOperation({
        type: 'DEALLOCATE',
        pid: pidInput.trim(),
      });
    }
  };

  const handleExportPng = async () => {
    if (!svgRef.current) return;
    await exportSvgElementToPng(svgRef.current, `memory-map-${allocAlgorithm}`);
  };

  return (
    <div className="space-y-6">
      {/* Configuration & Algorithm Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Contiguous Allocation Configuration</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={triggerCompactionOp}>
                <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                Add Compaction Step
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  generateRandomAllocation({
                    totalMemory,
                    operationCount: 10,
                    minBlockSize: 16,
                    maxBlockSize: Math.min(80, Math.floor(totalMemory / 3)),
                    includeCompaction: true,
                  })
                }
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                Random Workload
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            role="radiogroup"
            aria-label="Contiguous allocation algorithm"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
            {ALL_ALLOCATION_ALGORITHMS.map((id) => {
              const meta = ALLOCATION_ALGORITHM_METADATA[id];
              const selected = allocAlgorithm === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setAllocAlgorithm(id)}
                  className={`p-2.5 rounded-[8px] border text-left transition-all cursor-pointer ${
                    selected
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]'
                      : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="font-mono-tabular font-bold text-xs">{meta.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                    {meta.shortPrinciple}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Total Memory + Add Operation Form */}
          <div className="grid grid-cols-1 lg:grid-cols-[150px_1fr] gap-4 items-end">
            <div className="space-y-1.5">
              <label
                htmlFor="alloc-total-memory"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Total Memory (KB)
              </label>
              <input
                id="alloc-total-memory"
                type="number"
                min={16}
                max={65536}
                step={16}
                value={totalMemory}
                onChange={(e) => setTotalMemory(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-[8px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <form
              onSubmit={handleAddOp}
              className="flex flex-wrap items-end gap-2"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="alloc-op-type"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Operation
                </label>
                <select
                  id="alloc-op-type"
                  value={opType}
                  onChange={(e) => setOpType(e.target.value as 'ALLOCATE' | 'DEALLOCATE')}
                  className="h-9 px-2.5 rounded-[8px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
                >
                  <option value="ALLOCATE">Allocate</option>
                  <option value="DEALLOCATE">Deallocate</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="alloc-op-pid"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  PID
                </label>
                <input
                  id="alloc-op-pid"
                  type="text"
                  value={pidInput}
                  onChange={(e) => setPidInput(e.target.value)}
                  className="w-24 h-9 px-2.5 rounded-[8px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)]"
                />
              </div>

              {opType === 'ALLOCATE' && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="alloc-op-size"
                    className="block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Size (KB)
                  </label>
                  <input
                    id="alloc-op-size"
                    type="number"
                    min={1}
                    max={totalMemory}
                    value={sizeInput}
                    onChange={(e) => setSizeInput(Number(e.target.value))}
                    className="w-24 h-9 px-2.5 rounded-[8px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)]"
                  />
                </div>
              )}

              <Button type="submit" variant="primary" size="sm">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Step
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => runAllocSimulation(true)}
              >
                Step-by-Step
              </Button>
            </form>
          </div>

          {allocError && (
            <p role="alert" className="text-xs font-medium text-[var(--danger)]">
              {allocError}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Live Step Metrics Cards */}
      {activeStep && allocResult && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Card>
            <CardContent className="py-3 space-y-1.5">
              <div className="text-[11px] text-[var(--text-muted)]">Utilization</div>
              <div className="text-lg font-bold font-mono-tabular text-[var(--accent)]">
                {activeStep.metrics.utilization.toFixed(1)}%
              </div>
              <div className="h-1.5 w-full rounded-full bg-[var(--bg-primary)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${Math.min(100, activeStep.metrics.utilization)}%` }}
                />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-3">
              <div className="text-[11px] text-[var(--text-muted)]">Allocated / Free</div>
              <div className="text-lg font-bold font-mono-tabular text-[var(--text-primary)] mt-0.5">
                {activeStep.metrics.allocatedMemory} / {activeStep.metrics.freeMemory}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-3">
              <div className="text-[11px] text-[var(--text-muted)]">Free Holes</div>
              <div className="text-lg font-bold font-mono-tabular text-[var(--text-primary)] mt-0.5">
                {activeStep.metrics.holeCount}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-3">
              <div className="text-[11px] text-[var(--text-muted)]">Largest Hole</div>
              <div className="text-lg font-bold font-mono-tabular text-[var(--success)] mt-0.5">
                {activeStep.metrics.largestFreeHole} KB
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-3 space-y-1.5">
              <div className="text-[11px] text-[var(--text-muted)]">Ext. Fragmentation</div>
              <div className="text-lg font-bold font-mono-tabular text-[var(--warning)]">
                {activeStep.metrics.externalFragmentation.toFixed(1)}%
              </div>
              <div className="h-1.5 w-full rounded-full bg-[var(--bg-primary)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--warning)] transition-all duration-300"
                  style={{ width: `${Math.min(100, activeStep.metrics.externalFragmentation)}%` }}
                />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-3 space-y-1.5">
              <div className="text-[11px] text-[var(--text-muted)]">Success Rate</div>
              <div className="text-lg font-bold font-mono-tabular text-[var(--success)]">
                {allocResult.metrics.allocationSuccessRate.toFixed(1)}%
              </div>
              <div className="h-1.5 w-full rounded-full bg-[var(--bg-primary)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--success)] transition-all duration-300"
                  style={{ width: `${Math.min(100, allocResult.metrics.allocationSuccessRate)}%` }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Interactive SVG Memory Map + Playback */}
      {allocResult && activeStep && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CardTitle>SVG Contiguous Memory Map</CardTitle>
                <Badge tone="neutral" className="font-mono-tabular">
                  Step {allocStepIndex + 1} / {totalSteps}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={allocPrevStep}
                  disabled={allocStepIndex <= 0}
                  aria-label="Previous Allocation Step"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Prev
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    if (allocStepIndex >= totalSteps - 1) {
                      allocReset();
                      setAllocIsPlaying(true);
                    } else {
                      setAllocIsPlaying(!allocIsPlaying);
                    }
                  }}
                  aria-label={allocIsPlaying ? 'Pause Allocation' : 'Play Allocation'}
                >
                  {allocIsPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      Play
                    </>
                  )}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={allocNextStep}
                  disabled={allocStepIndex >= totalSteps - 1}
                  aria-label="Next Allocation Step"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={allocReset}
                  aria-label="Reset Allocation"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </Button>

                <div className="flex items-center gap-1 ml-1 pl-2 border-l border-[var(--border)]">
                  {SPEEDS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setAllocSpeed(s)}
                      className={`px-1.5 py-1 rounded text-[11px] font-mono-tabular cursor-pointer ${
                        allocSpeed === s
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 ml-1 pl-2 border-l border-[var(--border)]">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => exportAllocationCsv(allocResult)}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    CSV
                  </Button>
                  <Button variant="secondary" size="sm" onClick={handleExportPng}>
                    <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    PNG
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Step Explanation / Failure Alert */}
            {activeStep.outcome === 'failed' ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-[8px] bg-[var(--danger)]/12 border border-[var(--danger)]/35 text-xs text-[var(--text-primary)]"
              >
                <AlertTriangle
                  className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{activeStep.explanation}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs">
                <Badge
                  tone={
                    activeStep.outcome === 'compacted'
                      ? 'info'
                      : activeStep.outcome === 'allocated'
                        ? 'success'
                        : 'neutral'
                  }
                >
                  {activeStep.outcome.toUpperCase()}
                </Badge>
                <span className="text-[var(--text-primary)]">{activeStep.explanation}</span>
              </div>
            )}

            {totalSteps > 1 && (
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono-tabular text-[var(--text-muted)] shrink-0">
                  #1
                </span>
                <input
                  type="range"
                  min={0}
                  max={totalSteps - 1}
                  value={allocStepIndex}
                  onChange={(e) => allocSetStep(Number(e.target.value))}
                  aria-label="Scrub allocation timeline"
                  className="os-scrubber flex-1"
                />
                <span className="text-[11px] font-mono-tabular text-[var(--text-muted)] shrink-0">
                  #{totalSteps}
                </span>
              </div>
            )}

            <MemoryMapSvg
              ref={svgRef}
              segments={activeStep.segments}
              totalMemory={allocResult.totalMemory}
              affectedSegmentId={activeStep.affectedSegmentId}
              nextFitPointer={activeStep.nextFitPointer}
              showNextFitPointer={allocAlgorithm === 'NEXT_FIT'}
            />
          </CardContent>
        </Card>
      )}

      {/* Workload Operation Trace + 4-Algorithm Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Workload Operations ({operations.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-1">
              {operations.map((op, index) => {
                const step = allocResult?.steps[index];
                const isActive = index === allocStepIndex;
                return (
                  <div
                    key={op.id}
                    onClick={() => allocSetStep(index)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-[8px] border text-xs cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                        : 'bg-[var(--surface-elevated)]/60 border-[var(--border-subtle)] hover:border-[var(--border)]'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-mono-tabular">
                      <span className="text-[var(--text-muted)] w-5">#{index + 1}</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {op.type === 'ALLOCATE'
                          ? `ALLOC ${op.pid} (${op.size} KB)`
                          : op.type === 'DEALLOCATE'
                            ? `FREE ${op.pid}`
                            : 'COMPACT'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {step && (
                        <Badge
                          tone={
                            step.outcome === 'failed'
                              ? 'danger'
                              : step.outcome === 'compacted'
                                ? 'info'
                                : step.outcome === 'allocated'
                                  ? 'success'
                                  : 'neutral'
                          }
                        >
                          {step.outcome}
                        </Badge>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeAllocationOperation(op.id);
                        }}
                        aria-label={`Remove operation ${index + 1}`}
                        className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {allocComparison && (
          <Card>
            <CardHeader>
              <CardTitle>4-Strategy Allocation Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-[var(--text-muted)] text-left">
                      <th className="py-2 pr-2 font-medium">Strategy</th>
                      <th className="py-2 px-2 font-medium text-right">Util %</th>
                      <th className="py-2 px-2 font-medium text-right">Holes</th>
                      <th className="py-2 px-2 font-medium text-right">Ext. Frag %</th>
                      <th className="py-2 pl-2 font-medium text-right">Failed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] font-mono-tabular">
                    {ALL_ALLOCATION_ALGORITHMS.map((id) => {
                      const res = allocComparison.results[id];
                      const isActive = id === allocAlgorithm;
                      return (
                        <tr
                          key={id}
                          onClick={() => setAllocAlgorithm(id)}
                          className={`cursor-pointer ${
                            isActive
                              ? 'bg-[var(--accent-soft)]/60'
                              : 'hover:bg-[var(--surface-hover)]/50'
                          }`}
                        >
                          <td className="py-2.5 pr-2 font-sans font-medium text-[var(--text-primary)]">
                            {ALLOCATION_ALGORITHM_METADATA[id].name}
                          </td>
                          <td className="py-2.5 px-2 text-right text-[var(--accent)]">
                            {res.metrics.utilization.toFixed(1)}%
                          </td>
                          <td className="py-2.5 px-2 text-right text-[var(--text-secondary)]">
                            {res.metrics.holeCount}
                          </td>
                          <td className="py-2.5 px-2 text-right text-[var(--warning)]">
                            {res.metrics.externalFragmentation.toFixed(1)}%
                          </td>
                          <td className="py-2.5 pl-2 text-right">
                            <Badge tone={res.metrics.failedAllocations > 0 ? 'danger' : 'success'}>
                              {res.metrics.failedAllocations}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
