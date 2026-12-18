import { AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { type BeladySweepResult } from '@/core/memory/types';

interface BeladyExplorerProps {
  sweep: BeladySweepResult;
  onLoadBeladyPreset: () => void;
}

export function BeladyExplorer({ sweep, onLoadBeladyPreset }: BeladyExplorerProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardTitle>Belady&apos;s Anomaly Explorer</CardTitle>
            {sweep.anomalyDetected ? (
              <Badge tone="warning">Anomaly Detected</Badge>
            ) : (
              <Badge tone="success">No Anomaly in 1–{sweep.maxFrames} Frames</Badge>
            )}
          </div>
          <Button variant="secondary" size="sm" onClick={onLoadBeladyPreset}>
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Load Classic Belady Sequence
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {sweep.anomalyDetected ? (
          <div
            role="status"
            className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[var(--warning)]/10 border border-[var(--warning)]/30 text-xs text-[var(--text-primary)]"
          >
            <AlertTriangle
              className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-semibold">
                Belady&apos;s Anomaly observed in FIFO!
              </p>
              <p className="text-[var(--text-secondary)]">
                Increasing physical frames caused <strong>more</strong> FIFO page faults:{' '}
                {sweep.anomalyTransitions
                  .map(
                    (t) =>
                      `${t.fromFrames} → ${t.toFrames} frames (${t.fromFaults} → ${t.toFaults} faults)`
                  )
                  .join('; ')}
                . Stack algorithms (LRU and OPT) remain monotonically non-increasing.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <CheckCircle2
              className="w-4 h-4 text-[var(--success)] shrink-0"
              aria-hidden="true"
            />
            <span>
              FIFO faults did not increase with more frames on this reference string. Load the classic Belady sequence (<code className="font-mono-tabular">1,2,3,4,1,2,5,1,2,3,4,5</code>) to observe 9 faults at 3 frames rising to 10 faults at 4 frames.
            </span>
          </div>
        )}

        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={[...sweep.points]}
              margin={{ top: 8, right: 16, left: -8, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis
                dataKey="frameCount"
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                label={{
                  value: 'Frames',
                  position: 'insideBottomRight',
                  offset: -4,
                  fill: 'var(--text-muted)',
                  fontSize: 11,
                }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                label={{
                  value: 'Faults',
                  angle: -90,
                  position: 'insideLeft',
                  fill: 'var(--text-muted)',
                  fontSize: 11,
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: 'var(--border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Line
                type="monotone"
                dataKey="fifoFaults"
                name="FIFO Faults"
                stroke="#FB7185"
                strokeWidth={2.5}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="lruFaults"
                name="LRU Faults"
                stroke="#818CF8"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="optFaults"
                name="OPT Faults"
                stroke="#34D399"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
