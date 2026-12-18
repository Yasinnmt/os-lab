import { ArrowRight, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { SchedulingAlgorithmId } from '@/core/scheduling/types';
import { ALGORITHM_REFERENCES } from '@/data/references/algorithms';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';

export function ReferencePage() {
  const navigate = useNavigate();
  const setAlgorithm = useSchedulingStore((s) => s.setAlgorithm);

  const handleTryInLab = (algo: SchedulingAlgorithmId) => {
    setAlgorithm(algo);
    navigate('/scheduling');
  };

  return (
    <section aria-labelledby="reference-heading" className="space-y-6">
      <div>
        <h1 id="reference-heading" className="text-[28px] font-bold tracking-tight">
          Algorithm Reference
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-2xl">
          Concise technical documentation for all five CPU scheduling algorithms implemented in OS Lab, aligned directly with the simulation engine semantics.
        </p>
      </div>

      <div className="space-y-4">
        {ALGORITHM_REFERENCES.map((doc) => (
          <Card key={doc.id}>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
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
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Core Selection Principle
                  </h3>
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                    {doc.selectionPrinciple}
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    How It Works
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {doc.howItWorks}
                  </p>
                </div>
              </div>

              {doc.formula && (
                <div className="p-3 rounded-[8px] bg-[var(--bg-primary)] border border-[var(--border)]">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--info)] mb-1">
                    Formula
                  </p>
                  <code className="font-mono-tabular text-sm text-[var(--text-primary)]">
                    {doc.formula}
                  </code>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--border-subtle)]">
                <div>
                  <h3 className="text-xs font-semibold text-[var(--success)] mb-1.5">
                    Advantages
                  </h3>
                  <ul className="space-y-1 text-xs text-[var(--text-secondary)] list-disc list-inside">
                    {doc.advantages.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[var(--warning)] mb-1.5">
                    Limitations
                  </h3>
                  <ul className="space-y-1 text-xs text-[var(--text-secondary)] list-disc list-inside">
                    {doc.limitations.map((item) => (
                      <li key={item}>{item}</li>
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
