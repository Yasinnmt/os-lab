import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cpu,
  GitCompareArrows,
  HardDrive,
  Layers,
  LayoutDashboard,
  Moon,
  Search,
  ShieldAlert,
  Sun,
  Workflow,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { useDeadlockStore } from '@/features/deadlock/stores/deadlockStore';
import { useMemoryStore } from '@/features/memory/stores/memoryStore';
import { useSynchronizationStore } from '@/features/synchronization/stores/synchronizationStore';
import { useTheme } from '@/hooks/useTheme';

interface PaletteAction {
  id: string;
  label: string;
  subtitle: string;
  category: 'OS Labs' | 'Sub-Labs' | 'Explore' | 'Preferences';
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const setMemoryTab = useMemoryStore((s) => s.setActiveTab);
  const setDeadlockTab = useDeadlockStore((s) => s.setActiveTab);
  const setSyncProblem = useSynchronizationStore((s) => s.setActiveProblem);
  const { theme, toggleTheme } = useTheme();

  const actions = useMemo<PaletteAction[]>(
    () => [
      {
        id: 'nav-dashboard',
        label: 'Dashboard',
        subtitle: 'Multi-Module OS Lab Hub',
        category: 'OS Labs',
        keywords: 'home overview hub',
        icon: LayoutDashboard,
        onSelect: () => navigate('/'),
      },
      {
        id: 'nav-scheduling',
        label: 'CPU Scheduling Lab',
        subtitle: 'FCFS, SPN, HRRN, Round Robin, SRTF',
        category: 'OS Labs',
        keywords: 'cpu gantt scheduler queue preemption',
        icon: Cpu,
        onSelect: () => navigate('/scheduling'),
      },
      {
        id: 'nav-memory-pr',
        label: 'Memory — Page Replacement & Belady’s Anomaly',
        subtitle: 'FIFO, OPT, LRU, Clock, LFU frame tables',
        category: 'Sub-Labs',
        keywords: 'memory paging frames belady clock lfu lru fifo opt',
        icon: HardDrive,
        onSelect: () => {
          setMemoryTab('page-replacement');
          navigate('/memory');
        },
      },
      {
        id: 'nav-memory-alloc',
        label: 'Memory — Contiguous Allocation & Compaction',
        subtitle: 'First, Best, Worst, Next Fit SVG map',
        category: 'Sub-Labs',
        keywords: 'allocation fragmentation coalescing compaction holes',
        icon: HardDrive,
        onSelect: () => {
          setMemoryTab('allocation');
          navigate('/memory');
        },
      },
      {
        id: 'nav-deadlock-bankers',
        label: "Deadlock — Banker's Algorithm",
        subtitle: 'Safety Sequence & Resource Request Simulator',
        category: 'Sub-Labs',
        keywords: 'banker safe unsafe need allocation avoidance',
        icon: ShieldAlert,
        onSelect: () => {
          setDeadlockTab('bankers');
          navigate('/deadlock');
        },
      },
      {
        id: 'nav-deadlock-rag',
        label: 'Deadlock — RAG Builder & Detection',
        subtitle: 'Single & Multi-Instance cycle detection SVG',
        category: 'Sub-Labs',
        keywords: 'rag graph cycle wait-for multi-instance detection',
        icon: ShieldAlert,
        onSelect: () => {
          setDeadlockTab('rag');
          navigate('/deadlock');
        },
      },
      {
        id: 'nav-deadlock-coffman',
        label: 'Deadlock — 4 Coffman Conditions Explorer',
        subtitle: 'Toggle prevention rules & trace recovery',
        category: 'Sub-Labs',
        keywords: 'coffman mutual exclusion hold wait circular prevention',
        icon: ShieldAlert,
        onSelect: () => {
          setDeadlockTab('coffman');
          navigate('/deadlock');
        },
      },
      {
        id: 'nav-sync-race',
        label: 'Synchronization — Race Condition & Mutex',
        subtitle: 'Reproduce Lost Update & Manual Thread Interleaving',
        category: 'Sub-Labs',
        keywords: 'race condition mutex critical section lost update',
        icon: Workflow,
        onSelect: () => {
          setSyncProblem('RACE_CONDITION');
          navigate('/synchronization');
        },
      },
      {
        id: 'nav-sync-pc',
        label: 'Synchronization — Producer-Consumer',
        subtitle: 'Bounded Circular Buffer SVG & semaphores',
        category: 'Sub-Labs',
        keywords: 'producer consumer bounded buffer circular semaphore',
        icon: Workflow,
        onSelect: () => {
          setSyncProblem('PRODUCER_CONSUMER');
          navigate('/synchronization');
        },
      },
      {
        id: 'nav-sync-rw',
        label: 'Synchronization — Readers-Writers',
        subtitle: 'Writer Starvation vs Fair Turnstile policy',
        category: 'Sub-Labs',
        keywords: 'readers writers starvation turnstile fair',
        icon: Workflow,
        onSelect: () => {
          setSyncProblem('READERS_WRITERS');
          navigate('/synchronization');
        },
      },
      {
        id: 'nav-sync-dp',
        label: 'Synchronization — Dining Philosophers',
        subtitle: 'Circular Table SVG (Naive, Asymmetric, Arbitrator)',
        category: 'Sub-Labs',
        keywords: 'dining philosophers forks table deadlock arbitrator',
        icon: Workflow,
        onSelect: () => {
          setSyncProblem('DINING_PHILOSOPHERS');
          navigate('/synchronization');
        },
      },
      {
        id: 'nav-comparison',
        label: 'Scheduling Comparison',
        subtitle: 'Benchmark all 5 CPU scheduling algorithms',
        category: 'Explore',
        keywords: 'compare benchmark charts',
        icon: GitCompareArrows,
        onSelect: () => navigate('/comparison'),
      },
      {
        id: 'nav-scenarios',
        label: 'Learning Scenarios',
        subtitle: 'Curated presets across all 4 OS modules',
        category: 'Explore',
        keywords: 'presets scenarios workloads examples',
        icon: Layers,
        onSelect: () => navigate('/scenarios'),
      },
      {
        id: 'nav-reference',
        label: 'Reference Guides',
        subtitle: 'Formulas, semantics, advantages & trade-offs',
        category: 'Explore',
        keywords: 'docs formulas reference theory',
        icon: BookOpen,
        onSelect: () => navigate('/reference'),
      },
      {
        id: 'pref-theme',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle Obsidian Dark / Alabaster Light theme',
        category: 'Preferences',
        keywords: 'theme dark light mode appearance',
        icon: theme === 'dark' ? Sun : Moon,
        onSelect: () => toggleTheme(),
      },
    ],
    [navigate, setMemoryTab, setDeadlockTab, setSyncProblem, theme, toggleTheme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.keywords.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length === 0 ? 0 : (prev + 1) % filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex]!.onSelect();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump Command Palette"
      onKeyDown={handleKeyDown}
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-lg rounded-[14px] surface-card border border-[var(--border-strong)] overflow-hidden shadow-[0_24px_64px_-12px_rgba(0,0,0,0.75)] animate-fade-up">
        <div className="flex items-center gap-2.5 px-4 h-12 border-b border-[var(--border)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a lab, algorithm, or action..."
            aria-label="Search labs and actions"
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <span className="kbd-chip">ESC</span>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--text-muted)]">
              No matching labs or commands found.
            </p>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    item.onSelect();
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-[9px] text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-[7px] flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? 'bg-[var(--accent)]/15 border-[var(--accent)]/40 text-[var(--accent)]'
                          : 'bg-[var(--surface-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge tone="neutral">{item.category}</Badge>
                    {isSelected && (
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-[var(--border-subtle)] bg-[var(--surface-elevated)]/50 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
          <span>Use ↑ ↓ to navigate · Enter to open</span>
          <span className="font-mono-tabular">OS Lab v2.0</span>
        </div>
      </div>
    </div>
  );
}
