import { useId, useMemo, useState, type RefObject } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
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
  const [focusedPid, setFocusedPid] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const inspectedId = hoveredId ?? selectedId;

  const maxEnd = useMemo(() => {
    const segEnd = segments.length > 0 ? segments[segments.length - 1]!.endTime : 0;
    return Math.max(totalDuration ?? 0, segEnd, currentTime ?? 0, 1);
  }, [segments, totalDuration, currentTime]);

  const baseUnitWidth = useMemo(() => {
    if (maxEnd <= 10) return 64;
    if (maxEnd <= 20) return 48;
    if (maxEnd <= 35) return 36;
    if (maxEnd <= 60) return 28;
    return 22;
  }, [maxEnd]);

  const unitWidth = Math.round(baseUnitWidth * (compact ? 1 : zoom));

  const paddingX = 24;
  const barTop = compact ? 18 : 28;
  const barHeight = compact ? 40 : 54;
  const axisY = barTop + barHeight + 12;
  const svgHeight = axisY + 28;
  const trackWidth = maxEnd * unitWidth;
  const svgWidth = Math.max(trackWidth + paddingX * 2, 360);

  // Grid ticks at every integer unit (or every 2/5 units for long timelines)
  const gridStep = maxEnd <= 25 ? 1 : maxEnd <= 60 ? 2 : 5;
  const gridTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let t = 0; t <= maxEnd; t += gridStep) {
      ticks.push(t);
    }
    if (ticks[ticks.length - 1] !== maxEnd) {
      ticks.push(maxEnd);
    }
    return ticks;
  }, [maxEnd, gridStep]);

  const boundaryTicks = useMemo(() => {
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

  // Unique processes present in timeline for compact color legend
  const processLegend = useMemo(() => {
    const seen = new Map<string, string>();
    for (const seg of segments) {
      if (seg.kind === 'process' && seg.pid && !seen.has(seg.pid)) {
        seen.set(seg.pid, seg.color);
      }
    }
    return [...seen.entries()];
  }, [segments]);

  if (segments.length === 0) {
    return (
      <div className="py-12 px-4 text-center rounded-[10px] border border-dashed border-[var(--border)] bg-[var(--bg-primary)]/60 bg-tech-grid">
        <p className="text-sm font-medium text-[var(--text-secondary)] font-mono-tabular">
          t = {currentTime ?? 0} · Awaiting CPU dispatch
        </p>
        <p className="text-xs text-[var(--text-muted)] mt-1">
          Press Next Step or Play to watch execution segments build in real time.
        </p>
      </div>
    );
  }

  const playheadX =
    currentTime !== undefined && highlightLastSegment
      ? paddingX + currentTime * unitWidth
      : null;

  const activeFocusPid =
    focusedPid ??
    (inspectedSegment?.kind === 'process' ? inspectedSegment.pid ?? null : null);

  return (
    <div className="space-y-3">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tabular text-[var(--text-muted)]">
          <span>
            Timeline: 0 → {segments[segments.length - 1]!.endTime}u · {segments.length}{' '}
            {segments.length === 1 ? 'segment' : 'segments'}
          </span>
          <div className="inline-flex items-center gap-1 rounded-[7px] bg-[var(--surface-elevated)] border border-[var(--border)] p-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
              disabled={zoom <= 0.75}
              aria-label="Zoom out Gantt chart"
              className="p-1 rounded-[5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              title="Reset zoom"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.75, Number((z + 0.25).toFixed(2))))}
              disabled={zoom >= 1.75}
              aria-label="Zoom in Gantt chart"
              className="p-1 rounded-[5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-[10px] border border-[var(--border)] bg-[var(--surface-track)] p-3">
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
              <rect width="8" height="8" fill="var(--gantt-idle-bg)" />
              <line x1="0" y1="0" x2="0" y2="8" stroke="var(--gantt-idle-stripe)" strokeWidth="2.5" />
            </pattern>
            <pattern
              id={`${patternPrefix}-cs`}
              width="6"
              height="6"
              patternTransform="rotate(-45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="6" height="6" fill="var(--gantt-cs-bg)" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--gantt-cs-stripe)" strokeWidth="2" />
            </pattern>
            <linearGradient
              id={`${patternPrefix}-gloss`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
              <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
            </linearGradient>
          </defs>

          {/* Subtle Background Grid Lines */}
          {gridTicks.map((t) => {
            const gx = paddingX + t * unitWidth;
            return (
              <line
                key={`grid-${t}`}
                x1={gx}
                y1={barTop - 4}
                x2={gx}
                y2={axisY}
                stroke="var(--chart-grid)"
                strokeWidth={1}
                strokeDasharray="2 3"
              />
            );
          })}

          {/* Track Container */}
          <rect
            x={paddingX}
            y={barTop}
            width={trackWidth}
            height={barHeight}
            rx={8}
            fill="var(--gantt-track-fill)"
            stroke="var(--border)"
            strokeWidth={1}
          />

          {/* Execution Segments */}
          {segments.map((seg, idx) => {
            const x = paddingX + seg.startTime * unitWidth;
            const width = Math.max(seg.duration * unitWidth, 3);
            const isSelected = inspectedId === seg.id;
            const isHighlighted =
              highlightLastSegment && idx === segments.length - 1;
            const isDimmed =
              activeFocusPid !== null &&
              (seg.kind !== 'process' || seg.pid !== activeFocusPid);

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

            const textColor = seg.kind === 'process' ? '#09090B' : 'var(--text-primary)';
            const showLabel = width >= 22;
            const showDuration = !compact && width >= 46;

            return (
              <g
                key={seg.id}
                role="button"
                tabIndex={0}
                aria-label={`${label} from t=${seg.startTime} to t=${seg.endTime}, duration ${seg.duration}`}
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() =>
                  setHoveredId((prev) => (prev === seg.id ? null : prev))
                }
                onFocus={() => setHoveredId(seg.id)}
                onBlur={() =>
                  setHoveredId((prev) => (prev === seg.id ? null : prev))
                }
                onClick={() =>
                  setSelectedId((prev) => (prev === seg.id ? null : seg.id))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId((prev) => (prev === seg.id ? null : seg.id));
                  }
                }}
                className="cursor-pointer outline-none transition-opacity duration-150"
                style={{ opacity: isDimmed ? 0.28 : 1 }}
              >
                <rect
                  x={x + 1}
                  y={barTop + 2}
                  width={Math.max(width - 2, 1)}
                  height={barHeight - 4}
                  rx={5}
                  fill={fill}
                  stroke={
                    isSelected || isHighlighted ? 'var(--text-primary)' : 'var(--gantt-seg-stroke)'
                  }
                  strokeWidth={isSelected || isHighlighted ? 2 : 1}
                />
                {seg.kind === 'process' && (
                  <rect
                    x={x + 1}
                    y={barTop + 2}
                    width={Math.max(width - 2, 1)}
                    height={barHeight - 4}
                    rx={5}
                    fill={`url(#${patternPrefix}-gloss)`}
                    pointerEvents="none"
                  />
                )}
                {showLabel && (
                  <text
                    x={x + width / 2}
                    y={
                      barTop +
                      (showDuration ? barHeight / 2 - 4 : barHeight / 2 + 4)
                    }
                    textAnchor="middle"
                    fill={textColor}
                    fontSize={compact ? 11 : 13}
                    fontWeight={700}
                    fontFamily="JetBrains Mono, monospace"
                    pointerEvents="none"
                  >
                    {label}
                  </text>
                )}
                {showDuration && (
                  <text
                    x={x + width / 2}
                    y={barTop + barHeight / 2 + 13}
                    textAnchor="middle"
                    fill={textColor}
                    fillOpacity={0.78}
                    fontSize={10}
                    fontWeight={600}
                    fontFamily="JetBrains Mono, monospace"
                    pointerEvents="none"
                  >
                    {seg.duration}u
                  </text>
                )}
              </g>
            );
          })}

          {/* Active Step Playhead Indicator */}
          {playheadX !== null && (
            <g pointerEvents="none">
              <line
                x1={playheadX}
                y1={barTop - 10}
                x2={playheadX}
                y2={axisY + 4}
                stroke="#818CF8"
                strokeWidth={2}
              />
              <rect
                x={playheadX - 20}
                y={2}
                width={40}
                height={17}
                rx={5}
                fill="#312E81"
                stroke="#818CF8"
                strokeWidth={1}
              />
              <text
                x={playheadX}
                y={13.5}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={10}
                fontWeight={600}
                fontFamily="JetBrains Mono, monospace"
              >
                t={currentTime}
              </text>
            </g>
          )}

          {/* Horizontal Time Axis */}
          <line
            x1={paddingX}
            y1={axisY}
            x2={paddingX + trackWidth}
            y2={axisY}
            stroke="var(--border-strong)"
            strokeWidth={1}
          />

          {boundaryTicks.map((t) => {
            const tx = paddingX + t * unitWidth;
            return (
              <g key={t}>
                <line
                  x1={tx}
                  y1={axisY - 4}
                  x2={tx}
                  y2={axisY + 4}
                  stroke="var(--chart-axis)"
                  strokeWidth={1.25}
                />
                <text
                  x={tx}
                  y={axisY + 19}
                  textAnchor="middle"
                  fill="var(--chart-tick)"
                  fontSize={11}
                  fontWeight={500}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {t}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend & Segment Inspector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-[var(--text-secondary)]">
          {processLegend.map(([pid, color]) => {
            const isPidFocused = focusedPid === pid;
            return (
              <button
                key={pid}
                type="button"
                onClick={() => setFocusedPid((prev) => (prev === pid ? null : pid))}
                onMouseEnter={() => setFocusedPid(pid)}
                onMouseLeave={() => setFocusedPid((prev) => (prev === pid ? null : prev))}
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] border font-mono-tabular text-[11px] transition-colors cursor-pointer ${
                  isPidFocused
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]'
                    : 'bg-[var(--surface-elevated)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
                title={`Highlight all ${pid} segments`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {pid}
              </button>
            );
          })}
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-[11px]">
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#334155] border border-[var(--border)]" />
            Idle
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-[11px]">
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#64748B] border border-[var(--border)]" />
            CS
          </span>
        </div>

        <div className="min-h-[26px] flex items-center gap-2">
          {inspectedSegment ? (
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--accent)]/35 font-mono-tabular">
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
              <Badge tone="accent" className="font-mono-tabular">
                [{inspectedSegment.startTime}, {inspectedSegment.endTime}]
              </Badge>
              <span className="text-[var(--text-secondary)]">
                {inspectedSegment.duration}u
              </span>
            </div>
          ) : (
            <span className="text-[11px] text-[var(--text-muted)]">
              Hover or click any segment to inspect timing details
            </span>
          )}
        </div>
      </div>

      {/* Accessible text representation of Gantt timeline */}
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
