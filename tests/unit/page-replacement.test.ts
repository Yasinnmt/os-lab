import { describe, expect, it } from 'vitest';
import {
  comparePageReplacement,
  runBeladySweep,
  runClock,
  runFifo,
  runLfu,
  runLru,
  runOptimal,
  runPageReplacement,
} from '@/core/memory/pageReplacement';
import { ALL_PAGE_REPLACEMENT_ALGORITHMS } from '@/core/memory/types';

// Classic Silberschatz textbook reference string (length 20)
const SILBERSCHATZ_SEQ = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];

// Classic Belady's Anomaly sequence (FIFO: 9 faults @ 3 frames, 10 faults @ 4 frames)
const BELADY_SEQ = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];

describe('Page Replacement Core Engine (T-36)', () => {
  describe('FIFO', () => {
    it('matches classic textbook fault count (15 faults on Silberschatz sequence @ 3 frames)', () => {
      const input = [...SILBERSCHATZ_SEQ];
      const result = runFifo(3, input);

      expect(result.metrics.totalReferences).toBe(20);
      expect(result.metrics.pageFaults).toBe(15);
      expect(result.metrics.pageHits).toBe(5);
      expect(result.metrics.faultRate).toBeCloseTo(75, 5);
      expect(result.metrics.hitRatio).toBeCloseTo(25, 5);
      expect(input).toEqual(SILBERSCHATZ_SEQ); // no mutation
    });

    it('reproduces Belady’s Anomaly: 9 faults at 3 frames and 10 faults at 4 frames', () => {
      const res3 = runFifo(3, BELADY_SEQ);
      const res4 = runFifo(4, BELADY_SEQ);

      expect(res3.metrics.pageFaults).toBe(9);
      expect(res4.metrics.pageFaults).toBe(10);
    });
  });

  describe('OPT (Optimal)', () => {
    it('matches classic textbook fault count (9 faults on Silberschatz sequence @ 3 frames)', () => {
      const result = runOptimal(3, SILBERSCHATZ_SEQ);

      expect(result.metrics.pageFaults).toBe(9);
      expect(result.metrics.pageHits).toBe(11);
      expect(result.metrics.hitRatio).toBeCloseTo(55, 5);
    });

    it('breaks ties among pages never used again by evicting oldest loaded page (D-10)', () => {
      // Load 1 (step 0), 2 (step 1), 3 (step 2). Then request 4 (step 3):
      // Neither 1, 2, nor 3 is used again -> must evict page 1 (oldest loaded).
      const result = runOptimal(3, [1, 2, 3, 4]);
      const step3 = result.steps[3]!;
      expect(step3.outcome).toBe('fault');
      expect(step3.evictedPage).toBe(1);
      expect(step3.frames.map((f) => f.page)).toEqual([4, 2, 3]);
    });
  });

  describe('LRU (Least Recently Used)', () => {
    it('matches classic textbook fault count (12 faults on Silberschatz sequence @ 3 frames)', () => {
      const result = runLru(3, SILBERSCHATZ_SEQ);

      expect(result.metrics.pageFaults).toBe(12);
      expect(result.metrics.pageHits).toBe(8);
      expect(result.metrics.hitRatio).toBeCloseTo(40, 5);
    });

    it('updates recency on hits so recently hit page is protected from eviction', () => {
      // Load 1, 2, 3; hit 1 (now 2 is LRU); request 4 -> must evict 2
      const result = runLru(3, [1, 2, 3, 1, 4]);
      expect(result.steps[3]!.outcome).toBe('hit');
      expect(result.steps[4]!.evictedPage).toBe(2);
      expect(result.steps[4]!.frames.map((f) => f.page)).toEqual([1, 4, 3]);
    });
  });

  describe('Clock (Second Chance — D-11)', () => {
    it('sets R=1 on hit without moving clock hand, and wraps around clearing R=1 on fault', () => {
      // Step 0: load 1 -> F0(1,R=1), hand=1
      // Step 1: load 2 -> F1(2,R=1), hand=2
      // Step 2: load 3 -> F2(3,R=1), hand=0
      // Step 3: hit 2  -> F1(2,R=1), hand MUST stay at 0
      // Step 4: fault 4 -> scans F0(R=1->0), F1(R=1->0), F2(R=1->0), wraps to F0(R=0) -> evicts 1, loads 4(R=1), hand=1
      const result = runClock(3, [1, 2, 3, 2, 4]);

      expect(result.steps[2]!.clockHand).toBe(0);
      expect(result.steps[3]!.outcome).toBe('hit');
      expect(result.steps[3]!.clockHand).toBe(0); // hand did NOT move on hit

      const step4 = result.steps[4]!;
      expect(step4.outcome).toBe('fault');
      expect(step4.evictedPage).toBe(1);
      expect(step4.clockClearedFrames).toEqual([0, 1, 2]);
      expect(step4.clockHand).toBe(1);
      expect(step4.frames.map((f) => ({ page: f.page, r: f.referenceBit }))).toEqual([
        { page: 4, r: 1 },
        { page: 2, r: 0 },
        { page: 3, r: 0 },
      ]);
    });

    it('gives a second chance to a re-referenced page and evicts the next R=0 frame', () => {
      // After step 4 above: F0(4,R=1), F1(2,R=0), F2(3,R=0), hand=1
      // Step 5: hit 2 -> F1(2,R=1), hand stays 1
      // Step 6: fault 5 -> scans F1(R=1->0), then F2(R=0) -> evicts 3, loads 5(R=1), hand=0
      const result = runClock(3, [1, 2, 3, 2, 4, 2, 5]);
      const step6 = result.steps[6]!;

      expect(step6.evictedPage).toBe(3);
      expect(step6.clockClearedFrames).toEqual([1]);
      expect(step6.clockHand).toBe(0);
      expect(step6.frames.map((f) => ({ page: f.page, r: f.referenceBit }))).toEqual([
        { page: 4, r: 1 },
        { page: 2, r: 0 },
        { page: 5, r: 1 },
      ]);
    });
  });

  describe('LFU (Least Frequently Used — D-10)', () => {
    it('evicts the page with minimum frequency and breaks ties using LRU', () => {
      // 3 frames:
      // 0: load 1 (f=1, u=0)
      // 1: load 2 (f=1, u=1)
      // 2: load 3 (f=1, u=2)
      // 3: hit 1  (f=2, u=3)
      // 4: hit 1  (f=3, u=4)
      // 5: fault 4 -> min freq is 1 shared by page 2 (u=1) and page 3 (u=2) -> LRU tie-breaker evicts page 2
      const result = runLfu(3, [1, 2, 3, 1, 1, 4]);
      const step5 = result.steps[5]!;

      expect(step5.outcome).toBe('fault');
      expect(step5.evictedPage).toBe(2);
      expect(step5.frames.map((f) => ({ page: f.page, f: f.frequency }))).toEqual([
        { page: 1, f: 3 },
        { page: 4, f: 1 },
        { page: 3, f: 1 },
      ]);
    });
  });

  describe('Edge Cases, Comparison & Belady’s Anomaly Sweep', () => {
    it('handles all-hits after first load and all-faults cleanly across all 5 algorithms', () => {
      for (const algorithm of ALL_PAGE_REPLACEMENT_ALGORITHMS) {
        const mostlyHits = runPageReplacement({
          algorithm,
          frameCount: 1,
          referenceString: [5, 5, 5, 5],
        });
        expect(mostlyHits.metrics.pageFaults).toBe(1);
        expect(mostlyHits.metrics.pageHits).toBe(3);

        const allFaults = runPageReplacement({
          algorithm,
          frameCount: 2,
          referenceString: [1, 2, 3, 4],
        });
        expect(allFaults.metrics.pageFaults).toBe(4);
        expect(allFaults.metrics.pageHits).toBe(0);
      }
    });

    it('compares all 5 algorithms on identical inputs', () => {
      const comparison = comparePageReplacement(3, SILBERSCHATZ_SEQ);
      expect(Object.keys(comparison.results)).toEqual([...ALL_PAGE_REPLACEMENT_ALGORITHMS]);
      expect(comparison.results.OPT.metrics.pageFaults).toBeLessThanOrEqual(
        comparison.results.LRU.metrics.pageFaults
      );
      expect(comparison.results.LRU.metrics.pageFaults).toBeLessThanOrEqual(
        comparison.results.FIFO.metrics.pageFaults
      );
    });

    it('flags Belady’s Anomaly on the classic sequence and shows monotonic LRU/OPT curves', () => {
      const sweep = runBeladySweep(BELADY_SEQ, 6);

      expect(sweep.anomalyDetected).toBe(true);
      expect(sweep.anomalyTransitions).toContainEqual({
        fromFrames: 3,
        toFrames: 4,
        fromFaults: 9,
        toFaults: 10,
      });

      const point4 = sweep.points.find((p) => p.frameCount === 4)!;
      expect(point4.isAnomalyIncrease).toBe(true);

      // Stack algorithms (LRU & OPT) never suffer Belady's Anomaly
      for (let i = 1; i < sweep.points.length; i += 1) {
        expect(sweep.points[i]!.lruFaults).toBeLessThanOrEqual(
          sweep.points[i - 1]!.lruFaults
        );
        expect(sweep.points[i]!.optFaults).toBeLessThanOrEqual(
          sweep.points[i - 1]!.optFaults
        );
      }
    });
  });
});
