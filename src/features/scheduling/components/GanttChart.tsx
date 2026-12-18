import { useId, useMemo, useState, type RefObject } from 'react';
import { Badge } from '@/components/ui/Badge';
import type { ExecutionSegment } from '@/core/scheduling/types';

export interface GanttChartProps {
  segments: readonly ExecutionSegment[];
  totalDuration?: number;
  currentTime?: number;
  highlightLastSegment?: boolean;
  svgRef?: RefObject<SVGSVGElement | null>;
  compact?: boolean;
}

export function GanttChart({
  segments,
  totalDuration,
  currentTime,
  highlightLastSegment = false,
  svgRef,
  compact = false,
}: GanttChartProps) {
  const patternPrefix = useId().replace(/:/g, '');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const inspectedId = hoveredId ?? selectedId;

  const maxEnd = useMemo(() => {
    const segEnd = segments.length > 0 ? segments[segments.length - 1]!.endTime : 0;
    return Math.max(totalDuration ?? 0, segEnd, currentTime ?? 0, 1);
  }, [segments, totalDuration, currentTime]);

  const unitWidth = useMemo(() => {
    if (maxEnd <= 12) return 56;
    if (maxEnd <= 25) return 42;
    if (maxEnd <= 50) return 30;
    return 24;
  }, [maxEnd]);

  const paddingX = 20;
  const barTop = compact ? 14 : 20;
  const barHeight = compact ? 42 : 52;
  const axisY = barTop + barHeight + 10;
  const svgHeight = axisY + 26;
  const chartWidth = Math.max(maxEnd * unitWidth, 320);
  const svgWidth = chartWidth + paddingX * 2;

  const tickTimes = useMemo(() => {
    const set = new Set<number>([0]);
    for (const seg of segments) {
      set.add(seg.startTime);
      set.add(seg.endTime);
    }
    if (currentTime !== undefined) {
      set.add(currentTime);
    }
    return [...set].sort((a, b) => a - b);
  }, [segments, currentTime]);

  const inspectedSegment = useMemo(
    () => segments.find((s) => s.id === inspectedId) ?? null,
    [segments, inspectedId]
  );

  if (segments.length === 0) {
    return (
      <div className="py-10 px-4 text-center rounded-[8px] border border-dashed border-[var(--border)] bg-[var(--bg-primary)]/40">
        <p className="text-sm text-[var(--text-secondary)]">
          No execution segments yet at t = {currentTime ?? 0}.
        </p>
        <p className="text-xs text-[var(--text-muted)] mt-1">
          Advance the simulation or run a full simulation to populate the Gantt timeline.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-2">
        <svg
          ref={svgRef}
          width={svgWidth}
          height={svgHeight}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          role="img"
          aria-label={`CPU Scheduling Gantt Chart showing ${segments.length} execution segments from t=0 to t=${segments[segments.length - 1]!.endTime}`}
          className="block select-none"
        >
          <defs>
            <pattern
              id={`${patternPrefix}-idle`}
              width="8"
              height="8"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="8" height="8" fill="#1E293B" />
              <line x1="0" y1="0" x2="0" y2="8" stroke="#334155" strokeWidth="3" />
            </pattern>
            <pattern
              id={`${patternPrefix}-cs`}
              width="6"
              height="6"
              patternTransform="rotate(-45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="6" height="6" fill="#475569" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#64748B" strokeWidth="2.5" />
            </pattern>
          </defs>

          {/* Background Track */}
          <rect
            x={paddingX}
            y={barTop}
            width={maxEnd * unitWidth}
            height={barHeight}
            rx={6}
            fill="#111821"
            stroke="#1D2935"
            strokeWidth={1}
          />

          {/* Execution Segments */}
          {segments.map((seg, idx) => {
            const x = paddingX + seg.startTime * unitWidth;
            const width = Math.max(seg.duration * unitWidth, 2);
            const isSelected = inspectedId === seg.id;
            const isHighlighted =
              highlightLastSegment && idx === segments.length - 1;

            const fill =
              seg.kind === 'idle'
                ? `url(#${patternPrefix}-idle)`
                : seg.kind === 'context-switch'
                  ? `url(#${patternPrefix}-cs)`
                  : seg.color;

            const label =
              seg.kind === 'idle'
                ? 'IDLE'
                : seg.kind === 'context-switch'
                  ? 'CS'
                  : (seg.pid ?? '');

            const textColor = seg.kind === 'process' ? '#0B0F14' : '#E8EEF5';
            const showLabel = width >= 22;
            const showDuration = !compact && width >= 44;

            return (
              <g
                key={seg.id}
                role="button"
                tabIndex={0}
                aria-label={`${label} from t=${seg.startTime} to t=${seg.endTime}, duration ${seg.duration}`}
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === seg.id ? null : prev))}
                onFocus={() => setHoveredId(seg.id)}
                onBlur={() => setHoveredId((prev) => (prev === seg.id ? null : prev))}
                onClick={() =>
                  setSelectedId((prev) => (prev === seg.id ? null : seg.id))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId((prev) => (prev === seg.id ? null : seg.id));
                  }
                }}
                className="cursor-pointer outline-none"
              >
                <rect
                  x={x + 0.5}
                  y={barTop + 1}
                  width={Math.max(width - 1, 1)}
                  height={barHeight - 2}
                  rx={4}
                  fill={fill}
                  stroke={
                    isSelected || isHighlighted ? '#E8EEF5' : '#0B0F14'
                  }
                  strokeWidth={isSelected || isHighlighted ? 2 : 1}
                />
                {showLabel && (
                  <text
                    x={x + width / 2}
                    y={barTop + (showDuration ? barHeight / 2 - 4 : barHeight / 2 + 4)}
                    textAnchor="middle"
                    fill={textColor}
                    fontSize={compact ? 11 : 12}
                    fontWeight={700}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {label}
                  </text>
                )}
                {showDuration && (
                  <text
                    x={x + width / 2}
                    y={barTop + barHeight / 2 + 12}
                    textAnchor="middle"
                    fill={textColor}
                    fillOpacity={0.8}
                    fontSize={10}
                    fontWeight={500}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {seg.duration}u
                  </text>
                )}
              </g>
            );
          })}

          {/* Horizontal Time Axis */}
          <line
            x1={paddingX}
            y1={axisY}
            x2={paddingX + maxEnd * unitWidth}
            y2={axisY}
            stroke="#263341"
            strokeWidth={1}
          />

          {tickTimes.map((t) => {
            const tx = paddingX + t * unitWidth;
            return (
              <g key={t}>
                <line
                  x1={tx}
                  y1={axisY - 4}
                  x2={tx}
                  y2={axisY + 4}
                  stroke="#718096"
                  strokeWidth={1}
                />
                <text
                  x={tx}
                  y={axisY + 18}
                  textAnchor="middle"
                  fill="#9AA9B8"
                  fontSize={11}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {t}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend & Segment Inspector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3 text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-[3px] bg-[#334155] border border-[var(--border)]" />
            CPU Idle
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-[3px] bg-[#64748B] border border-[var(--border)]" />
            Context Switch (CS)
          </span>
        </div>

        <div className="min-h-[24px] flex items-center gap-2">
          {inspectedSegment ? (
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--border)] font-mono-tabular">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: inspectedSegment.color }}
              />
              <span className="font-semibold text-[var(--text-primary)]">
                {inspectedSegment.kind === 'idle'
                  ? 'CPU Idle'
                  : inspectedSegment.kind === 'context-switch'
                    ? `Context Switch (${inspectedSegment.fromPid ?? '?'} → ${inspectedSegment.toPid ?? '?'})`
                    : inspectedSegment.pid}
              </span>
              <Badge tone="neutral" className="font-mono-tabular">
                [{inspectedSegment.startTime}, {inspectedSegment.endTime}]
              </Badge>
              <span className="text-[var(--text-secondary)]">
                Duration: {inspectedSegment.duration}
              </span>
            </div>
          ) : (
            <span className="text-[var(--text-muted)]">
              Hover or click any segment to inspect timing details.
            </span>
          )}
        </div>
      </div>

      {/* Accessible text representation of Gantt timeline (DESIGN.md Section 19) */}
      <ul className="sr-only" aria-label="Gantt Chart timeline segments">
        {segments.map((seg) => (
          <li key={seg.id}>
            {seg.kind === 'idle'
              ? `Idle from ${seg.startTime} to ${seg.endTime} (duration ${seg.duration})`
              : seg.kind === 'context-switch'
                ? `Context Switch from ${seg.startTime} to ${seg.endTime} (duration ${seg.duration})`
                : `Process ${seg.pid} from ${seg.startTime} to ${seg.endTime} (duration ${seg.duration})`}
          </li>
        ))}
      </ul>
    </div>
  );
}
