import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { exportRagCsv } from '@/core/export/deadlockExport';
import { exportSvgElementToPng } from '@/core/export/svgPng';
import {
  CLASSIC_MULTI_SAFE_CYCLE_RAG,
  CLASSIC_SINGLE_INSTANCE_RAG,
  useDeadlockStore,
} from '@/features/deadlock/stores/deadlockStore';

const SVG_W = 820;
const SVG_H = 310;
const PROC_Y = 76;
const RES_Y = 230;
const PROC_R = 26;
const RES_W = 76;
const RES_H = 48;

export function RagWorkspace() {
  const {
    ragGraph,
    ragDetection,
    ragStepIndex,
    ragError,
    loadRagPreset,
    addRagProcess,
    removeRagProcess,
    addRagResource,
    removeRagResource,
    setRagResourceInstances,
    addRagEdge,
    removeRagEdge,
    ragNextStep,
    ragPrevStep,
    ragReset,
  } = useDeadlockStore();

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [edgeKind, setEdgeKind] = useState<'request' | 'assignment'>('request');
  const [edgePid, setEdgePid] = useState(ragGraph.processes[0]?.id ?? 'P1');
  const [edgeRid, setEdgeRid] = useState(ragGraph.resources[0]?.id ?? 'R1');

  const procPositions = new Map<string, { x: number; y: number }>();
  const pStep = SVG_W / (ragGraph.processes.length + 1);
  ragGraph.processes.forEach((p, idx) => {
    procPositions.set(p.id, { x: pStep * (idx + 1), y: PROC_Y });
  });

  const resPositions = new Map<string, { x: number; y: number }>();
  const rStep = SVG_W / (ragGraph.resources.length + 1);
  ragGraph.resources.forEach((r, idx) => {
    resPositions.set(r.id, { x: rStep * (idx + 1), y: RES_Y });
  });

  const assignedPerResource = new Map<string, number>();
  ragGraph.edges.forEach((e) => {
    if (e.kind === 'assignment') {
      assignedPerResource.set(e.resourceId, (assignedPerResource.get(e.resourceId) ?? 0) + 1);
    }
  });

  const activeStep = ragDetection?.steps[ragStepIndex] ?? null;
  const cycleEdgeSet = new Set(ragDetection?.cycleEdgeIds ?? []);
  const deadlockedSet = new Set(ragDetection?.deadlockedProcessIds ?? []);

  const handleAddEdge = (e: React.FormEvent) => {
    e.preventDefault();
    const validPid = ragGraph.processes.some((p) => p.id === edgePid)
      ? edgePid
      : ragGraph.processes[0]?.id;
    const validRid = ragGraph.resources.some((r) => r.id === edgeRid)
      ? edgeRid
      : ragGraph.resources[0]?.id;
    if (validPid && validRid) {
      addRagEdge(edgeKind, validPid, validRid);
    }
  };

  return (
    <div className="space-y-6">
      {/* Detection Verdict Banner */}
      {ragDetection && (
        <div
          role="status"
          className={`p-3.5 rounded-[10px] border text-xs flex flex-wrap items-start justify-between gap-3 ${
            ragDetection.status === 'DEADLOCK'
              ? 'bg-[var(--danger)]/12 border-[var(--danger)]/35'
              : ragDetection.status === 'CYCLE_WITHOUT_DEADLOCK'
                ? 'bg-[var(--warning)]/12 border-[var(--warning)]/35'
                : 'bg-[var(--success)]/10 border-[var(--success)]/30'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {ragDetection.status === 'DEADLOCK' ? (
              <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5" />
            ) : ragDetection.status === 'CYCLE_WITHOUT_DEADLOCK' ? (
              <AlertTriangle className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[var(--text-primary)]">
                  {ragDetection.status === 'DEADLOCK'
                    ? 'Deadlock Detected'
                    : ragDetection.status === 'CYCLE_WITHOUT_DEADLOCK'
                      ? 'Cycle Without Deadlock (Safe Cycle)'
                      : 'No Deadlock Detected'}
                </span>
                <Badge tone="neutral" className="font-mono-tabular">
                  {ragDetection.mode}
                </Badge>
              </div>
              <p className="text-[var(--text-secondary)]">{ragDetection.explanation}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                loadRagPreset('Single-Instance Deadlock', CLASSIC_SINGLE_INSTANCE_RAG)
              }
            >
              Single-Instance Deadlock
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                loadRagPreset('Multi-Instance Safe Cycle', CLASSIC_MULTI_SAFE_CYCLE_RAG)
              }
            >
              Multi-Instance Safe Cycle
            </Button>
          </div>
        </div>
      )}

      {/* Interactive SVG Canvas */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Interactive Resource Allocation Graph (SVG)</CardTitle>
            <div className="flex flex-wrap items-center gap-1.5">
              {ragDetection && (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => exportRagCsv(ragGraph, ragDetection)}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    CSV
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      if (svgRef.current) {
                        void exportSvgElementToPng(svgRef.current, 'deadlock-rag');
                      }
                    }}
                  >
                    <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    PNG
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="overflow-x-auto rounded-[10px] border border-[var(--border)] bg-[var(--bg-primary)] p-2">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              width={SVG_W}
              height={SVG_H}
              role="img"
              aria-label="Resource Allocation Graph"
              className="w-full min-w-[560px] h-auto block"
            >
              <defs>
                <marker
                  id="rag-arrow-default"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
                </marker>
                <marker
                  id="rag-arrow-danger"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#FB7185" />
                </marker>
                <marker
                  id="rag-arrow-warning"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#FBBF24" />
                </marker>
              </defs>

              {/* Edges (Smooth Bezier Curves + Animated Cycle Flow) */}
              {ragGraph.edges.map((edge, idx) => {
                const pPos = procPositions.get(edge.processId);
                const rPos = resPositions.get(edge.resourceId);
                if (!pPos || !rPos) return null;

                const isReq = edge.kind === 'request';
                const offset = isReq ? -12 : 12;
                const x1 = (isReq ? pPos.x : rPos.x) + offset * 0.5;
                const y1 = isReq ? pPos.y + PROC_R : rPos.y - RES_H / 2;
                const x2 = (isReq ? rPos.x : pPos.x) + offset * 0.5;
                const y2 = isReq ? rPos.y - RES_H / 2 - 2 : pPos.y + PROC_R + 2;

                const midX = (x1 + x2) / 2 + (isReq ? -22 : 22);
                const midY = (y1 + y2) / 2;
                const d = `M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`;

                const inCycle = cycleEdgeSet.has(edge.id);
                const stroke = inCycle
                  ? ragDetection?.status === 'DEADLOCK'
                    ? '#FB7185'
                    : '#FBBF24'
                  : 'var(--svg-edge-default)';
                const markerEnd = inCycle
                  ? ragDetection?.status === 'DEADLOCK'
                    ? 'url(#rag-arrow-danger)'
                    : 'url(#rag-arrow-warning)'
                  : 'url(#rag-arrow-default)';

                return (
                  <path
                    key={`${edge.id}-${idx}`}
                    d={d}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={inCycle ? 2.75 : 1.75}
                    strokeDasharray={isReq ? '6 4' : inCycle ? '8 4' : undefined}
                    className={inCycle ? 'animate-dash-flow' : undefined}
                    markerEnd={markerEnd}
                  />
                );
              })}

              {/* Process Nodes (Circles) */}
              {ragGraph.processes.map((proc) => {
                const pos = procPositions.get(proc.id)!;
                const isDeadlocked = deadlockedSet.has(proc.id);
                return (
                  <g key={proc.id}>
                    {isDeadlocked && (
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={PROC_R + 6}
                        fill="none"
                        stroke="var(--danger)"
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                        className="animate-soft-pulse"
                      />
                    )}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={PROC_R}
                      fill={isDeadlocked ? 'rgba(251,113,133,0.16)' : 'var(--svg-node-fill)'}
                      stroke={isDeadlocked ? 'var(--danger)' : proc.color}
                      strokeWidth={isDeadlocked ? 3 : 2.25}
                    />
                    <text
                      x={pos.x}
                      y={pos.y + 4}
                      textAnchor="middle"
                      fill="var(--svg-text-primary)"
                      fontSize={13}
                      fontWeight={700}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {proc.label}
                    </text>
                  </g>
                );
              })}

              {/* Resource Nodes (Rounded Rectangles with Instance Dots) */}
              {ragGraph.resources.map((res) => {
                const pos = resPositions.get(res.id)!;
                const assigned = assignedPerResource.get(res.id) ?? 0;
                const dotSpacing = 12;
                const dotsStartX =
                  pos.x - ((res.totalInstances - 1) * dotSpacing) / 2;

                return (
                  <g key={res.id}>
                    <rect
                      x={pos.x - RES_W / 2}
                      y={pos.y - RES_H / 2}
                      width={RES_W}
                      height={RES_H}
                      rx={8}
                      fill="var(--svg-node-fill)"
                      stroke="var(--accent)"
                      strokeWidth={2}
                    />
                    <text
                      x={pos.x}
                      y={pos.y - 5}
                      textAnchor="middle"
                      fill="var(--svg-text-primary)"
                      fontSize={12}
                      fontWeight={700}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {res.label}
                    </text>
                    {Array.from({ length: res.totalInstances }, (_, dIdx) => (
                      <circle
                        key={dIdx}
                        cx={dotsStartX + dIdx * dotSpacing}
                        cy={pos.y + 11}
                        r={3.5}
                        fill={dIdx < assigned ? 'var(--accent-secondary)' : 'transparent'}
                        stroke="var(--accent-secondary)"
                        strokeWidth={1.5}
                      />
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend & Reduction Stepper */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-[var(--text-secondary)]">
              <span>Solid arrow (R → P): Assignment</span>
              <span>Dashed arrow (P → R): Request</span>
              <span>Filled dot: Allocated instance</span>
            </div>

            {ragDetection && (
              <div className="flex items-center gap-1.5">
                <Badge tone="neutral" className="font-mono-tabular">
                  Trace {ragStepIndex + 1} / {ragDetection.steps.length}
                </Badge>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={ragPrevStep}
                  disabled={ragStepIndex <= 0}
                  aria-label="Previous RAG Step"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={ragNextStep}
                  disabled={ragStepIndex >= ragDetection.steps.length - 1}
                  aria-label="Next RAG Step"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
                <Button variant="ghost" size="sm" onClick={ragReset} aria-label="Reset RAG Trace">
                  <RotateCcw className="w-3.5 h-3.5" />
                </Button>
              </div>
            )}
          </div>

          {activeStep && (
            <div className="px-3.5 py-2.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]">
              {activeStep.explanation}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Interactive Graph Builder Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>Nodes (Processes &amp; Resources)</CardTitle>
              <div className="flex items-center gap-1.5">
                <Button variant="secondary" size="sm" onClick={addRagProcess}>
                  <Plus className="w-3.5 h-3.5" />
                  Process
                </Button>
                <Button variant="secondary" size="sm" onClick={() => addRagResource(1)}>
                  <Plus className="w-3.5 h-3.5" />
                  Resource
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {ragGraph.processes.map((p) => (
                <div
                  key={p.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-mono-tabular"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                  <span>{p.label}</span>
                  <button
                    type="button"
                    onClick={() => removeRagProcess(p.id)}
                    aria-label={`Remove process ${p.label}`}
                    className="text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              {ragGraph.resources.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs font-mono-tabular"
                >
                  <span className="font-semibold text-[var(--text-primary)]">{r.label}</span>
                  <div className="flex items-center gap-2">
                    <label className="text-[var(--text-muted)]">
                      Instances:
                      <input
                        type="number"
                        min={1}
                        max={5}
                        aria-label={`Instances for ${r.label}`}
                        value={r.totalInstances}
                        onChange={(e) =>
                          setRagResourceInstances(r.id, Number(e.target.value))
                        }
                        className="w-12 h-7 ml-1.5 px-1.5 rounded bg-[var(--bg-primary)] border border-[var(--border)] text-center text-[var(--text-primary)]"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => removeRagResource(r.id)}
                      aria-label={`Remove resource ${r.label}`}
                      className="text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Edges (Request &amp; Assignment)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <form onSubmit={handleAddEdge} className="flex flex-wrap items-end gap-2">
              <select
                aria-label="Edge kind"
                value={edgeKind}
                onChange={(e) => setEdgeKind(e.target.value as 'request' | 'assignment')}
                className="h-8 px-2 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs text-[var(--text-primary)]"
              >
                <option value="request">Request (P → R)</option>
                <option value="assignment">Assignment (R → P)</option>
              </select>

              <select
                aria-label="Edge process"
                value={edgePid}
                onChange={(e) => setEdgePid(e.target.value)}
                className="h-8 px-2 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)]"
              >
                {ragGraph.processes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Edge resource"
                value={edgeRid}
                onChange={(e) => setEdgeRid(e.target.value)}
                className="h-8 px-2 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)]"
              >
                {ragGraph.resources.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>

              <Button type="submit" variant="primary" size="sm">
                <Plus className="w-3.5 h-3.5" />
                Add Edge
              </Button>
            </form>

            {ragError && (
              <p role="alert" className="text-xs font-medium text-[var(--danger)]">
                {ragError}
              </p>
            )}

            <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
              {ragGraph.edges.map((edge) => (
                <div
                  key={edge.id}
                  className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-[7px] bg-[var(--surface-elevated)]/70 border border-[var(--border-subtle)] text-xs font-mono-tabular"
                >
                  <span>
                    {edge.kind === 'request'
                      ? `${edge.processId} → ${edge.resourceId} (Request)`
                      : `${edge.resourceId} → ${edge.processId} (Assignment)`}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeRagEdge(edge.id)}
                    aria-label={`Remove edge ${edge.id}`}
                    className="text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
