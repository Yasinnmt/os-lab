import { forwardRef, useState } from 'react';
import { type MemorySegment } from '@/core/memory/types';

interface MemoryMapSvgProps {
  segments: readonly MemorySegment[];
  totalMemory: number;
  affectedSegmentId?: string | null;
  nextFitPointer?: number;
  showNextFitPointer?: boolean;
}

const SVG_WIDTH = 860;
const SVG_HEIGHT = 136;
const PAD_X = 20;
const BAR_Y = 26;
const BAR_HEIGHT = 64;
const BAR_WIDTH = SVG_WIDTH - PAD_X * 2;

export const MemoryMapSvg = forwardRef<SVGSVGElement, MemoryMapSvgProps>(
  function MemoryMapSvg(
    {
      segments,
      totalMemory,
      affectedSegmentId,
      nextFitPointer = 0,
      showNextFitPointer = false,
    },
    ref
  ) {
    const [hoveredSegment, setHoveredSegment] = useState<MemorySegment | null>(null);

    const safeTotal = Math.max(1, totalMemory);
    const toX = (addr: number) => PAD_X + (addr / safeTotal) * BAR_WIDTH;

    // Build ruler ticks at every segment boundary plus 0 and totalMemory
    const boundaries = Array.from(
      new Set([0, ...segments.map((s) => s.end), totalMemory])
    ).sort((a, b) => a - b);

    return (
      <div className="space-y-2.5">
        <div className="overflow-x-auto rounded-[10px] border border-[var(--border)] bg-[var(--bg-primary)] p-2">
          <svg
            ref={ref}
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            width={SVG_WIDTH}
            height={SVG_HEIGHT}
            role="img"
            aria-label={`Contiguous Memory Map spanning 0 to ${totalMemory} KB`}
            className="w-full min-w-[600px] h-auto block"
          >
            <defs>
              <pattern
                id="free-hole-hatch"
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="8" height="8" fill="var(--svg-free-bg)" />
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="8"
                  stroke="var(--svg-free-stripe)"
                  strokeWidth="2.5"
                />
              </pattern>
            </defs>

            {/* Next Fit Pointer Marker */}
            {showNextFitPointer && (
              <g>
                <line
                  x1={toX(nextFitPointer)}
                  y1={10}
                  x2={toX(nextFitPointer)}
                  y2={BAR_Y}
                  stroke="#22D3EE"
                  strokeWidth={2}
                />
                <polygon
                  points={`${toX(nextFitPointer) - 5},${BAR_Y - 6} ${toX(nextFitPointer) + 5},${BAR_Y - 6} ${toX(nextFitPointer)},${BAR_Y}`}
                  fill="#22D3EE"
                />
                <text
                  x={Math.min(SVG_WIDTH - 48, Math.max(48, toX(nextFitPointer)))}
                  y={10}
                  textAnchor="middle"
                  fill="#22D3EE"
                  fontSize={10}
                  fontFamily="JetBrains Mono, monospace"
                >
                  NextFit @{nextFitPointer}
                </text>
              </g>
            )}

            {/* Memory Segments */}
            {segments.map((seg) => {
              const x = toX(seg.start);
              const w = Math.max(2, (seg.size / safeTotal) * BAR_WIDTH);
              const isAllocated = seg.kind === 'allocated';
              const isAffected = seg.id === affectedSegmentId;

              return (
                <g
                  key={seg.id}
                  onMouseEnter={() => setHoveredSegment(seg)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  onClick={() => setHoveredSegment(seg)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x}
                    y={BAR_Y}
                    width={w}
                    height={BAR_HEIGHT}
                    rx={4}
                    fill={isAllocated ? seg.color ?? '#818CF8' : 'url(#free-hole-hatch)'}
                    stroke={isAffected ? 'var(--accent)' : 'var(--gantt-seg-stroke)'}
                    strokeWidth={isAffected ? 2.5 : 1.5}
                  />
                  {w >= 46 && (
                    <>
                      <text
                        x={x + w / 2}
                        y={BAR_Y + BAR_HEIGHT / 2 - 4}
                        textAnchor="middle"
                        fill={isAllocated ? 'var(--svg-label-on-color)' : 'var(--svg-text-primary)'}
                        fontSize={12}
                        fontWeight={700}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {isAllocated ? seg.pid : 'FREE'}
                      </text>
                      <text
                        x={x + w / 2}
                        y={BAR_Y + BAR_HEIGHT / 2 + 12}
                        textAnchor="middle"
                        fill={isAllocated ? '#18181B' : 'var(--svg-text-secondary)'}
                        fontSize={10}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {seg.size} KB
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            {/* Address Ruler */}
            <line
              x1={PAD_X}
              y1={BAR_Y + BAR_HEIGHT + 10}
              x2={PAD_X + BAR_WIDTH}
              y2={BAR_Y + BAR_HEIGHT + 10}
              stroke="var(--svg-border)"
              strokeWidth={1}
            />
            {boundaries.map((addr, idx) => {
              const x = toX(addr);
              // Avoid overlapping labels on very close boundaries
              const prevAddr = idx > 0 ? boundaries[idx - 1]! : null;
              const tooClose =
                prevAddr !== null &&
                idx < boundaries.length - 1 &&
                toX(addr) - toX(prevAddr) < 28;
              return (
                <g key={addr}>
                  <line
                    x1={x}
                    y1={BAR_Y + BAR_HEIGHT + 6}
                    x2={x}
                    y2={BAR_Y + BAR_HEIGHT + 14}
                    stroke="var(--svg-text-muted)"
                    strokeWidth={1}
                  />
                  {!tooClose && (
                    <text
                      x={x}
                      y={BAR_Y + BAR_HEIGHT + 28}
                      textAnchor={
                        idx === 0
                          ? 'start'
                          : idx === boundaries.length - 1
                            ? 'end'
                            : 'middle'
                      }
                      fill="var(--svg-text-secondary)"
                      fontSize={10}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {addr}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Segment Inspector Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs font-mono-tabular">
          {hoveredSegment ? (
            <span className="text-[var(--text-primary)]">
              <strong>
                {hoveredSegment.kind === 'allocated' ? hoveredSegment.pid : 'FREE HOLE'}
              </strong>{' '}
              · Address [{hoveredSegment.start}, {hoveredSegment.end}) · Size:{' '}
              {hoveredSegment.size} KB (
              {((hoveredSegment.size / safeTotal) * 100).toFixed(1)}%)
            </span>
          ) : (
            <span className="text-[var(--text-muted)] font-sans">
              Hover or click any memory block or free hole to inspect exact [start, end) address bounds.
            </span>
          )}
          <span className="text-[var(--text-muted)]">
            Span: [0, {totalMemory}) KB
          </span>
        </div>
      </div>
    );
  }
);
