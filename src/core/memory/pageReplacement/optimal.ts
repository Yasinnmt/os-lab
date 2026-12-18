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
 * Optimal (OPT / Belady's) Page Replacement.
 * Evicts the resident page that will not be used for the longest period in the future.
 * Tie-breaker (D-10): if multiple resident pages are never used again, evict the oldest loaded page (FIFO).
 */
export function runOptimal(
  frameCount: number,
  referenceString: readonly number[]
): PageReplacementResult {
  assertValidPageReplacement('OPT', frameCount, referenceString);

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
        explanation: `Page ${page} is already resident in Frame ${hitIndex} (Page Hit).`,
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

    // Find the resident page with the farthest next use; break ties by smallest loadedAtStep (D-10)
    let victimIndex = 0;
    let farthestUse = -1;
    let victimLoadedAt = Number.POSITIVE_INFINITY;

    for (let i = 0; i < frames.length; i += 1) {
      const slot = frames[i]!;
      const nextIndex = refs.indexOf(slot.page!, stepIndex + 1);
      const nextUse = nextIndex === -1 ? Number.POSITIVE_INFINITY : nextIndex;
      const loadedAt = slot.loadedAtStep ?? 0;

      if (
        nextUse > farthestUse ||
        (nextUse === farthestUse && loadedAt < victimLoadedAt)
      ) {
        victimIndex = i;
        farthestUse = nextUse;
        victimLoadedAt = loadedAt;
      }
    }

    const evictedPage = frames[victimIndex]!.page!;
    frames[victimIndex] = {
      frameIndex: victimIndex,
      page,
      loadedAtStep: stepIndex,
      lastUsedStep: stepIndex,
    };

    const reason =
      farthestUse === Number.POSITIVE_INFINITY
        ? `is never referenced again (oldest loaded among unused pages, loaded at step ${victimLoadedAt})`
        : `has the farthest next use at step ${farthestUse}`;

    steps.push({
      stepIndex,
      page,
      frames: cloneFrames(frames),
      outcome: 'fault',
      targetFrameIndex: victimIndex,
      evictedPage,
      explanation: `Page ${page} caused a Page Fault. OPT evicted Page ${evictedPage} from Frame ${victimIndex} because it ${reason}.`,
    });
  });

  return {
    algorithm: 'OPT',
    frameCount,
    referenceString: refs,
    steps,
    metrics: computePageReplacementMetrics(steps),
  };
}
