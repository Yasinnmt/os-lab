import { ArrowRight, Layers, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { PresetScenario } from '@/core/scheduling/types';
import { PRESET_SCENARIOS } from '@/data/presets/scenarios';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';

export function ScenariosPage() {
  const navigate = useNavigate();
  const loadScenario = useSchedulingStore((s) => s.loadScenario);
  const executeSimulation = useSchedulingStore((s) => s.executeSimulation);

  const handleLoad = (scenario: PresetScenario) => {
    loadScenario(scenario);
    executeSimulation('full');
    navigate('/scheduling');
  };

  return (
    <section aria-labelledby="scenarios-heading" className="space-y-6">
      <div>
        <h1 id="scenarios-heading" className="text-[28px] font-bold tracking-[-0.025em] text-gradient-hero">
          Learning Scenarios
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-2xl">
          Load curated workloads designed to expose classic CPU scheduling phenomena. Every loaded scenario remains editable in the Lab.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PRESET_SCENARIOS.map((scenario) => {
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
                <Badge tone="neutral" className="font-mono-tabular">
                  {scenario.processes.length} procs · {totalBurst}u total BT
                </Badge>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {scenario.description}
                  </p>

                  {/* Visual Burst Distribution Strip */}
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

                  {/* Learning Objective Box */}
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
                    onClick={() => handleLoad(scenario)}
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
