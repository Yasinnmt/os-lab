import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { computeNeedMatrix } from '@/core/deadlock/bankers';
import { exportBankersCsv } from '@/core/export/deadlockExport';
import {
  CLASSIC_SILBERSCHATZ_BANKERS,
  type DeadlockPlaybackSpeed,
  useDeadlockStore,
} from '@/features/deadlock/stores/deadlockStore';

const SPEEDS: DeadlockPlaybackSpeed[] = [0.5, 1, 2, 4];

export function BankersWorkspace() {
  const {
    bankersState,
    safetyResult,
    safetyStepIndex,
    safetyIsPlaying,
    safetySpeed,
    bankersError,
    requestProcessIndex,
    requestVector,
    requestResult,
    setBankersCell,
    setBankersAvailable,
    resizeBankers,
    loadBankersPreset,
    generateRandomBankers,
    runSafetyCheck,
    safetyNextStep,
    safetyPrevStep,
    safetyReset,
    setSafetyIsPlaying,
    setSafetySpeed,
    setRequestProcessIndex,
    setRequestVectorValue,
    submitResourceRequest,
    applyGrantedRequest,
  } = useDeadlockStore();

  useEffect(() => {
    if (!safetyIsPlaying || !safetyResult) return;
    const id = window.setInterval(() => {
      safetyNextStep();
    }, Math.round(900 / safetySpeed));
    return () => window.clearInterval(id);
  }, [safetyIsPlaying, safetySpeed, safetyResult, safetyNextStep]);

  const needMatrix = computeNeedMatrix(bankersState.max, bankersState.allocation);
  const activeStep = safetyResult?.steps[safetyStepIndex] ?? null;
  const totalSteps = safetyResult?.steps.length ?? 0;

  return (
    <div className="space-y-6">
      {/* Configuration & Matrix Editor */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Banker&apos;s Algorithm State Matrices</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  loadBankersPreset('Silberschatz Safe State', CLASSIC_SILBERSCHATZ_BANKERS)
                }
              >
                Classic Safe
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  loadBankersPreset('Unsafe State', {
                    ...CLASSIC_SILBERSCHATZ_BANKERS,
                    available: [1, 0, 0],
                  })
                }
              >
                Unsafe Example
              </Button>
              <Button variant="secondary" size="sm" onClick={generateRandomBankers}>
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                Random Valid State
              </Button>
              {safetyResult && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => exportBankersCsv(bankersState, safetyResult)}
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  CSV
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Dimension Controls + Available Vector */}
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1">
              <label
                htmlFor="bankers-procs"
                className="block text-[11px] font-medium text-[var(--text-secondary)]"
              >
                Processes (1–8)
              </label>
              <input
                id="bankers-procs"
                type="number"
                min={1}
                max={8}
                value={bankersState.processIds.length}
                onChange={(e) =>
                  resizeBankers(Number(e.target.value), bankersState.resourceIds.length)
                }
                className="w-20 h-8 px-2 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bankers-res"
                className="block text-[11px] font-medium text-[var(--text-secondary)]"
              >
                Resources (1–5)
              </label>
              <input
                id="bankers-res"
                type="number"
                min={1}
                max={5}
                value={bankersState.resourceIds.length}
                onChange={(e) =>
                  resizeBankers(bankersState.processIds.length, Number(e.target.value))
                }
                className="w-20 h-8 px-2 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)]"
              />
            </div>

            <div className="space-y-1">
              <span className="block text-[11px] font-medium text-[var(--text-secondary)]">
                Available Vector
              </span>
              <div className="flex items-center gap-1.5">
                {bankersState.resourceIds.map((resId, j) => (
                  <label key={resId} className="inline-flex items-center gap-1 text-xs font-mono-tabular">
                    <span className="text-[var(--text-muted)]">{resId}:</span>
                    <input
                      type="number"
                      min={0}
                      max={99}
                      aria-label={`Available ${resId}`}
                      value={bankersState.available[j] ?? 0}
                      onChange={(e) => setBankersAvailable(j, Number(e.target.value))}
                      className="w-14 h-8 px-2 rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)] text-center"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>

          {bankersError && (
            <p role="alert" className="text-xs font-medium text-[var(--danger)]">
              {bankersError}
            </p>
          )}

          {/* Matrices Table: Allocation | Max | Need (Read-only) | Finish */}
          <div className="overflow-x-auto rounded-[10px] border border-[var(--border)]">
            <table className="w-full text-xs font-mono-tabular border-collapse">
              <thead>
                <tr className="bg-[var(--surface-elevated)] border-b border-[var(--border)] text-[var(--text-secondary)]">
                  <th className="px-3 py-2 text-left border-r border-[var(--border)]">PID</th>
                  <th
                    colSpan={bankersState.resourceIds.length}
                    className="px-3 py-2 text-center border-r border-[var(--border)]"
                  >
                    Allocation
                  </th>
                  <th
                    colSpan={bankersState.resourceIds.length}
                    className="px-3 py-2 text-center border-r border-[var(--border)]"
                  >
                    Max
                  </th>
                  <th
                    colSpan={bankersState.resourceIds.length}
                    className="px-3 py-2 text-center border-r border-[var(--border)]"
                  >
                    Need (Max − Alloc)
                  </th>
                  <th className="px-3 py-2 text-center">Finish</th>
                </tr>
                <tr className="bg-[var(--surface-elevated)]/60 border-b border-[var(--border-subtle)] text-[10px] text-[var(--text-muted)]">
                  <th className="px-3 py-1 border-r border-[var(--border)]" />
                  {['alloc', 'max', 'need'].map((group, gi) =>
                    bankersState.resourceIds.map((r, j) => (
                      <th
                        key={`${group}-${r}`}
                        className={`px-2 py-1 text-center ${
                          j === bankersState.resourceIds.length - 1 && gi < 2
                            ? 'border-r border-[var(--border)]'
                            : ''
                        }`}
                      >
                        {r}
                      </th>
                    ))
                  )}
                  <th className="px-3 py-1 border-l border-[var(--border)] text-center">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {bankersState.processIds.map((pid, i) => {
                  const isCandidate = activeStep?.candidateIndex === i;
                  const isFinished = activeStep?.finish[i] ?? false;

                  return (
                    <tr
                      key={pid}
                      className={
                        isCandidate
                          ? 'bg-[var(--accent-soft)]/50'
                          : isFinished
                            ? 'bg-[var(--success)]/5'
                            : ''
                      }
                    >
                      <td className="px-3 py-2 font-bold text-[var(--text-primary)] border-r border-[var(--border)]">
                        {pid}
                      </td>

                      {/* Allocation inputs */}
                      {bankersState.resourceIds.map((r, j) => (
                        <td
                          key={`alloc-${pid}-${r}`}
                          className={`px-1.5 py-1.5 text-center ${
                            j === bankersState.resourceIds.length - 1
                              ? 'border-r border-[var(--border)]'
                              : ''
                          }`}
                        >
                          <input
                            type="number"
                            min={0}
                            max={99}
                            aria-label={`Allocation ${pid} ${r}`}
                            value={bankersState.allocation[i]?.[j] ?? 0}
                            onChange={(e) =>
                              setBankersCell('allocation', i, j, Number(e.target.value))
                            }
                            className="w-12 h-7 px-1 rounded-[6px] bg-[var(--bg-primary)] border border-[var(--border)] text-center text-[var(--text-primary)]"
                          />
                        </td>
                      ))}

                      {/* Max inputs */}
                      {bankersState.resourceIds.map((r, j) => (
                        <td
                          key={`max-${pid}-${r}`}
                          className={`px-1.5 py-1.5 text-center ${
                            j === bankersState.resourceIds.length - 1
                              ? 'border-r border-[var(--border)]'
                              : ''
                          }`}
                        >
                          <input
                            type="number"
                            min={0}
                            max={99}
                            aria-label={`Max ${pid} ${r}`}
                            value={bankersState.max[i]?.[j] ?? 0}
                            onChange={(e) =>
                              setBankersCell('max', i, j, Number(e.target.value))
                            }
                            className="w-12 h-7 px-1 rounded-[6px] bg-[var(--bg-primary)] border border-[var(--border)] text-center text-[var(--text-primary)]"
                          />
                        </td>
                      ))}

                      {/* Auto-calculated Need cells */}
                      {bankersState.resourceIds.map((r, j) => {
                        const val = needMatrix[i]?.[j] ?? 0;
                        const isBottleneck =
                          isCandidate &&
                          activeStep?.bottleneckResourceIndices.includes(j);
                        return (
                          <td
                            key={`need-${pid}-${r}`}
                            className={`px-2 py-2 text-center ${
                              val < 0
                                ? 'bg-[var(--danger)]/20 text-[var(--danger)] font-bold'
                                : isBottleneck
                                  ? 'bg-[var(--warning)]/20 text-[var(--warning)] font-bold'
                                  : 'bg-[var(--surface-elevated)]/40 text-[var(--text-secondary)]'
                            } ${
                              j === bankersState.resourceIds.length - 1
                                ? 'border-r border-[var(--border)]'
                                : ''
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}

                      <td className="px-3 py-2 text-center">
                        {isFinished ? (
                          <Badge tone="success">Done</Badge>
                        ) : (
                          <Badge tone="neutral">Wait</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Safety Algorithm Stepper & Verdict */}
      {safetyResult && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CardTitle>Safety Algorithm Trace</CardTitle>
                <Badge tone={safetyResult.isSafe ? 'success' : 'danger'}>
                  {safetyResult.isSafe ? 'SAFE STATE' : 'UNSAFE STATE'}
                </Badge>
                {totalSteps > 0 && (
                  <Badge tone="neutral" className="font-mono-tabular">
                    Step {safetyStepIndex + 1} / {totalSteps}
                  </Badge>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => runSafetyCheck(true)}
                >
                  Start Step-by-Step
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={safetyPrevStep}
                  disabled={safetyStepIndex <= 0}
                  aria-label="Previous Safety Step"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Prev
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    if (safetyStepIndex >= totalSteps - 1) {
                      safetyReset();
                      setSafetyIsPlaying(true);
                    } else {
                      setSafetyIsPlaying(!safetyIsPlaying);
                    }
                  }}
                  aria-label={safetyIsPlaying ? 'Pause Safety' : 'Play Safety'}
                >
                  {safetyIsPlaying ? (
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {safetyIsPlaying ? 'Pause' : 'Play'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={safetyNextStep}
                  disabled={safetyStepIndex >= totalSteps - 1}
                  aria-label="Next Safety Step"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={safetyReset}
                  aria-label="Reset Safety"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </Button>
                <div className="flex items-center gap-1 ml-1 pl-2 border-l border-[var(--border)]">
                  {SPEEDS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSafetySpeed(s)}
                      className={`px-1.5 py-1 rounded text-[11px] font-mono-tabular cursor-pointer ${
                        safetySpeed === s
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Live Work Vector & Safe Sequence Strip */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] space-y-1.5">
                <div className="text-[11px] text-[var(--text-muted)]">Current Work Vector</div>
                <div className="flex flex-wrap gap-2 font-mono-tabular text-xs">
                  {bankersState.resourceIds.map((r, j) => (
                    <Badge key={r} tone="info">
                      {r} = {activeStep ? activeStep.workAfter[j] : bankersState.available[j]}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] space-y-1.5">
                <div className="text-[11px] text-[var(--text-muted)]">Safe Sequence Progress</div>
                <div className="flex flex-wrap items-center gap-1.5 font-mono-tabular text-xs">
                  {(activeStep?.safeSequence ?? []).length > 0 ? (
                    activeStep!.safeSequence.map((pid, idx) => (
                      <span key={pid} className="inline-flex items-center gap-1">
                        {idx > 0 && (
                          <ArrowRight className="w-3 h-3 text-[var(--text-muted)]" />
                        )}
                        <Badge tone="success">{pid}</Badge>
                      </span>
                    ))
                  ) : (
                    <span className="text-[var(--text-muted)] font-sans">
                      No process completed yet
                    </span>
                  )}
                </div>
              </div>
            </div>

            {activeStep && (
              <div className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs">
                {activeStep.satisfied ? (
                  <ShieldCheck
                    className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <span className="text-[var(--text-primary)]">{activeStep.explanation}</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Resource Request Simulator */}
      <Card>
        <CardHeader>
          <CardTitle>Resource Request Simulator</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <label
                htmlFor="req-pid-select"
                className="block text-[11px] font-medium text-[var(--text-secondary)]"
              >
                Requesting Process
              </label>
              <select
                id="req-pid-select"
                value={requestProcessIndex}
                onChange={(e) => setRequestProcessIndex(Number(e.target.value))}
                className="h-9 px-2.5 rounded-[8px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)]"
              >
                {bankersState.processIds.map((pid, idx) => (
                  <option key={pid} value={idx}>
                    {pid}
                  </option>
                ))}
              </select>
            </div>

            {bankersState.resourceIds.map((resId, j) => (
              <div key={resId} className="space-y-1">
                <label
                  htmlFor={`req-vec-${resId}`}
                  className="block text-[11px] font-medium text-[var(--text-secondary)]"
                >
                  Req {resId}
                </label>
                <input
                  id={`req-vec-${resId}`}
                  type="number"
                  min={0}
                  max={99}
                  value={requestVector[j] ?? 0}
                  onChange={(e) => setRequestVectorValue(j, Number(e.target.value))}
                  className="w-16 h-9 px-2 rounded-[8px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)] text-center"
                />
              </div>
            ))}

            <Button variant="primary" size="sm" onClick={submitResourceRequest}>
              Evaluate Request
            </Button>

            {requestResult?.outcome === 'GRANTED' && (
              <Button variant="secondary" size="sm" onClick={applyGrantedRequest}>
                Apply Granted Request
              </Button>
            )}
          </div>

          {requestResult && (
            <div className="space-y-3">
              <div
                role="status"
                className={`p-3 rounded-[8px] border text-xs flex items-start gap-2.5 ${
                  requestResult.outcome === 'GRANTED'
                    ? 'bg-[var(--success)]/10 border-[var(--success)]/35'
                    : 'bg-[var(--danger)]/10 border-[var(--danger)]/35'
                }`}
              >
                {requestResult.outcome === 'GRANTED' ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <div className="font-semibold text-[var(--text-primary)]">
                    Verdict: {requestResult.outcome.replace('_', ' ')}
                  </div>
                  <p className="text-[var(--text-secondary)]">{requestResult.explanation}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {requestResult.stages.map((st, idx) => (
                  <div
                    key={st.stage}
                    className="p-3 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {idx + 1}. {st.label}
                      </span>
                      <Badge
                        tone={
                          st.passed === true
                            ? 'success'
                            : st.passed === false
                              ? 'danger'
                              : 'neutral'
                        }
                      >
                        {st.passed === true ? 'PASS' : st.passed === false ? 'FAIL' : 'SKIP'}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">{st.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
