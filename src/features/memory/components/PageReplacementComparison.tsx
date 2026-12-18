import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  ALL_PAGE_REPLACEMENT_ALGORITHMS,
  PAGE_REPLACEMENT_METADATA,
  type PageReplacementAlgorithmId,
  type PageReplacementComparisonResult,
} from '@/core/memory/types';

interface PageReplacementComparisonProps {
  comparison: PageReplacementComparisonResult;
  activeAlgorithm: PageReplacementAlgorithmId;
  onSelectAlgorithm: (algo: PageReplacementAlgorithmId) => void;
}

export function PageReplacementComparison({
  comparison,
  activeAlgorithm,
  onSelectAlgorithm,
}: PageReplacementComparisonProps) {
  const rows = ALL_PAGE_REPLACEMENT_ALGORITHMS.map((id) => {
    const res = comparison.results[id];
    return {
      id,
      name: PAGE_REPLACEMENT_METADATA[id].name,
      faults: res.metrics.pageFaults,
      hits: res.metrics.pageHits,
      faultRate: res.metrics.faultRate,
      hitRatio: res.metrics.hitRatio,
    };
  });

  const minFaults = Math.min(...rows.map((r) => r.faults));

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>5-Algorithm Page Replacement Comparison</CardTitle>
          <Badge tone="neutral" className="font-mono-tabular">
            {comparison.frameCount} {comparison.frameCount === 1 ? 'Frame' : 'Frames'} ·{' '}
            {comparison.referenceString.length} Refs
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] text-left">
                <th className="py-2 pr-3 font-medium">Algorithm</th>
                <th className="py-2 px-2 font-medium text-right">Faults</th>
                <th className="py-2 px-2 font-medium text-right">Hits</th>
                <th className="py-2 px-2 font-medium text-right">Fault %</th>
                <th className="py-2 pl-2 font-medium text-right">Hit %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] font-mono-tabular">
              {rows.map((row) => {
                const isBest = row.faults === minFaults;
                const isActive = row.id === activeAlgorithm;
                return (
                  <tr
                    key={row.id}
                    onClick={() => onSelectAlgorithm(row.id)}
                    className={`cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-soft)]/60'
                        : 'hover:bg-[var(--surface-hover)]/50'
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-sans font-medium text-[var(--text-primary)]">
                      <div className="flex items-center gap-2">
                        <span>{row.name}</span>
                        {isBest && <Badge tone="success">Lowest</Badge>}
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-right text-[var(--danger)] font-semibold">
                      {row.faults}
                    </td>
                    <td className="py-2.5 px-2 text-right text-[var(--success)] font-semibold">
                      {row.hits}
                    </td>
                    <td className="py-2.5 px-2 text-right text-[var(--text-secondary)]">
                      {row.faultRate.toFixed(1)}%
                    </td>
                    <td className="py-2.5 pl-2 text-right text-[var(--text-secondary)]">
                      {row.hitRatio.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis
                dataKey="name"
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--border)' }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--border)' }}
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
              <Bar dataKey="faults" name="Page Faults" fill="#FB7185" radius={[4, 4, 0, 0]} />
              <Bar dataKey="hits" name="Page Hits" fill="#34D399" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
