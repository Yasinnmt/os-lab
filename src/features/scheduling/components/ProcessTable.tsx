import { useState } from 'react';
import { Check, Pencil, Plus, Shuffle, Trash2, X } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DEFAULT_RANDOM_OPTIONS } from '@/core/datasets/random';
import { validateProcess } from '@/core/validation';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';

function suggestNextPid(existingPids: readonly string[]): string {
  const used = new Set(existingPids);
  let num = existingPids.length + 1;
  while (used.has(`P${num}`)) {
    num += 1;
  }
  return `P${num}`;
}

export function ProcessTable() {
  const processes = useSchedulingStore((s) => s.processes);
  const activeScenarioName = useSchedulingStore((s) => s.activeScenarioName);
  const addProcess = useSchedulingStore((s) => s.addProcess);
  const updateProcess = useSchedulingStore((s) => s.updateProcess);
  const deleteProcess = useSchedulingStore((s) => s.deleteProcess);
  const generateRandom = useSchedulingStore((s) => s.generateRandom);

  // Add form state
  const [newPid, setNewPid] = useState('');
  const [newAT, setNewAT] = useState('0');
  const [newBT, setNewBT] = useState('4');
  const [formError, setFormError] = useState<string | null>(null);

  // Inline edit state
  const [editingPid, setEditingPid] = useState<string | null>(null);
  const [editPidValue, setEditPidValue] = useState('');
  const [editATValue, setEditATValue] = useState('');
  const [editBTValue, setEditBTValue] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  // Random generator panel state
  const [showRandomPanel, setShowRandomPanel] = useState(false);
  const [randCount, setRandCount] = useState(String(DEFAULT_RANDOM_OPTIONS.processCount));
  const [randMinAT, setRandMinAT] = useState(String(DEFAULT_RANDOM_OPTIONS.minArrivalTime));
  const [randMaxAT, setRandMaxAT] = useState(String(DEFAULT_RANDOM_OPTIONS.maxArrivalTime));
  const [randMinBT, setRandMinBT] = useState(String(DEFAULT_RANDOM_OPTIONS.minBurstTime));
  const [randMaxBT, setRandMaxBT] = useState(String(DEFAULT_RANDOM_OPTIONS.maxBurstTime));
  const [randError, setRandError] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const pidToUse = (newPid.trim() || suggestNextPid(processes.map((p) => p.pid))).trim();
    const at = Number(newAT);
    const bt = Number(newBT);

    const existingSet = new Set(processes.map((p) => p.pid));
    const validation = validateProcess(
      { pid: pidToUse, arrivalTime: at, burstTime: bt, color: '' },
      existingSet
    );

    if (!validation.valid) {
      setFormError(validation.errors.map((err) => err.message).join(' '));
      return;
    }

    addProcess({ pid: pidToUse, arrivalTime: at, burstTime: bt });
    setNewPid('');
    setNewAT('0');
    setNewBT('4');
    setFormError(null);
  };

  const startEdit = (pid: string, at: number, bt: number) => {
    setEditingPid(pid);
    setEditPidValue(pid);
    setEditATValue(String(at));
    setEditBTValue(String(bt));
    setEditError(null);
  };

  const saveEdit = (originalPid: string) => {
    const trimmed = editPidValue.trim();
    const at = Number(editATValue);
    const bt = Number(editBTValue);

    const otherPids = new Set(
      processes.filter((p) => p.pid !== originalPid).map((p) => p.pid)
    );
    const validation = validateProcess(
      { pid: trimmed, arrivalTime: at, burstTime: bt, color: '' },
      otherPids
    );

    if (!validation.valid) {
      setEditError(validation.errors.map((err) => err.message).join(' '));
      return;
    }

    updateProcess(originalPid, { pid: trimmed, arrivalTime: at, burstTime: bt });
    setEditingPid(null);
    setEditError(null);
  };

  const handleGenerateRandom = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      generateRandom({
        processCount: Number(randCount),
        minArrivalTime: Number(randMinAT),
        maxArrivalTime: Number(randMaxAT),
        minBurstTime: Number(randMinBT),
        maxBurstTime: Number(randMaxBT),
      });
      setRandError(null);
      setShowRandomPanel(false);
    } catch (err) {
      setRandError(err instanceof Error ? err.message : 'Invalid random dataset options.');
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 flex-wrap">
          <CardTitle>Process Dataset</CardTitle>
          <Badge tone="neutral" className="font-mono-tabular">
            {processes.length} {processes.length === 1 ? 'process' : 'processes'}
          </Badge>
          {activeScenarioName && (
            <Badge tone="accent">Scenario: {activeScenarioName}</Badge>
          )}
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowRandomPanel((prev) => !prev)}
          aria-expanded={showRandomPanel}
        >
          <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
          Random Dataset
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {showRandomPanel && (
          <form
            onSubmit={handleGenerateRandom}
            className="p-3.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border)] space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Generate Random Processes
              </span>
              <button
                type="button"
                onClick={() => setShowRandomPanel(false)}
                aria-label="Close random generator"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
                Count
                <input
                  type="number"
                  min={1}
                  max={26}
                  value={randCount}
                  onChange={(e) => setRandCount(e.target.value)}
                  className="h-8 px-2 rounded-[6px] bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] font-mono-tabular text-xs"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
                Min AT
                <input
                  type="number"
                  min={0}
                  value={randMinAT}
                  onChange={(e) => setRandMinAT(e.target.value)}
                  className="h-8 px-2 rounded-[6px] bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] font-mono-tabular text-xs"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
                Max AT
                <input
                  type="number"
                  min={0}
                  value={randMaxAT}
                  onChange={(e) => setRandMaxAT(e.target.value)}
                  className="h-8 px-2 rounded-[6px] bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] font-mono-tabular text-xs"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
                Min BT
                <input
                  type="number"
                  min={1}
                  value={randMinBT}
                  onChange={(e) => setRandMinBT(e.target.value)}
                  className="h-8 px-2 rounded-[6px] bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] font-mono-tabular text-xs"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
                Max BT
                <input
                  type="number"
                  min={1}
                  value={randMaxBT}
                  onChange={(e) => setRandMaxBT(e.target.value)}
                  className="h-8 px-2 rounded-[6px] bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] font-mono-tabular text-xs"
                />
              </label>
            </div>
            {randError && (
              <p role="alert" className="text-xs text-[var(--danger)]">
                {randError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowRandomPanel(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Generate
              </Button>
            </div>
          </form>
        )}

        {/* Add Process Form */}
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
            PID
            <input
              type="text"
              aria-label="Process ID"
              placeholder={suggestNextPid(processes.map((p) => p.pid))}
              value={newPid}
              onChange={(e) => setNewPid(e.target.value)}
              className="h-9 px-2.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border)] text-sm text-[var(--text-primary)] font-mono-tabular placeholder:text-[var(--text-muted)]"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
            Arrival Time (AT)
            <input
              type="number"
              aria-label="Arrival Time"
              min={0}
              step={1}
              value={newAT}
              onChange={(e) => setNewAT(e.target.value)}
              className="h-9 px-2.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border)] text-sm text-[var(--text-primary)] font-mono-tabular"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
            Burst Time (BT)
            <input
              type="number"
              aria-label="Burst Time"
              min={1}
              step={1}
              value={newBT}
              onChange={(e) => setNewBT(e.target.value)}
              className="h-9 px-2.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border)] text-sm text-[var(--text-primary)] font-mono-tabular"
            />
          </label>
          <Button type="submit" variant="primary" className="w-full">
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Process
          </Button>
        </form>

        {formError && (
          <p
            role="alert"
            className="text-xs text-[var(--danger)] bg-[var(--danger)]/10 border border-[var(--danger)]/25 rounded-[6px] px-3 py-2"
          >
            {formError}
          </p>
        )}

        {editError && (
          <p
            role="alert"
            className="text-xs text-[var(--danger)] bg-[var(--danger)]/10 border border-[var(--danger)]/25 rounded-[6px] px-3 py-2"
          >
            {editError}
          </p>
        )}

        {/* Table */}
        {processes.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-[var(--border)] rounded-[8px]">
            <p className="text-sm text-[var(--text-secondary)]">
              No processes in the current dataset.
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Add a process above or generate a random dataset to run a simulation.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[8px] border border-[var(--border-subtle)]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[var(--surface-elevated)] text-[var(--text-secondary)] text-xs border-b border-[var(--border)]">
                  <th className="py-2 px-3 font-medium">Process</th>
                  <th className="py-2 px-3 font-medium">Arrival Time</th>
                  <th className="py-2 px-3 font-medium">Burst Time</th>
                  <th className="py-2 px-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {processes.map((proc) => {
                  const isEditing = editingPid === proc.pid;
                  return (
                    <tr
                      key={proc.pid}
                      className="hover:bg-[var(--surface-hover)]/50 transition-colors"
                    >
                      <td className="py-2 px-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: proc.color }}
                            aria-hidden="true"
                          />
                          {isEditing ? (
                            <input
                              type="text"
                              aria-label={`Edit PID for ${proc.pid}`}
                              value={editPidValue}
                              onChange={(e) => setEditPidValue(e.target.value)}
                              className="w-20 h-7 px-2 rounded-[6px] bg-[var(--bg-primary)] border border-[var(--accent)] text-xs font-mono-tabular text-[var(--text-primary)]"
                            />
                          ) : (
                            <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                              {proc.pid}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2 px-3 font-mono-tabular text-[var(--text-primary)]">
                        {isEditing ? (
                          <input
                            type="number"
                            aria-label={`Edit Arrival Time for ${proc.pid}`}
                            min={0}
                            value={editATValue}
                            onChange={(e) => setEditATValue(e.target.value)}
                            className="w-20 h-7 px-2 rounded-[6px] bg-[var(--bg-primary)] border border-[var(--accent)] text-xs font-mono-tabular text-[var(--text-primary)]"
                          />
                        ) : (
                          proc.arrivalTime
                        )}
                      </td>
                      <td className="py-2 px-3 font-mono-tabular text-[var(--text-primary)]">
                        {isEditing ? (
                          <input
                            type="number"
                            aria-label={`Edit Burst Time for ${proc.pid}`}
                            min={1}
                            value={editBTValue}
                            onChange={(e) => setEditBTValue(e.target.value)}
                            className="w-20 h-7 px-2 rounded-[6px] bg-[var(--bg-primary)] border border-[var(--accent)] text-xs font-mono-tabular text-[var(--text-primary)]"
                          />
                        ) : (
                          proc.burstTime
                        )}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {isEditing ? (
                            <>
                              <Button
                                variant="primary"
                                size="sm"
                                aria-label={`Save ${proc.pid}`}
                                onClick={() => saveEdit(proc.pid)}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                aria-label={`Cancel editing ${proc.pid}`}
                                onClick={() => {
                                  setEditingPid(null);
                                  setEditError(null);
                                }}
                              >
                                <X className="w-3.5 h-3.5" />
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                aria-label={`Edit ${proc.pid}`}
                                onClick={() =>
                                  startEdit(proc.pid, proc.arrivalTime, proc.burstTime)
                                }
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                aria-label={`Delete ${proc.pid}`}
                                onClick={() => deleteProcess(proc.pid)}
                                className="hover:text-[var(--danger)]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
