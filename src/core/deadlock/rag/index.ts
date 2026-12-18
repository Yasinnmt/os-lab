import {
  type DeadlockValidationError,
  type DeadlockValidationResult,
  type RagDetectionResult,
  type RagDetectionStatus,
  type RagDetectionStep,
  type RagGraphInput,
} from '@/core/deadlock/types';

export const MIN_RESOURCE_INSTANCES = 1;
export const MAX_RESOURCE_INSTANCES = 5;

/**
 * Validates a Resource Allocation Graph without mutating inputs.
 * Enforces instance bounds (1..5) and ensures assignment edges never exceed resource instances.
 */
export function validateRagGraph(graph: RagGraphInput): DeadlockValidationResult {
  const errors: DeadlockValidationError[] = [];
  const processSet = new Set(graph.processes.map((p) => p.id));
  const resourceMap = new Map(graph.resources.map((r) => [r.id, r]));

  for (const res of graph.resources) {
    if (
      !Number.isInteger(res.totalInstances) ||
      res.totalInstances < MIN_RESOURCE_INSTANCES ||
      res.totalInstances > MAX_RESOURCE_INSTANCES
    ) {
      errors.push({
        field: 'resources',
        message: `Resource ${res.label} must have between ${MIN_RESOURCE_INSTANCES} and ${MAX_RESOURCE_INSTANCES} instances.`,
      });
    }
  }

  const assignedCount = new Map<string, number>();

  for (const edge of graph.edges) {
    if (!processSet.has(edge.processId)) {
      errors.push({
        field: 'edges',
        message: `Edge ${edge.id} references unknown process "${edge.processId}".`,
      });
    }
    if (!resourceMap.has(edge.resourceId)) {
      errors.push({
        field: 'edges',
        message: `Edge ${edge.id} references unknown resource "${edge.resourceId}".`,
      });
    }
    if (edge.kind === 'assignment') {
      assignedCount.set(edge.resourceId, (assignedCount.get(edge.resourceId) ?? 0) + 1);
    }
  }

  for (const [resId, count] of assignedCount.entries()) {
    const res = resourceMap.get(resId);
    if (res && count > res.totalInstances) {
      errors.push({
        field: 'edges',
        message: `Resource ${res.label} has ${count} assignment edges, exceeding its ${res.totalInstances} total instance(s).`,
      });
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Finds all nodes and edges participating in directed cycles in the RAG (P -> R for request, R -> P for assignment).
 */
function findDirectedCycle(graph: RagGraphInput): {
  hasCycle: boolean;
  cycleNodeIds: string[];
  cycleEdgeIds: string[];
} {
  const adj = new Map<string, { to: string; edgeId: string }[]>();

  for (const p of graph.processes) adj.set(p.id, []);
  for (const r of graph.resources) adj.set(r.id, []);

  for (const edge of graph.edges) {
    const from = edge.kind === 'request' ? edge.processId : edge.resourceId;
    const to = edge.kind === 'request' ? edge.resourceId : edge.processId;
    adj.get(from)?.push({ to, edgeId: edge.id });
  }

  // Standard DFS back-edge detection collecting cycle nodes & edges
  const color = new Map<string, 0 | 1 | 2>(); // 0=unvisited, 1=visiting, 2=done
  const pathNodes: string[] = [];
  const pathEdges: string[] = [];
  const cycleNodeSet = new Set<string>();
  const cycleEdgeSet = new Set<string>();

  const dfs = (u: string) => {
    color.set(u, 1);
    pathNodes.push(u);

    for (const next of adj.get(u) ?? []) {
      const state = color.get(next.to) ?? 0;
      if (state === 1) {
        const startIdx = pathNodes.indexOf(next.to);
        if (startIdx !== -1) {
          for (let i = startIdx; i < pathNodes.length; i += 1) {
            cycleNodeSet.add(pathNodes[i]!);
          }
          for (let i = startIdx; i < pathEdges.length; i += 1) {
            cycleEdgeSet.add(pathEdges[i]!);
          }
          cycleEdgeSet.add(next.edgeId);
        }
      } else if (state === 0) {
        pathEdges.push(next.edgeId);
        dfs(next.to);
        pathEdges.pop();
      }
    }

    pathNodes.pop();
    color.set(u, 2);
  };

  for (const node of adj.keys()) {
    if ((color.get(node) ?? 0) === 0) {
      dfs(node);
    }
  }

  return {
    hasCycle: cycleNodeSet.size > 0,
    cycleNodeIds: Array.from(cycleNodeSet),
    cycleEdgeIds: Array.from(cycleEdgeSet),
  };
}

/**
 * Runs Deadlock Detection on a Resource Allocation Graph (D-15):
 * - Single-instance mode when all resources have totalInstances === 1.
 * - Multi-instance matrix-based reduction algorithm when any resource has totalInstances > 1.
 */
export function detectRagDeadlock(graph: RagGraphInput): RagDetectionResult {
  const validation = validateRagGraph(graph);
  if (!validation.valid) {
    throw new Error(validation.errors.map((e) => e.message).join(' '));
  }

  const pCount = graph.processes.length;
  const rCount = graph.resources.length;
  const pIndex = new Map(graph.processes.map((p, i) => [p.id, i]));
  const rIndex = new Map(graph.resources.map((r, j) => [r.id, j]));

  const allocationMatrix = Array.from({ length: pCount }, () =>
    Array.from({ length: rCount }, () => 0)
  );
  const requestMatrix = Array.from({ length: pCount }, () =>
    Array.from({ length: rCount }, () => 0)
  );

  for (const edge of graph.edges) {
    const pi = pIndex.get(edge.processId);
    const rj = rIndex.get(edge.resourceId);
    if (pi === undefined || rj === undefined) continue;
    if (edge.kind === 'assignment') {
      allocationMatrix[pi]![rj] = (allocationMatrix[pi]![rj] ?? 0) + 1;
    } else {
      requestMatrix[pi]![rj] = (requestMatrix[pi]![rj] ?? 0) + 1;
    }
  }

  const availableVector = graph.resources.map((res, j) => {
    const totalAssigned = allocationMatrix.reduce((sum, row) => sum + (row[j] ?? 0), 0);
    return res.totalInstances - totalAssigned;
  });

  const isMultiInstance = graph.resources.some((r) => r.totalInstances > 1);
  const mode: 'single-instance' | 'multi-instance' = isMultiInstance
    ? 'multi-instance'
    : 'single-instance';

  const { hasCycle, cycleNodeIds, cycleEdgeIds } = findDirectedCycle(graph);

  // Matrix-based reduction (works identically for single-instance and multi-instance,
  // and accurately distinguishes multi-instance safe cycles from true deadlocks per D-15)
  const work = [...availableVector];
  const finish = graph.processes.map((_, i) => {
    const hasAlloc = allocationMatrix[i]!.some((v) => v > 0);
    const hasReq = requestMatrix[i]!.some((v) => v > 0);
    return !hasAlloc && !hasReq;
  });

  const steps: RagDetectionStep[] = [
    {
      stepIndex: 0,
      work: [...work],
      finish: [...finish],
      reducedProcessId: null,
      explanation: `Initialized Work = Available [${work.join(', ')}] (${mode} mode).`,
    },
  ];

  let progress = true;
  while (progress) {
    progress = false;
    for (let i = 0; i < pCount; i += 1) {
      if (finish[i]) continue;
      const canFinish = requestMatrix[i]!.every((req, j) => req <= work[j]!);
      if (canFinish) {
        for (let j = 0; j < rCount; j += 1) {
          work[j] = work[j]! + allocationMatrix[i]![j]!;
        }
        finish[i] = true;
        progress = true;
        steps.push({
          stepIndex: steps.length,
          work: [...work],
          finish: [...finish],
          reducedProcessId: graph.processes[i]!.id,
          explanation: `${graph.processes[i]!.label} can finish (Request [${requestMatrix[i]!.join(', ')}] <= Work). Released [${allocationMatrix[i]!.join(', ')}] -> Work = [${work.join(', ')}].`,
        });
        break;
      }
    }
  }

  const deadlockedProcessIds = graph.processes
    .filter((_, i) => !finish[i])
    .map((p) => p.id);

  let status: RagDetectionStatus;
  let explanation: string;

  if (deadlockedProcessIds.length > 0) {
    status = 'DEADLOCK';
    const labels = graph.processes
      .filter((p) => deadlockedProcessIds.includes(p.id))
      .map((p) => p.label)
      .join(', ');
    explanation =
      mode === 'single-instance'
        ? `Deadlock detected! In a single-instance RAG, a cycle is both necessary and sufficient for deadlock. Deadlocked processes: ${labels}.`
        : `Multi-instance Deadlock detected! After matrix reduction, no remaining process can satisfy Request <= Work [${work.join(', ')}]. Deadlocked processes: ${labels}.`;
  } else if (hasCycle) {
    status = 'CYCLE_WITHOUT_DEADLOCK';
    explanation = `Cycle without Deadlock (Safe Cycle)! Although the multi-instance RAG contains a cycle, another process holding an instance can finish and release it, allowing all processes to complete.`;
  } else {
    status = 'NO_DEADLOCK';
    explanation = `No deadlock detected. All processes can finish cleanly with available resources.`;
  }

  return {
    mode,
    status,
    hasCycle,
    cycleNodeIds,
    cycleEdgeIds,
    deadlockedProcessIds,
    availableVector,
    allocationMatrix,
    requestMatrix,
    steps,
    explanation,
  };
}
