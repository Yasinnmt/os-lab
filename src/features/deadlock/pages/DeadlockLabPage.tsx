import { Network, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { BankersWorkspace } from '@/features/deadlock/components/BankersWorkspace';
import { CoffmanWorkspace } from '@/features/deadlock/components/CoffmanWorkspace';
import { RagWorkspace } from '@/features/deadlock/components/RagWorkspace';
import { useDeadlockStore } from '@/features/deadlock/stores/deadlockStore';

export function DeadlockLabPage() {
  const activeTab = useDeadlockStore((s) => s.activeTab);
  const activeScenarioName = useDeadlockStore((s) => s.activeScenarioName);
  const setActiveTab = useDeadlockStore((s) => s.setActiveTab);

  return (
    <section aria-labelledby="deadlock-lab-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge tone="warning">Deadlock</Badge>
            {activeScenarioName && (
              <Badge tone="accent">Scenario: {activeScenarioName}</Badge>
            )}
          </div>
          <h1
            id="deadlock-lab-heading"
            className="text-2xl font-bold tracking-tight text-[var(--text-primary)]"
          >
            Deadlock Lab
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            Explore Deadlock Avoidance (Banker&apos;s Algorithm), Detection (Resource Allocation Graph), and Prevention (Four Coffman Conditions).
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Deadlock sub-labs"
          className="inline-flex flex-wrap p-1 rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--border)] self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'bankers'}
            onClick={() => setActiveTab('bankers')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'bankers'
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Banker&apos;s Algorithm
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'rag'}
            onClick={() => setActiveTab('rag')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'rag'
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Network className="w-3.5 h-3.5" aria-hidden="true" />
            RAG &amp; Detection
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'coffman'}
            onClick={() => setActiveTab('coffman')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'coffman'
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            4 Coffman Conditions
          </button>
        </div>
      </div>

      {activeTab === 'bankers' && <BankersWorkspace />}
      {activeTab === 'rag' && <RagWorkspace />}
      {activeTab === 'coffman' && <CoffmanWorkspace />}
    </section>
  );
}
