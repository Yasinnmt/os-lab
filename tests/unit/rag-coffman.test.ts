import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COFFMAN_CONFIG,
  simulateCoffmanPrevention,
} from '@/core/deadlock/coffman';
import { detectRagDeadlock, validateRagGraph } from '@/core/deadlock/rag';
import { type RagGraphInput } from '@/core/deadlock/types';

describe('RAG Deadlock Detection & 4 Coffman Conditions Core Engines (T-41)', () => {
  describe('RAG Deadlock Detection (D-15)', () => {
    it('detects single-instance circular wait as DEADLOCK with exact cycle nodes/edges', () => {
      const graph: RagGraphInput = {
        processes: [
          { id: 'P1', label: 'P1', color: '#818CF8' },
          { id: 'P2', label: 'P2', color: '#22D3EE' },
        ],
        resources: [
          { id: 'R1', label: 'R1', totalInstances: 1 },
          { id: 'R2', label: 'R2', totalInstances: 1 },
        ],
        edges: [
          { id: 'e1', kind: 'assignment', processId: 'P1', resourceId: 'R1' },
          { id: 'e2', kind: 'request', processId: 'P1', resourceId: 'R2' },
          { id: 'e3', kind: 'assignment', processId: 'P2', resourceId: 'R2' },
          { id: 'e4', kind: 'request', processId: 'P2', resourceId: 'R1' },
        ],
      };

      const result = detectRagDeadlock(graph);
      expect(result.mode).toBe('single-instance');
      expect(result.status).toBe('DEADLOCK');
      expect(result.hasCycle).toBe(true);
      expect(result.deadlockedProcessIds).toEqual(['P1', 'P2']);
      expect(result.cycleEdgeIds).toHaveLength(4);
    });

    it('classifies multi-instance safe cycle as CYCLE_WITHOUT_DEADLOCK (D-15)', () => {
      // Classic Silberschatz multi-instance cycle without deadlock:
      // R1 has 2 instances (assigned to P1 & P2), R2 has 2 instances (assigned to P3 & P4)
      // Cycle: P1 -> R2 -> P3 -> R1 -> P1, BUT P2 and P4 have no outgoing requests so they finish and release!
      const graph: RagGraphInput = {
        processes: [
          { id: 'P1', label: 'P1', color: '#818CF8' },
          { id: 'P2', label: 'P2', color: '#22D3EE' },
          { id: 'P3', label: 'P3', color: '#34D399' },
          { id: 'P4', label: 'P4', color: '#FBBF24' },
        ],
        resources: [
          { id: 'R1', label: 'R1', totalInstances: 2 },
          { id: 'R2', label: 'R2', totalInstances: 2 },
        ],
        edges: [
          { id: 'e1', kind: 'assignment', processId: 'P1', resourceId: 'R1' },
          { id: 'e2', kind: 'assignment', processId: 'P2', resourceId: 'R1' },
          { id: 'e3', kind: 'request', processId: 'P1', resourceId: 'R2' },
          { id: 'e4', kind: 'assignment', processId: 'P3', resourceId: 'R2' },
          { id: 'e5', kind: 'assignment', processId: 'P4', resourceId: 'R2' },
          { id: 'e6', kind: 'request', processId: 'P3', resourceId: 'R1' },
        ],
      };

      const result = detectRagDeadlock(graph);
      expect(result.mode).toBe('multi-instance');
      expect(result.hasCycle).toBe(true);
      expect(result.status).toBe('CYCLE_WITHOUT_DEADLOCK');
      expect(result.deadlockedProcessIds).toEqual([]);
    });

    it('identifies exact subset of deadlocked processes in multi-instance true deadlock', () => {
      // P3 can finish (no requests, holds nothing), P1 & P2 deadlock on R1(2 instances) & R2(1 instance)
      const graph: RagGraphInput = {
        processes: [
          { id: 'P1', label: 'P1', color: '#818CF8' },
          { id: 'P2', label: 'P2', color: '#22D3EE' },
          { id: 'P3', label: 'P3', color: '#34D399' },
        ],
        resources: [
          { id: 'R1', label: 'R1', totalInstances: 2 },
          { id: 'R2', label: 'R2', totalInstances: 1 },
        ],
        edges: [
          { id: 'e1', kind: 'assignment', processId: 'P1', resourceId: 'R1' },
          { id: 'e2', kind: 'assignment', processId: 'P1', resourceId: 'R1' },
          { id: 'e3', kind: 'request', processId: 'P1', resourceId: 'R2' },
          { id: 'e4', kind: 'assignment', processId: 'P2', resourceId: 'R2' },
          { id: 'e5', kind: 'request', processId: 'P2', resourceId: 'R1' },
        ],
      };

      const result = detectRagDeadlock(graph);
      expect(result.mode).toBe('multi-instance');
      expect(result.status).toBe('DEADLOCK');
      expect(result.deadlockedProcessIds).toEqual(['P1', 'P2']);
    });

    it('rejects assignment edges exceeding resource instance count', () => {
      const invalid: RagGraphInput = {
        processes: [
          { id: 'P1', label: 'P1', color: '#818CF8' },
          { id: 'P2', label: 'P2', color: '#22D3EE' },
        ],
        resources: [{ id: 'R1', label: 'R1', totalInstances: 1 }],
        edges: [
          { id: 'e1', kind: 'assignment', processId: 'P1', resourceId: 'R1' },
          { id: 'e2', kind: 'assignment', processId: 'P2', resourceId: 'R1' },
        ],
      };

      expect(validateRagGraph(invalid).valid).toBe(false);
      expect(() => detectRagDeadlock(invalid)).toThrow();
    });
  });

  describe('Four Coffman Conditions Prevention Engine', () => {
    it('deadlocks when all 4 conditions hold, and prevents deadlock when any single condition is broken', () => {
      const allActive = simulateCoffmanPrevention(DEFAULT_COFFMAN_CONFIG);
      expect(allActive.deadlocked).toBe(true);
      expect(allActive.brokenConditions).toEqual([]);

      const breakME = simulateCoffmanPrevention({
        ...DEFAULT_COFFMAN_CONFIG,
        breakMutualExclusion: true,
      });
      expect(breakME.deadlocked).toBe(false);
      expect(breakME.brokenConditions).toEqual(['MUTUAL_EXCLUSION']);

      const breakHW = simulateCoffmanPrevention({
        ...DEFAULT_COFFMAN_CONFIG,
        breakHoldAndWait: true,
      });
      expect(breakHW.deadlocked).toBe(false);
      expect(breakHW.brokenConditions).toEqual(['HOLD_AND_WAIT']);

      const breakNP = simulateCoffmanPrevention({
        ...DEFAULT_COFFMAN_CONFIG,
        breakNoPreemption: true,
      });
      expect(breakNP.deadlocked).toBe(false);
      expect(breakNP.brokenConditions).toEqual(['NO_PREEMPTION']);

      const breakCW = simulateCoffmanPrevention({
        ...DEFAULT_COFFMAN_CONFIG,
        breakCircularWait: true,
      });
      expect(breakCW.deadlocked).toBe(false);
      expect(breakCW.brokenConditions).toEqual(['CIRCULAR_WAIT']);
    });
  });
});
