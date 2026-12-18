import {
  type PageReplacementResult,
  type PageReplacementStep,
} from '@/core/memory/types';
import {
  assertValidPageReplacement,
  cloneFrames,
  computePageReplacementMetrics,
  createEmptyFrames,
} from './helpers';

/**
 * Least Frequently Used (LFU) Page Replacement (D-10).
 * Tracks in-memory access frequency per resident page (resets to 1 when a page is reloaded).
 * Tie-breaker (D-10): if multiple resident pages share the minimum frequency, evict the least recently used (smallest lastUsedStep).
 */
export function runLfu(
  frameCount: number,
  referenceString: readonly number[]
): PageReplacementResult {
  assertValidPageReplacement('LFU', frameCount, referenceString);

  const refs = [...referenceString];
  const frames = createEmptyFrames(frameCount, { withFrequency: true });
  const steps: PageReplacementStep[] = [];

  refs.forEach((page, stepIndex) => {
    const hitIndex = frames.findIndex((f) => f.page === page);

    if (hitIndex !== -1) {
      const nextFreq = (frames[hitIndex]!.frequency ?? 0) + 1;
      frames[hitIndex]!.frequency = nextFreq;
      frames[hitIndex]!.lastUsedStep = stepIndex;
      steps.push({
        stepIndex,
        page,
        frames: cloneFrames(frames),
        outcome: 'hit',
        targetFrameIndex: hitIndex,
        evictedPage: null,
        explanation: `Page ${page} hit in Frame ${hitIndex} (frequency incremented to ${nextFreq}).`,
      });
      return;
    }

    const emptyIndex = frames.findIndex((f) => f.page === null);
    if (emptyIndex !== -1) {
      frames[emptyIndex] = {
        frameIndex: emptyIndex,
        page,
        frequency: 1,
        loadedAtStep: stepIndex,
        lastUsedStep: stepIndex,
      };
      steps.push({
        stepIndex,
        page,
        frames: cloneFrames(frames),
        outcome: 'fault',
        targetFrameIndex: emptyIndex,
        evictedPage: null,
        explanation: `Page ${page} caused a Page Fault and was loaded into empty Frame ${emptyIndex} (frequency = 1).`,
      });
      return;
    }

    let victimIndex = 0;
    let minFreq = Number.POSITIVE_INFINITY;
    let oldestUse = Number.POSITIVE_INFINITY;

    for (let i = 0; i < frames.length; i += 1) {
      const slot = frames[i]!;
      const freq = slot.frequency ?? 0;
      const lastUsed = slot.lastUsedStep ?? -1;

      if (freq < minFreq || (freq === minFreq && lastUsed < oldestUse)) {
        minFreq = freq;
        oldestUse = lastUsed;
        victimIndex = i;
      }
    }

    const evictedPage = frames[victimIndex]!.page!;
    frames[victimIndex] = {
      frameIndex: victimIndex,
      page,
      frequency: 1,
      loadedAtStep: stepIndex,
      lastUsedStep: stepIndex,
    };

    steps.push({
      stepIndex,
      page,
      frames: cloneFrames(frames),
      outcome: 'fault',
      targetFrameIndex: victimIndex,
      evictedPage,
      explanation: `Page ${page} caused a Page Fault. LFU evicted Page ${evictedPage} from Frame ${victimIndex} (lowest frequency = ${minFreq}, LRU step ${oldestUse}).`,
    });
  });

  return {
    algorithm: 'LFU',
    frameCount,
    referenceString: refs,
    steps,
    metrics: computePageReplacementMetrics(steps),
  };
}
