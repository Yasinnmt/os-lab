import { useState } from 'react';
import { ArrowRight, Layers, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { PresetScenario } from '@/core/scheduling/types';
import { PRESET_SCENARIOS } from '@/data/presets/scenarios';
import {
  type OsModuleFilter,
  V2_PRESET_SCENARIOS,
  type V2PresetScenario,
} from '@/data/presets/v2Scenarios';
import { useDeadlockStore } from '@/features/deadlock/stores/deadlockStore';
import { useMemoryStore } from '@/features/memory/stores/memoryStore';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';
import { useSynchronizationStore } from '@/features/synchronization/stores/synchronizationStore';

const MODULE_FILTERS: { id: OsModuleFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'scheduling', label: 'CPU Scheduling' },
  { id: 'memory', label: 'Memory Management' },
  { id: 'deadlock', label: 'Deadlock' },
  { id: 'synchronization', label: 'Synchronization' },
];

const MODULE_BADGE: Record<
  Exclude<OsModuleFilter, 'all'>,
  { label: string; tone: 'accent' | 'info' | 'warning' | 'success' }
> = {
  scheduling: { label: 'CPU Scheduling', tone: 'accent' },
  memory: { label: 'Memory Management', tone: 'info' },
  deadlock: { label: 'Deadlock', tone: 'warning' },
  synchronization: { label: 'Synchronization', tone: 'success' },
};

export function ScenariosPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<OsModuleFilter>('all');

  const loadSchedulingScenario = useSchedulingStore((s) => s.loadScenario);
  const executeScheduling = useSchedulingStore((s) => s.executeSimulation);

  const loadPageReplacementPreset = useMemoryStore((s) => s.loadPageReplacementPreset);
  const loadAllocationPreset = useMemoryStore((s) => s.loadAllocationPreset);

  const loadBankersPreset = useDeadlockStore((s) => s.loadBankersPreset);
  const loadRagPreset = useDeadlockStore((s) => s.loadRagPreset);
  const loadCoffmanPreset = useDeadlockStore((s) => s.loadCoffmanPreset);

  const loadSyncPreset = useSynchronizationStore((s) => s.loadSyncPreset);

  const handleLoadScheduling = (scenario: PresetScenario) => {
    loadSchedulingScenario(scenario);
    executeScheduling('full');
    navigate('/scheduling');
  };

  const handleLoadV2 = (scenario: V2PresetScenario) => {
    if (scenario.module === 'memory') {
      if (scenario.subTab === 'page-replacement') {
        loadPageReplacementPreset(
          scenario.name,
          scenario.frameCount,
          scenario.referenceString,
          scenario.algorithm
        );
      } else {
        loadAllocationPreset(
          scenario.name,
          scenario.totalMemory,
          scenario.operations,
          scenario.algorithm
        );
      }
      navigate('/memory');
      return;
    }

    if (scenario.module === 'deadlock') {
      if (scenario.subTab === 'bankers') {
        loadBankersPreset(scenario.name, scenario.state);
      } else if (scenario.subTab === 'rag') {
        loadRagPreset(scenario.name, scenario.graph);
      } else {
        loadCoffmanPreset(scenario.name, scenario.config);
      }
      navigate('/deadlock');
      return;
    }

    loadSyncPreset(scenario.name, scenario.problem, scenario.overrides);
    navigate('/synchronization');
  };

  const showScheduling = filter === 'all' || filter === 'scheduling';
  const filteredV2 = V2_PRESET_SCENARIOS.filter(
    (s) => filter === 'all' || s.module === filter
  );

  return (
    <section aria-labelledby="scenarios-heading" className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <h1
            id="scenarios-heading"
            className="text-[28px] font-bold tracking-[-0.025em] text-gradient-hero"
          >
            Learning Scenarios
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-2xl">
            Load curated workloads across all four OS Lab modules. Every scenario opens directly in its target lab and remains editable.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter scenarios by OS module"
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {showScheduling &&
          PRESET_SCENARIOS.map((scenario) => {
            const totalBurst = scenario.processes.reduce((s, p) => s + p.burstTime, 0);
            return (
              <Card
                key={scenario.id}
                className="flex flex-col surface-card-interactive"
              >
                <CardHeader>
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-[7px] bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-center shrink-0">
                      <Layers className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    </div>
                    <CardTitle>{scenario.name}</CardTitle>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge tone="accent">CPU Scheduling</Badge>
                    <Badge tone="neutral" className="font-mono-tabular">
                      {scenario.processes.length} procs · {totalBurst}u
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3.5">
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {scenario.description}
                    </p>

                    <div className="space-y-1.5">
                      <div
                        className="flex h-2.5 w-full rounded-full overflow-hidden bg-[var(--bg-primary)] gap-0.5 p-0.5 border border-[var(--border-subtle)]"
                        aria-hidden="true"
                      >
                        {scenario.processes.map((proc) => (
                          <div
                            key={proc.pid}
                            style={{
                              width: `${(proc.burstTime / totalBurst) * 100}%`,
                              backgroundColor: proc.color,
                            }}
                            className="h-full rounded-full"
                            title={`${proc.pid}: AT=${proc.arrivalTime}, BT=${proc.burstTime}`}
                          />
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {scenario.processes.map((proc) => (
                          <span
                            key={proc.pid}
                            className="inline-flex items-center gap-1 text-[11px] font-mono-tabular px-1.5 py-0.5 rounded bg-[var(--bg-primary)]/80 text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: proc.color }}
                            />
                            {proc.pid} ({proc.arrivalTime},{proc.burstTime})
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded-[8px] bg-[var(--bg-primary)]/70 border border-[var(--border-subtle)] flex items-start gap-2">
                      <Target
                        className="w-3.5 h-3.5 text-[var(--info)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-[10px] font-semibold text-[var(--info)] uppercase tracking-wider">
                          Learning Objective
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                          {scenario.learningObjective}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {scenario.recommendedAlgorithms.map((algo) => (
                        <Badge key={algo} tone="accent" className="font-mono-tabular">
                          {algo}
                        </Badge>
                      ))}
                      {scenario.defaultConfig?.contextSwitchOverhead ? (
                        <Badge tone="warning" className="font-mono-tabular">
                          CS={scenario.defaultConfig.contextSwitchOverhead}
                        </Badge>
                      ) : null}
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleLoadScheduling(scenario)}
                    >
                      Load Scenario
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}

        {filteredV2.map((scenario) => {
          const modMeta = MODULE_BADGE[scenario.module];
          return (
            <Card
              key={scenario.id}
              className="flex flex-col surface-card-interactive"
            >
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-[7px] bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-center shrink-0">
                    <Layers className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  </div>
                  <CardTitle>{scenario.name}</CardTitle>
                </div>
                <Badge tone={modMeta.tone}>{modMeta.label}</Badge>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {scenario.description}
                  </p>

                  <div className="p-3 rounded-[8px] bg-[var(--bg-primary)]/70 border border-[var(--border-subtle)] flex items-start gap-2">
                    <Target
                      className="w-3.5 h-3.5 text-[var(--info)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[10px] font-semibold text-[var(--info)] uppercase tracking-wider">
                        Learning Objective
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                        {scenario.learningObjective}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {scenario.tags.map((tag) => (
                      <Badge key={tag} tone="neutral" className="font-mono-tabular">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleLoadV2(scenario)}
                  >
                    Load Scenario
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
