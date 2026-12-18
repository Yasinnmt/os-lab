import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Cpu,
  GitCompareArrows,
  Layers,
  LayoutDashboard,
  Menu,
  Terminal,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';
import { cn } from '@/lib/utils/cn';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
  group: 'workspace' | 'learn';
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, group: 'workspace' },
  { to: '/scheduling', label: 'CPU Scheduling', icon: Cpu, group: 'workspace' },
  { to: '/comparison', label: 'Algorithm Comparison', icon: GitCompareArrows, group: 'workspace' },
  { to: '/scenarios', label: 'Learning Scenarios', icon: Layers, group: 'learn' },
  { to: '/reference', label: 'Algorithm Reference', icon: BookOpen, group: 'learn' },
];

const ROUTE_META: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Dashboard', subtitle: 'Overview & Quick Launch' },
  '/scheduling': { title: 'CPU Scheduling Lab', subtitle: 'Interactive Simulator' },
  '/comparison': { title: 'Algorithm Comparison', subtitle: '5-Policy Benchmark' },
  '/scenarios': { title: 'Learning Scenarios', subtitle: '7 Curated Workloads' },
  '/reference': { title: 'Algorithm Reference', subtitle: 'Policies & Formulas' },
};

function NavSection({
  title,
  items,
  onNavigate,
}: {
  title: string;
  items: NavItem[];
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-1">
      <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
        {title}
      </p>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'relative flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-[13px] font-medium transition-all duration-150',
                isActive
                  ? 'bg-gradient-to-r from-[#6366F1]/20 via-[#6366F1]/10 to-transparent text-white shadow-[inset_0_0_0_1px_rgba(129,140,248,0.28)]'
                  : 'text-[var(--text-secondary)] hover:bg-white/[0.045] hover:text-white'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r bg-gradient-to-b from-[#818CF8] to-[#22D3EE] shadow-[0_0_10px_rgba(129,140,248,0.9)]"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={cn(
                    'w-4 h-4 shrink-0 transition-colors',
                    isActive ? 'text-[#A5B4FC]' : 'text-[var(--text-muted)]'
                  )}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </div>
  );
}

export function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const processCount = useSchedulingStore((s) => s.processes.length);
  const algorithm = useSchedulingStore((s) => s.algorithm);

  const meta = ROUTE_META[location.pathname] ?? {
    title: 'OS Lab',
    subtitle: 'CPU Scheduling',
  };

  const workspaceItems = NAV_ITEMS.filter((i) => i.group === 'workspace');
  const learnItems = NAV_ITEMS.filter((i) => i.group === 'learn');

  return (
    <div className="min-h-screen text-[var(--text-primary)] flex">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[var(--border)] bg-[#0C0C10]/90 backdrop-blur-xl sticky top-0 h-screen"
      >
        <div className="h-14 px-4 flex items-center gap-3 border-b border-[var(--border-subtle)]">
          <div className="w-8 h-8 rounded-[9px] bg-gradient-to-br from-[#6366F1] to-[#22D3EE] p-[1px] shadow-[0_0_18px_-4px_rgba(99,102,241,0.75)]">
            <div className="w-full h-full rounded-[8px] bg-[#0C0C10] flex items-center justify-center">
              <Terminal className="w-4 h-4 text-[#A5B4FC]" aria-hidden="true" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-white leading-none">
              OS Lab
            </span>
            <span className="text-[11px] text-[var(--text-muted)] mt-1 leading-none font-mono-tabular">
              kernel.sched.v1
            </span>
          </div>
        </div>

        <nav className="flex-1 p-3.5 space-y-6 overflow-y-auto">
          <NavSection title="Workspace" items={workspaceItems} />
          <NavSection title="Learn" items={learnItems} />
        </nav>

        <div className="p-3.5 border-t border-[var(--border-subtle)]">
          <div className="px-3.5 py-2.5 rounded-[10px] bg-white/[0.025] border border-[var(--border-subtle)] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                Simulation Core
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-tabular text-[var(--success)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--success)] opacity-50" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--success)]" />
                </span>
                Online
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] font-mono-tabular">
              5 Policies · Deterministic
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[82vw] bg-[#0C0C10] border-r border-[var(--border)] flex flex-col z-10">
            <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2.5">
                <Terminal className="w-4 h-4 text-[#A5B4FC]" aria-hidden="true" />
                <span className="text-sm font-bold text-white">OS Lab</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-[6px] text-[var(--text-secondary)] hover:bg-white/[0.06] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3.5 space-y-6 overflow-y-auto">
              <NavSection
                title="Workspace"
                items={workspaceItems}
                onNavigate={() => setMobileMenuOpen(false)}
              />
              <NavSection
                title="Learn"
                items={learnItems}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 px-4 lg:px-8 border-b border-[var(--border-subtle)] bg-[#09090B]/75 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 rounded-[6px] text-[var(--text-secondary)] hover:bg-white/[0.06] hover:text-white cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-sm font-semibold text-white truncate">
                {meta.title}
              </span>
              <span className="hidden sm:inline text-white/20">/</span>
              <span className="hidden sm:inline text-xs text-[var(--text-muted)] truncate">
                {meta.subtitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Badge tone="neutral" className="font-mono-tabular hidden sm:inline-flex">
              {processCount} {processCount === 1 ? 'proc' : 'procs'}
            </Badge>
            <Badge tone="accent" className="font-mono-tabular">
              Policy: {algorithm}
            </Badge>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1520px] w-full mx-auto animate-fade-up">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
