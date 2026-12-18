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
 * Least Recently Used (LRU) Page Replacement.
 * Evicts the resident page with the oldest last-access timestamp.
 */
export function runLru(
  frameCount: number,
  referenceString: readonly number[]
): PageReplacementResult {
  assertValidPageReplacement('LRU', frameCount, referenceString);

  const refs = [...referenceString];
  const frames = createEmptyFrames(frameCount);
  const steps: PageReplacementStep[] = [];

  refs.forEach((page, stepIndex) => {
    const hitIndex = frames.findIndex((f) => f.page === page);

    if (hitIndex !== -1) {
      frames[hitIndex]!.lastUsedStep = stepIndex;
      steps.push({
        stepIndex,
        page,
        frames: cloneFrames(frames),
        outcome: 'hit',
        targetFrameIndex: hitIndex,
        evictedPage: null,
        explanation: `Page ${page} is already resident in Frame ${hitIndex} (Page Hit; recency updated to step ${stepIndex}).`,
      });
      return;
    }

    const emptyIndex = frames.findIndex((f) => f.page === null);
    if (emptyIndex !== -1) {
      frames[emptyIndex] = {
        frameIndex: emptyIndex,
        page,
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
        explanation: `Page ${page} caused a Page Fault and was loaded into empty Frame ${emptyIndex}.`,
      });
      return;
    }

    let victimIndex = 0;
    let oldestUse = Number.POSITIVE_INFINITY;

    for (let i = 0; i < frames.length; i += 1) {
      const lastUsed = frames[i]!.lastUsedStep ?? -1;
      if (lastUsed < oldestUse) {
        oldestUse = lastUsed;
        victimIndex = i;
      }
    }

    const evictedPage = frames[victimIndex]!.page!;
    frames[victimIndex] = {
      frameIndex: victimIndex,
      page,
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
      explanation: `Page ${page} caused a Page Fault. LRU evicted Page ${evictedPage} from Frame ${victimIndex} (last used at step ${oldestUse}).`,
    });
  });

  return {
    algorithm: 'LRU',
    frameCount,
    referenceString: refs,
    steps,
    metrics: computePageReplacementMetrics(steps),
  };
}
