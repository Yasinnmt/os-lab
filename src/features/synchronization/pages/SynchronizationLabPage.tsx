import { useEffect } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import {
  type DiningStrategy,
  type ReadersWritersPolicy,
} from '@/core/synchronization/problems';
import { type SyncProblemId } from '@/core/synchronization/types';
import { SyncDualControlBar } from '@/features/synchronization/components/SyncDualControlBar';
import { SyncProblemVisualizer } from '@/features/synchronization/components/SyncProblemVisualizer';
import { SyncThreadAndPrimitivesView } from '@/features/synchronization/components/SyncThreadAndPrimitivesView';
import { useSynchronizationStore } from '@/features/synchronization/stores/synchronizationStore';

const PROBLEM_TABS: { id: SyncProblemId; label: string }[] = [
  { id: 'RACE_CONDITION', label: 'Race Condition' },
  { id: 'PRODUCER_CONSUMER', label: 'Producer-Consumer' },
  { id: 'READERS_WRITERS', label: 'Readers-Writers' },
  { id: 'DINING_PHILOSOPHERS', label: 'Dining Philosophers' },
];

export function SynchronizationLabPage() {
  const {
    activeProblem,
    activeScenarioName,
    raceUseMutex,
    bufferCapacity,
    rwPolicy,
    philosopherCount,
    diningStrategy,
    history,
    isPlaying,
    speed,
    setActiveProblem,
    setRaceUseMutex,
    setBufferCapacity,
    setRwPolicy,
    setPhilosopherCount,
    setDiningStrategy,
    nextAutoStep,
  } = useSynchronizationStore();

  const currentState = history.states[history.currentIndex]!;

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      nextAutoStep();
    }, Math.round(750 / speed));
    return () => window.clearInterval(id);
  }, [isPlaying, speed, nextAutoStep]);

  return (
    <section aria-labelledby="sync-lab-heading" className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge tone="success">Process Synchronization</Badge>
            {activeScenarioName && (
              <Badge tone="accent">Scenario: {activeScenarioName}</Badge>
            )}
          </div>
          <h1
            id="sync-lab-heading"
            className="text-2xl font-bold tracking-tight text-[var(--text-primary)]"
          >
            Process Synchronization Lab
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            Step automatically or manually interleave individual threads across four classic concurrency problems with deterministic FIFO wait queues.
          </p>
        </div>

        {/* 4 Problem Tabs */}
        <div
          role="tablist"
          aria-label="Synchronization problems"
          className="inline-flex flex-wrap p-1 rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--border)] self-start"
        >
          {PROBLEM_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeProblem === tab.id}
              onClick={() => setActiveProblem(tab.id)}
              className={`px-3 py-1.5 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
                activeProblem === tab.id
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Problem-Specific Configuration Bar */}
      <Card>
        <CardContent className="py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
          {activeProblem === 'RACE_CONDITION' && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-[var(--text-primary)]">
                Mutex Protection:
              </span>
              <div className="inline-flex p-0.5 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setRaceUseMutex(false)}
                  className={`px-2.5 py-1 rounded-[5px] cursor-pointer ${
                    !raceUseMutex
                      ? 'bg-[var(--danger)]/20 text-[var(--danger)] font-semibold'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  OFF (Lost Update)
                </button>
                <button
                  type="button"
                  onClick={() => setRaceUseMutex(true)}
                  className={`px-2.5 py-1 rounded-[5px] cursor-pointer ${
                    raceUseMutex
                      ? 'bg-[var(--success)]/20 text-[var(--success)] font-semibold'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  ON (Mutex Safe)
                </button>
              </div>
            </div>
          )}

          {activeProblem === 'PRODUCER_CONSUMER' && (
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="pc-capacity"
                className="font-semibold text-[var(--text-primary)]"
              >
                Buffer Capacity (2–6):
              </label>
              <input
                id="pc-capacity"
                type="number"
                min={2}
                max={6}
                value={bufferCapacity}
                onChange={(e) => setBufferCapacity(Number(e.target.value))}
                className="w-16 h-8 px-2 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] font-mono-tabular text-center text-[var(--text-primary)]"
              />
            </div>
          )}

          {activeProblem === 'READERS_WRITERS' && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-[var(--text-primary)]">Policy:</span>
              <select
                aria-label="Readers-Writers policy"
                value={rwPolicy}
                onChange={(e) => setRwPolicy(e.target.value as ReadersWritersPolicy)}
                className="h-8 px-2.5 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--text-primary)]"
              >
                <option value="readers-preference">
                  Readers-Preference (Writer Starvation)
                </option>
                <option value="fair">Fair (Turnstile FIFO)</option>
              </select>
            </div>
          )}

          {activeProblem === 'DINING_PHILOSOPHERS' && (
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="dp-count"
                  className="font-semibold text-[var(--text-primary)]"
                >
                  Philosophers (3–6):
                </label>
                <input
                  id="dp-count"
                  type="number"
                  min={3}
                  max={6}
                  value={philosopherCount}
                  onChange={(e) => setPhilosopherCount(Number(e.target.value))}
                  className="w-16 h-8 px-2 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] font-mono-tabular text-center text-[var(--text-primary)]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[var(--text-primary)]">Strategy:</span>
                <select
                  aria-label="Dining Philosophers strategy"
                  value={diningStrategy}
                  onChange={(e) => setDiningStrategy(e.target.value as DiningStrategy)}
                  className="h-8 px-2.5 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--text-primary)]"
                >
                  <option value="naive">Naive (Deadlock)</option>
                  <option value="asymmetric">Asymmetric (Resource Hierarchy)</option>
                  <option value="arbitrator">Arbitrator (Waiter N-1)</option>
                </select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <SyncDualControlBar
        currentState={currentState}
        canStepBack={history.currentIndex > 0}
      />

      <SyncProblemVisualizer state={currentState} />

      <SyncThreadAndPrimitivesView state={currentState} />
    </section>
  );
}
