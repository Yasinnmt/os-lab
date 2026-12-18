import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { COFFMAN_CONDITIONS } from '@/core/deadlock/coffman';
import { type CoffmanPreventionConfig } from '@/core/deadlock/types';
import { useDeadlockStore } from '@/features/deadlock/stores/deadlockStore';

const CONDITION_KEY_MAP: Record<string, keyof CoffmanPreventionConfig> = {
  MUTUAL_EXCLUSION: 'breakMutualExclusion',
  HOLD_AND_WAIT: 'breakHoldAndWait',
  NO_PREEMPTION: 'breakNoPreemption',
  CIRCULAR_WAIT: 'breakCircularWait',
};

export function CoffmanWorkspace() {
  const {
    coffmanConfig,
    coffmanResult,
    coffmanStepIndex,
    toggleCoffmanCondition,
    coffmanNextStep,
    coffmanPrevStep,
    coffmanReset,
  } = useDeadlockStore();

  const activeStep = coffmanResult.steps[coffmanStepIndex];

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div
        role="status"
        className={`p-3.5 rounded-[10px] border text-xs flex items-start gap-2.5 ${
          coffmanResult.deadlocked
            ? 'bg-[var(--danger)]/12 border-[var(--danger)]/35'
            : 'bg-[var(--success)]/10 border-[var(--success)]/35'
        }`}
      >
        {coffmanResult.deadlocked ? (
          <ShieldAlert className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5" />
        ) : (
          <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
        )}
        <div className="space-y-0.5">
          <div className="font-semibold text-[var(--text-primary)]">
            {coffmanResult.deadlocked
              ? 'Deadlock Occurs — All 4 Coffman Conditions Hold'
              : 'Deadlock-Free — Necessary Condition Broken'}
          </div>
          <p className="text-[var(--text-secondary)]">{coffmanResult.summary}</p>
        </div>
      </div>

      {/* Four Coffman Condition Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {COFFMAN_CONDITIONS.map((cond) => {
          const configKey = CONDITION_KEY_MAP[cond.id]!;
          const isBroken = coffmanConfig[configKey];
          return (
            <Card
              key={cond.id}
              className={
                isBroken ? 'border-[var(--success)]/45 bg-[var(--success)]/5' : ''
              }
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{cond.name}</CardTitle>
                  <Badge tone={isBroken ? 'success' : 'danger'}>
                    {isBroken ? 'Broken (Prevented)' : 'Active'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">
                    Prevention Strategy:
                  </span>{' '}
                  <span className="text-[var(--accent)] font-medium">
                    {cond.strategyName}
                  </span>
                </div>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {cond.howItBreaks}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  <strong>OS Trade-off:</strong> {cond.tradeOff}
                </p>
                <Button
                  variant={isBroken ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => toggleCoffmanCondition(configKey)}
                >
                  {isBroken ? `Restore ${cond.name}` : `Break ${cond.name}`}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Synchronized Step-by-Step Execution Trace */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CardTitle>Live Execution Trace (P1 &amp; P2 on R1, R2)</CardTitle>
              <Badge tone="neutral" className="font-mono-tabular">
                Step {coffmanStepIndex + 1} / {coffmanResult.steps.length}
              </Badge>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                onClick={coffmanPrevStep}
                disabled={coffmanStepIndex <= 0}
                aria-label="Previous Coffman Step"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={coffmanNextStep}
                disabled={coffmanStepIndex >= coffmanResult.steps.length - 1}
                aria-label="Next Coffman Step"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={coffmanReset}
                aria-label="Reset Coffman Trace"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {coffmanResult.steps.slice(0, coffmanStepIndex + 1).map((step) => (
            <div
              key={step.stepIndex}
              className={`p-3 rounded-[8px] border text-xs flex flex-wrap items-center justify-between gap-2 ${
                step.status === 'deadlock'
                  ? 'bg-[var(--danger)]/12 border-[var(--danger)]/35'
                  : step.status === 'completed'
                    ? 'bg-[var(--success)]/10 border-[var(--success)]/30'
                    : 'bg-[var(--surface-elevated)] border-[var(--border-subtle)]'
              }`}
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 font-mono-tabular">
                  <Badge tone="neutral">t={step.stepIndex}</Badge>
                  <span className="font-bold text-[var(--text-primary)]">
                    {step.actor}: {step.action}
                  </span>
                </div>
                <p className="text-[var(--text-secondary)]">{step.explanation}</p>
              </div>
              <div className="flex items-center gap-2 font-mono-tabular text-[11px]">
                <Badge tone="info">
                  P1 holds: {step.heldResources.P1?.join(',') || 'none'}
                </Badge>
                <Badge tone="info">
                  P2 holds: {step.heldResources.P2?.join(',') || 'none'}
                </Badge>
              </div>
            </div>
          ))}

          {activeStep && activeStep.status === 'completed' && !coffmanResult.deadlocked && (
            <div className="flex items-center gap-2 text-xs text-[var(--success)] font-medium">
              <CheckCircle2 className="w-4 h-4" />
              All processes completed without deadlock.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
