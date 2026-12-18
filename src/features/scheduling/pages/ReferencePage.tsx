import { useState } from 'react';
import { AlertTriangle, ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { SchedulingAlgorithmId } from '@/core/scheduling/types';
import type { OsModuleFilter } from '@/data/presets/v2Scenarios';
import { ALGORITHM_REFERENCES } from '@/data/references/algorithms';
import { V2_REFERENCES } from '@/data/references/v2References';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';

const MODULE_FILTERS: { id: OsModuleFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'scheduling', label: 'CPU Scheduling' },
  { id: 'memory', label: 'Memory Management' },
  { id: 'deadlock', label: 'Deadlock' },
  { id: 'synchronization', label: 'Synchronization' },
];

export function ReferencePage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<OsModuleFilter>('all');
  const setAlgorithm = useSchedulingStore((s) => s.setAlgorithm);
  const executeSimulation = useSchedulingStore((s) => s.executeSimulation);

  const handleTryInLab = (algo: SchedulingAlgorithmId) => {
    setAlgorithm(algo);
    executeSimulation('full');
    navigate('/scheduling');
  };

  const showScheduling = filter === 'all' || filter === 'scheduling';
  const filteredV2 = V2_REFERENCES.filter(
    (doc) => filter === 'all' || doc.module === filter
  );

  return (
    <section aria-labelledby="reference-heading" className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <h1
            id="reference-heading"
            className="text-[28px] font-bold tracking-[-0.025em] text-gradient-hero"
          >
            Algorithm Reference
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-2xl">
            Concise technical documentation across CPU Scheduling, Memory Management, Deadlock, and Process Synchronization matched directly to engine semantics.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter reference guides by OS module"
          className="inline-flex flex-wrap p-1 rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--border)] self-start"
        >
          {MODULE_FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {showScheduling &&
          ALGORITHM_REFERENCES.map((doc) => (
            <Card key={doc.id} id={`algo-${doc.id.toLowerCase()}`} className="scroll-mt-20">
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="w-7 h-7 rounded-[7px] bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-center shrink-0">
                    <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  </div>
                  <CardTitle>
                    <span className="font-mono-tabular text-[var(--accent)] mr-2">
                      {doc.name}
                    </span>
                    {doc.fullName}
                  </CardTitle>
                  <Badge
                    tone={doc.classification === 'preemptive' ? 'warning' : 'info'}
                  >
                    {doc.classification === 'preemptive'
                      ? 'Preemptive'
                      : 'Non-Preemptive'}
                  </Badge>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleTryInLab(doc.id)}
                >
                  Try in Lab
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Button>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-[8px] bg-[var(--bg-primary)]/60 border border-[var(--border-subtle)] space-y-1.5">
                    <h3 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Core Selection Principle
                    </h3>
                    <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                      {doc.selectionPrinciple}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-[8px] bg-[var(--bg-primary)]/60 border border-[var(--border-subtle)] space-y-1.5">
                    <h3 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      How It Works
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {doc.howItWorks}
                    </p>
                  </div>
                </div>

                {doc.formula && (
                  <div className="p-3.5 rounded-[10px] bg-[var(--surface-track)] border border-[var(--info)]/30 space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--info)]">
                      Mathematical Formula
                    </p>
                    <code className="block font-mono-tabular text-sm text-[var(--text-primary)]">
                      {doc.formula}
                    </code>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-[var(--success)] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Advantages
                    </h3>
                    <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {doc.advantages.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="w-1 h-1 rounded-full bg-[var(--success)] mt-1.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-[var(--warning)] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      Limitations
                    </h3>
                    <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {doc.limitations.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="w-1 h-1 rounded-full bg-[var(--warning)] mt-1.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

        {filteredV2.map((doc) => (
          <Card key={doc.id} id={`ref-${doc.id}`} className="scroll-mt-20">
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="w-7 h-7 rounded-[7px] bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-center shrink-0">
                  <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                </div>
                <CardTitle>
                  <span className="font-mono-tabular text-[var(--accent)] mr-2">
                    {doc.name}
                  </span>
                  {doc.fullName}
                </CardTitle>
                <Badge
                  tone={
                    doc.module === 'memory'
                      ? 'info'
                      : doc.module === 'deadlock'
                        ? 'warning'
                        : 'success'
                  }
                >
                  {doc.categoryBadge}
                </Badge>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate(doc.route)}
              >
                Open Lab
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-[8px] bg-[var(--bg-primary)]/60 border border-[var(--border-subtle)] space-y-1.5">
                  <h3 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Core Principle
                  </h3>
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                    {doc.selectionPrinciple}
                  </p>
                </div>

                <div className="p-3.5 rounded-[8px] bg-[var(--bg-primary)]/60 border border-[var(--border-subtle)] space-y-1.5">
                  <h3 className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    How It Works
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {doc.howItWorks}
                  </p>
                </div>
              </div>

              {doc.formula && (
                <div className="p-3.5 rounded-[10px] bg-[var(--surface-track)] border border-[var(--info)]/30 space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--info)]">
                    Formula / Semantics
                  </p>
                  <code className="block font-mono-tabular text-sm text-[var(--text-primary)]">
                    {doc.formula}
                  </code>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[var(--success)] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Advantages
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {doc.advantages.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="w-1 h-1 rounded-full bg-[var(--success)] mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[var(--warning)] flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    Limitations
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {doc.limitations.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="w-1 h-1 rounded-full bg-[var(--warning)] mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
