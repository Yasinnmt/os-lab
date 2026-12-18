import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cpu,
  GitCompareArrows,
  HardDrive,
  Layers,
  Play,
  ShieldAlert,
  Workflow,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { runBankersSafety } from '@/core/deadlock/bankers';
import { runFifo } from '@/core/memory/pageReplacement';
import { runSimulation } from '@/core/scheduling/engine';
import {
  ALGORITHM_METADATA,
  ALL_ALGORITHMS,
  type SchedulingAlgorithmId,
} from '@/core/scheduling/types';
import { stepNextDeterministic } from '@/core/synchronization/engine';
import { createRaceConditionState } from '@/core/synchronization/problems';
import { PRESET_SCENARIOS } from '@/data/presets/scenarios';
import { CLASSIC_SILBERSCHATZ_BANKERS } from '@/features/deadlock/stores/deadlockStore';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';

type PreviewModuleId = 'scheduling' | 'memory' | 'deadlock' | 'synchronization';

interface OsModuleCard {
  id: PreviewModuleId;
  title: string;
  to: string;
  cta: string;
  badge: string;
  badgeTone: 'accent' | 'info' | 'warning' | 'success';
  stripClass: string;
  iconColorClass: string;
  icon: React.ComponentType<{ className?: string }>;
  highlights: string[];
  description: string;
}

const OS_MODULES: OsModuleCard[] = [
  {
    id: 'scheduling',
    title: 'CPU Scheduling',
    to: '/scheduling',
    cta: 'Open CPU Scheduling',
    badge: '5 Policies · Active',
    badgeTone: 'accent',
    stripClass: 'module-strip-indigo',
    iconColorClass: 'text-[var(--accent)]',
    icon: Cpu,
    highlights: ['Gantt Chart', 'Ready Queue', 'Context Switch'],
    description:
      'Simulate non-preemptive and preemptive CPU scheduling policies with reversible step-by-step playback and exact process/system metrics.',
  },
  {
    id: 'memory',
    title: 'Memory Management',
    to: '/memory',
    cta: 'Open Memory Lab',
    badge: 'Paging & Allocation',
    badgeTone: 'info',
    stripClass: 'module-strip-cyan',
    iconColorClass: 'text-[var(--info)]',
    icon: HardDrive,
    highlights: ['FIFO / OPT / LRU / Clock / LFU', "Belady's Anomaly", 'Fit & Compaction'],
    description:
      'Inspect frame replacement tables, Belady’s Anomaly sweeps, and proportional SVG contiguous memory maps with coalescing and compaction.',
  },
  {
    id: 'deadlock',
    title: 'Deadlock',
    to: '/deadlock',
    cta: 'Open Deadlock Lab',
    badge: 'Avoid · Detect · Prevent',
    badgeTone: 'warning',
    stripClass: 'module-strip-amber',
    iconColorClass: 'text-[var(--warning)]',
    icon: ShieldAlert,
    highlights: ["Banker's Algorithm", 'Interactive RAG SVG', '4 Coffman Conditions'],
    description:
      'Step through Banker’s Safety and Resource Request checks, detect single/multi-instance RAG cycles, and toggle Coffman prevention strategies.',
  },
  {
    id: 'synchronization',
    title: 'Process Synchronization',
    to: '/synchronization',
    cta: 'Open Sync Lab',
    badge: 'Dual-Mode Concurrency',
    badgeTone: 'success',
    stripClass: 'module-strip-emerald',
    iconColorClass: 'text-[var(--success)]',
    icon: Workflow,
    highlights: ['Race Condition / Mutex', 'Producer-Consumer', 'Readers-Writers & Dining'],
    description:
      'Run deterministic playback or manually interleave thread instructions across four classic OS concurrency problems with FIFO wait queues.',
  },
];

const BELADY_SEQ = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];

export function DashboardPage() {
  const navigate = useNavigate();
  const [previewTab, setPreviewTab] = useState<PreviewModuleId>('scheduling');
  const setAlgorithm = useSchedulingStore((s) => s.setAlgorithm);
  const executeSimulation = useSchedulingStore((s) => s.executeSimulation);

  // Authentic real-engine live previews for all 4 modules
  const livePreviews = useMemo(() => {
    const preemptionScenario = PRESET_SCENARIOS[4]!;
    const sched = runSimulation(preemptionScenario.processes, {
      algorithm: 'SRTF',
      quantum: 2,
      contextSwitchOverhead: 0,
    });

    const fifo3 = runFifo(3, BELADY_SEQ);
    const fifo4 = runFifo(4, BELADY_SEQ);

    const bankers = runBankersSafety(CLASSIC_SILBERSCHATZ_BANKERS);

    let unsafeSync = createRaceConditionState({ useMutex: false });
    while (!unsafeSync.isComplete && !unsafeSync.isDeadlocked) {
      unsafeSync = stepNextDeterministic(unsafeSync);
    }
    let safeSync = createRaceConditionState({ useMutex: true });
    while (!safeSync.isComplete && !safeSync.isDeadlocked) {
      safeSync = stepNextDeterministic(safeSync);
    }

    return { sched, fifo3, fifo4, bankers, unsafeSync, safeSync };
  }, []);

  const handleLaunchAlgorithm = (algo: SchedulingAlgorithmId) => {
    setAlgorithm(algo);
    executeSimulation('full');
    navigate('/scheduling');
  };

  return (
    <section aria-labelledby="dashboard-heading" className="space-y-8">
      {/* Hero Technical Workbench Intro */}
      <div className="rounded-[16px] hero-surface border border-[var(--border)] overflow-hidden relative">
        <div className="bg-tech-grid p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-8 items-center">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">OS Lab · V2 Multi-Module</Badge>
              <Badge tone="neutral" className="font-mono-tabular">
                100% Client-Side · Deterministic
              </Badge>
            </div>
            <h1
              id="dashboard-heading"
              className="text-[34px] sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.1] text-gradient-hero"
            >
              OS Lab Dashboard
            </h1>
            <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Interactive Operating Systems laboratory for CPU Scheduling, Memory Management, Deadlock analysis, and Process Synchronization — powered by deterministic step-by-step simulation engines.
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

          {/* Interactive 4-Module Authentic Live Engine Preview */}
          <div className="rounded-[12px] bg-[var(--surface-track)] border border-[var(--border)] p-4 space-y-3.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.28)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--success)] animate-soft-pulse" />
                <span className="text-xs font-semibold text-[var(--text-primary)] font-mono-tabular">
                  Live Engine Preview
                </span>
              </div>
              <div
                role="tablist"
                aria-label="Live engine preview module"
                className="inline-flex p-0.5 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[10px] font-mono-tabular"
              >
                {(
                  [
                    ['scheduling', 'CPU'],
                    ['memory', 'Mem'],
                    ['deadlock', 'DL'],
                    ['synchronization', 'Sync'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={previewTab === id}
                    onClick={() => setPreviewTab(id)}
                    className={`px-2 py-0.5 rounded-[5px] transition-colors cursor-pointer ${
                      previewTab === id
                        ? 'bg-[var(--accent)] text-white font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {previewTab === 'scheduling' && (
              <>
                <div
                  className="flex h-11 w-full rounded-[7px] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-1 gap-0.5"
                  aria-hidden="true"
                >
                  {livePreviews.sched.segments.map((seg) => {
                    const widthPct =
                      (seg.duration / livePreviews.sched.totalDuration) * 100;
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
                  <span>SRTF Preemption · 0 → {livePreviews.sched.totalDuration}u</span>
                  <span>{livePreviews.sched.contextSwitchCount} switches</span>
                </div>
              </>
            )}

            {previewTab === 'memory' && (
              <>
                <div className="space-y-2 font-mono-tabular text-[11px]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-20 text-[var(--text-secondary)]">FIFO 3 fr</span>
                    <div className="flex-1 h-4 rounded bg-[var(--bg-primary)] overflow-hidden p-0.5">
                      <div
                        className="h-full rounded-sm bg-[var(--info)]"
                        style={{ width: `${(livePreviews.fifo3.metrics.pageFaults / 12) * 100}%` }}
                      />
                    </div>
                    <span className="w-16 text-right font-semibold text-[var(--text-primary)]">
                      {livePreviews.fifo3.metrics.pageFaults} faults
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-20 text-[var(--text-secondary)]">FIFO 4 fr</span>
                    <div className="flex-1 h-4 rounded bg-[var(--bg-primary)] overflow-hidden p-0.5">
                      <div
                        className="h-full rounded-sm bg-[var(--danger)]"
                        style={{ width: `${(livePreviews.fifo4.metrics.pageFaults / 12) * 100}%` }}
                      />
                    </div>
                    <span className="w-16 text-right font-semibold text-[var(--danger)]">
                      {livePreviews.fifo4.metrics.pageFaults} faults
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[var(--text-muted)]">
                  <span>Belady&apos;s Anomaly (12 refs)</span>
                  <span className="text-[var(--warning)]">+1 fault with +1 frame</span>
                </div>
              </>
            )}

            {previewTab === 'deadlock' && (
              <>
                <div className="flex flex-wrap items-center justify-center gap-1.5 py-1.5 font-mono-tabular">
                  {livePreviews.bankers.safeSequence.map((pid, idx) => (
                    <span key={pid} className="inline-flex items-center gap-1">
                      {idx > 0 && (
                        <ArrowRight className="w-3 h-3 text-[var(--text-muted)]" />
                      )}
                      <Badge tone="success">{pid}</Badge>
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[var(--text-muted)]">
                  <span>Banker&apos;s Safety · Silberschatz</span>
                  <span>Work = [{livePreviews.bankers.finalWork.join(', ')}]</span>
                </div>
              </>
            )}

            {previewTab === 'synchronization' && (
              <>
                <div className="grid grid-cols-2 gap-2 font-mono-tabular text-[11px]">
                  <div className="p-2 rounded-[7px] bg-[var(--danger)]/10 border border-[var(--danger)]/30 flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">No Mutex</span>
                    <span className="font-bold text-[var(--danger)]">
                      counter = {livePreviews.unsafeSync.shared.counter}
                    </span>
                  </div>
                  <div className="p-2 rounded-[7px] bg-[var(--success)]/10 border border-[var(--success)]/30 flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Mutex ON</span>
                    <span className="font-bold text-[var(--success)]">
                      counter = {livePreviews.safeSync.shared.counter}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[var(--text-muted)]">
                  <span>2 Threads · LOAD→ADD→STORE</span>
                  <span>Lost Update prevented</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Four OS Lab Module Launch Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)] tracking-tight">
            OS Lab Modules
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Four core Operating Systems domains · Press{' '}
            <span className="kbd-chip">Ctrl K</span> to quick jump
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {OS_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Card
                key={mod.id}
                className="group flex flex-col justify-between surface-card-interactive overflow-hidden"
              >
                <div className={`h-[2px] w-full ${mod.stripClass}`} aria-hidden="true" />
                <CardHeader>
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border)] flex items-center justify-center">
                        <Icon className={`w-4 h-4 ${mod.iconColorClass}`} aria-hidden="true" />
                      </div>
                      <CardTitle>{mod.title}</CardTitle>
                    </div>
                    <Badge tone={mod.badgeTone}>{mod.badge}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {mod.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {mod.highlights.map((tag) => (
                      <Badge key={tag} tone="neutral" className="font-mono-tabular">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Link to={mod.to} className="inline-block">
                    <Button variant="secondary" size="sm">
                      {mod.cta}
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Explore & Learn Workspaces */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="flex flex-col justify-between surface-card-interactive">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-[7px] bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-center">
                <GitCompareArrows className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              </div>
              <CardTitle>Scheduling Comparison</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Run all five scheduling algorithms on the exact same dataset with shared Round Robin Quantum and Context Switch Overhead, complete with aligned Gantt timelines.
            </p>
            <Link to="/comparison" className="inline-block">
              <Button variant="secondary" size="sm">
                Compare Algorithms
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between surface-card-interactive">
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
              Load curated workloads across all 4 OS modules — from Convoy Effect and Belady’s Anomaly to Safe Multi-Instance Cycles and Lost Updates.
            </p>
            <Link to="/scenarios" className="inline-block">
              <Button variant="secondary" size="sm">
                View Scenarios
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between surface-card-interactive">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-[7px] bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-center">
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              </div>
              <CardTitle>Reference Guides</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Study selection principles, formulas, Banker’s matrices, RAG detection rules, semaphore queues, advantages, and trade-offs.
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

      {/* Supported CPU Scheduling Algorithms Interactive Matrix */}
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
                className="group text-left p-4 rounded-[12px] surface-card surface-card-interactive border border-[var(--border)] cursor-pointer flex flex-col justify-between gap-3"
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
