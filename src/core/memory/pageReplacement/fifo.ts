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
 * First-In, First-Out (FIFO) Page Replacement.
 * Evicts the page that was loaded into memory earliest.
 */
export function runFifo(
  frameCount: number,
  referenceString: readonly number[]
): PageReplacementResult {
  assertValidPageReplacement('FIFO', frameCount, referenceString);

  const refs = [...referenceString];
  const frames = createEmptyFrames(frameCount);
  const steps: PageReplacementStep[] = [];
  let fifoPointer = 0;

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

    const victimIndex = fifoPointer;
    const victimSlot = frames[victimIndex]!;
    const evictedPage = victimSlot.page!;
    const loadedAt = victimSlot.loadedAtStep ?? 0;

    frames[victimIndex] = {
      frameIndex: victimIndex,
      page,
      loadedAtStep: stepIndex,
      lastUsedStep: stepIndex,
    };
    fifoPointer = (fifoPointer + 1) % frameCount;

    steps.push({
      stepIndex,
      page,
      frames: cloneFrames(frames),
      outcome: 'fault',
      targetFrameIndex: victimIndex,
      evictedPage,
      explanation: `Page ${page} caused a Page Fault. FIFO evicted oldest Page ${evictedPage} (loaded at step ${loadedAt}) from Frame ${victimIndex}.`,
    });
  });

  return {
    algorithm: 'FIFO',
    frameCount,
    referenceString: refs,
    steps,
    metrics: computePageReplacementMetrics(steps),
  };
}
