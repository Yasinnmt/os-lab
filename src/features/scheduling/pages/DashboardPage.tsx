import {
  ArrowRight,
  BookOpen,
  Cpu,
  GitCompareArrows,
  Layers,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ALGORITHM_METADATA, ALL_ALGORITHMS } from '@/core/scheduling/types';

export function DashboardPage() {
  return (
    <section aria-labelledby="dashboard-heading" className="space-y-8">
      {/* Intro Header */}
      <div className="p-6 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] space-y-4">
        <div className="flex items-center gap-2">
          <Badge tone="accent">CPU Scheduling Module · V1</Badge>
          <Badge tone="neutral">Deterministic Client-Side Engine</Badge>
        </div>
        <h1
          id="dashboard-heading"
          className="text-[32px] font-bold tracking-tight leading-tight text-[var(--text-primary)]"
        >
          OS Lab Dashboard
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          Experiment with CPU scheduling algorithms, inspect step-by-step Ready Queue and process state transitions, analyze performance metrics, and compare policies side by side.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link to="/scheduling">
            <Button variant="primary">
              <Cpu className="w-4 h-4" aria-hidden="true" />
              Open CPU Scheduling Lab
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Link>
          <Link to="/scenarios">
            <Button variant="secondary">
              <Layers className="w-4 h-4" aria-hidden="true" />
              Browse Learning Scenarios
            </Button>
          </Link>
        </div>
      </div>

      {/* Primary Workspaces */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center gap-2">
              <GitCompareArrows className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <CardTitle>Algorithm Comparison</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Execute all five algorithms on the exact same dataset with shared Round Robin Quantum and Context Switch Overhead.
            </p>
            <Link to="/comparison" className="inline-block">
              <Button variant="secondary" size="sm">
                Compare Algorithms
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <CardTitle>Learning Scenarios</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Explore seven curated workloads covering the Convoy Effect, Preemption, Time Quantum Impact, and Context Switch Overhead.
            </p>
            <Link to="/scenarios" className="inline-block">
              <Button variant="secondary" size="sm">
                View 7 Scenarios
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <CardTitle>Algorithm Reference</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Review scheduling classifications, core selection principles, HRRN response ratio formula, advantages, and limitations.
            </p>
            <Link to="/reference" className="inline-block">
              <Button variant="secondary" size="sm">
                Read Reference
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Supported Algorithms Overview */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Supported Scheduling Algorithms
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ALL_ALGORITHMS.map((id) => {
            const meta = ALGORITHM_METADATA[id];
            return (
              <div
                key={id}
                className="p-4 rounded-[10px] bg-[var(--surface)] border border-[var(--border)] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular font-bold text-sm text-[var(--text-primary)]">
                    {meta.name}
                  </span>
                  <Badge
                    tone={meta.classification === 'preemptive' ? 'warning' : 'info'}
                  >
                    {meta.classification === 'preemptive' ? 'Preempt' : 'Non-Preempt'}
                  </Badge>
                </div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  {meta.fullName}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {meta.shortPrinciple}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
