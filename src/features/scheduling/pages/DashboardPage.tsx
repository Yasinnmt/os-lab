import { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cpu,
  GitCompareArrows,
  Layers,
  Play,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { runSimulation } from '@/core/scheduling/engine';
import {
  ALGORITHM_METADATA,
  ALL_ALGORITHMS,
  type SchedulingAlgorithmId,
} from '@/core/scheduling/types';
import { PRESET_SCENARIOS } from '@/data/presets/scenarios';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';

export function DashboardPage() {
  const navigate = useNavigate();
  const setAlgorithm = useSchedulingStore((s) => s.setAlgorithm);
  const executeSimulation = useSchedulingStore((s) => s.executeSimulation);

  // Real deterministic preview from the Preemption scenario (SRTF)
  const preview = useMemo(() => {
    const preemptionScenario = PRESET_SCENARIOS[4]!;
    return runSimulation(preemptionScenario.processes, {
      algorithm: 'SRTF',
      quantum: 2,
      contextSwitchOverhead: 0,
    });
  }, []);

  const handleLaunchAlgorithm = (algo: SchedulingAlgorithmId) => {
    setAlgorithm(algo);
    executeSimulation('full');
    navigate('/scheduling');
  };

  return (
    <section aria-labelledby="dashboard-heading" className="space-y-8">
      {/* Hero Technical Workbench Intro */}
      <div className="rounded-[12px] surface-card border border-[var(--border)] overflow-hidden relative">
        <div className="bg-tech-grid p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-8 items-center">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">CPU Scheduling · V1</Badge>
              <Badge tone="neutral" className="font-mono-tabular">
                100% Client-Side · Deterministic
              </Badge>
            </div>
            <h1
              id="dashboard-heading"
              className="text-[32px] font-bold tracking-tight leading-[1.15] text-[var(--text-primary)]"
            >
              OS Lab Dashboard
            </h1>
            <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Simulate five core CPU scheduling policies, step backward and forward through every Ready Queue transition, and benchmark turnaround, waiting, and response times on identical workloads.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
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

          {/* Live Authentic Engine Preview Card */}
          <div className="rounded-[10px] bg-[#080C10]/95 border border-[var(--border)] p-4 space-y-3 shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
                <span className="text-xs font-semibold text-[var(--text-primary)] font-mono-tabular">
                  Live Engine Preview · SRTF Preemption
                </span>
              </div>
              <span className="text-[11px] font-mono-tabular text-[var(--text-muted)]">
                0 → {preview.totalDuration}u
              </span>
            </div>

            {/* Proportional Live Mini-Gantt Bar */}
            <div
              className="flex h-11 w-full rounded-[7px] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-1 gap-0.5"
              aria-hidden="true"
            >
              {preview.segments.map((seg) => {
                const widthPct = (seg.duration / preview.totalDuration) * 100;
                return (
                  <div
                    key={seg.id}
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: seg.color,
                    }}
                    className="h-full rounded-[4px] flex items-center justify-center text-[11px] font-mono-tabular font-bold text-[#0B0F14] overflow-hidden"
                    title={`${seg.pid} [${seg.startTime}, ${seg.endTime}]`}
                  >
                    {widthPct >= 9 ? seg.pid : ''}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[var(--text-muted)]">
              <span>{preview.inputProcesses.length} processes</span>
              <span>{preview.segments.length} segments</span>
              <span>{preview.contextSwitchCount} switches</span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Workspaces Bento */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="flex flex-col justify-between hover:border-[#364759] transition-colors">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-[7px] bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-center">
                <GitCompareArrows className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              </div>
              <CardTitle>Algorithm Comparison</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Run all five algorithms on the exact same dataset with shared Round Robin Quantum and Context Switch Overhead, complete with aligned Gantt timelines.
            </p>
            <Link to="/comparison" className="inline-block">
              <Button variant="secondary" size="sm">
                Compare Algorithms
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between hover:border-[#364759] transition-colors">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-[7px] bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-center">
                <Layers className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              </div>
              <CardTitle>Learning Scenarios</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Load seven curated workloads demonstrating the Convoy Effect, Preemption, Short vs Long Jobs, Time Quantum trade-offs, and Context Switch costs.
            </p>
            <Link to="/scenarios" className="inline-block">
              <Button variant="secondary" size="sm">
                View 7 Scenarios
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between hover:border-[#364759] transition-colors">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-[7px] bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-center">
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              </div>
              <CardTitle>Algorithm Reference</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Study selection principles, preemptive vs non-preemptive semantics, the HRRN Response Ratio formula, advantages, and limitations.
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

      {/* Supported Algorithms Interactive Matrix */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)] tracking-tight">
            Supported Scheduling Algorithms
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Click any policy to launch directly in the Lab
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ALL_ALGORITHMS.map((id) => {
            const meta = ALGORITHM_METADATA[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleLaunchAlgorithm(id)}
                className="group text-left p-4 rounded-[10px] surface-card border border-[var(--border)] hover:border-[var(--accent)]/50 transition-all duration-150 cursor-pointer flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular font-bold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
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
                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors">
                  <span>Launch in Lab</span>
                  <Play className="w-3 h-3" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
