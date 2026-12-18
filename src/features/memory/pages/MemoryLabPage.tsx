import { HardDrive, Layers } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ContiguousAllocationWorkspace } from '@/features/memory/components/ContiguousAllocationWorkspace';
import { PageReplacementWorkspace } from '@/features/memory/components/PageReplacementWorkspace';
import { useMemoryStore } from '@/features/memory/stores/memoryStore';

export function MemoryLabPage() {
  const activeTab = useMemoryStore((s) => s.activeTab);
  const activeScenarioName = useMemoryStore((s) => s.activeScenarioName);
  const setActiveTab = useMemoryStore((s) => s.setActiveTab);

  return (
    <section aria-labelledby="memory-lab-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge tone="info">Memory Management</Badge>
            {activeScenarioName && (
              <Badge tone="accent">Scenario: {activeScenarioName}</Badge>
            )}
          </div>
          <h1
            id="memory-lab-heading"
            className="text-2xl font-bold tracking-tight text-[var(--text-primary)]"
          >
            Memory Management Lab
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            Experiment with Page Replacement algorithms, Belady&apos;s Anomaly, and Contiguous Memory Allocation with coalescing and compaction.
          </p>
        </div>

        {/* In-page Sub-Lab Tabs */}
        <div
          role="tablist"
          aria-label="Memory Management sub-labs"
          className="inline-flex p-1 rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--border)] self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'page-replacement'}
            onClick={() => setActiveTab('page-replacement')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'page-replacement'
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            Page Replacement
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'allocation'}
            onClick={() => setActiveTab('allocation')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'allocation'
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
            Contiguous Allocation
          </button>
        </div>
      </div>

      {activeTab === 'page-replacement' ? (
        <PageReplacementWorkspace />
      ) : (
        <ContiguousAllocationWorkspace />
      )}
    </section>
  );
}
