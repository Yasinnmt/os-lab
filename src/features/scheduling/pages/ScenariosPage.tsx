import { ArrowRight, Layers } from 'lucide-react';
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
        <h1 id="scenarios-heading" className="text-[28px] font-bold tracking-tight">
          Learning Scenarios
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-2xl">
          Load predefined educational workloads designed to highlight specific CPU scheduling phenomena. Loaded datasets remain fully editable.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PRESET_SCENARIOS.map((scenario) => (
          <Card key={scenario.id} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                <CardTitle>{scenario.name}</CardTitle>
              </div>
              <Badge tone="neutral" className="font-mono-tabular">
                {scenario.processes.length} processes
              </Badge>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {scenario.description}
                </p>

                <div className="p-3 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                  <p className="text-[11px] font-semibold text-[var(--info)] uppercase tracking-wide">
                    Learning Objective
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {scenario.learningObjective}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-[var(--text-muted)] mr-1">
                    Recommended:
                  </span>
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
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {scenario.processes.map((proc) => (
                    <span
                      key={proc.pid}
                      className="text-[11px] font-mono-tabular px-1.5 py-0.5 rounded bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                    >
                      {proc.pid}:{proc.arrivalTime}/{proc.burstTime}
                    </span>
                  ))}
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
        ))}
      </div>
    </section>
  );
}
