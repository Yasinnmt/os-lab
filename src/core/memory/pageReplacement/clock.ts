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
 * Clock (Second Chance) Page Replacement (D-11).
 * - On hit: set R = 1 without moving the clock hand.
 * - On fault: scan circularly from the clock hand:
 *   - If frame is empty or R = 0: load new page with R = 1, advance hand to (idx + 1) % frameCount.
 *   - If R = 1: clear R = 0 (second chance) and advance hand.
 */
export function runClock(
  frameCount: number,
  referenceString: readonly number[]
): PageReplacementResult {
  assertValidPageReplacement('CLOCK', frameCount, referenceString);

  const refs = [...referenceString];
  const frames = createEmptyFrames(frameCount, { withReferenceBit: true });
  const steps: PageReplacementStep[] = [];
  let clockHand = 0;

  refs.forEach((page, stepIndex) => {
    const hitIndex = frames.findIndex((f) => f.page === page);

    if (hitIndex !== -1) {
      frames[hitIndex]!.referenceBit = 1;
      frames[hitIndex]!.lastUsedStep = stepIndex;
      steps.push({
        stepIndex,
        page,
        frames: cloneFrames(frames),
        outcome: 'hit',
        targetFrameIndex: hitIndex,
        evictedPage: null,
        clockHand,
        clockClearedFrames: [],
        explanation: `Page ${page} hit in Frame ${hitIndex}. Set R=1; clock hand stays at Frame ${clockHand}.`,
      });
      return;
    }

    const clearedFrames: number[] = [];
    let targetIndex = clockHand;
    let evictedPage: number | null = null;

    // Scan circularly until an empty frame or a frame with R=0 is found (at most frameCount + 1 iterations)
    for (let guard = 0; guard <= frameCount; guard += 1) {
      const slot = frames[clockHand]!;
      if (slot.page === null) {
        targetIndex = clockHand;
        evictedPage = null;
        frames[targetIndex] = {
          frameIndex: targetIndex,
          page,
          referenceBit: 1,
          loadedAtStep: stepIndex,
          lastUsedStep: stepIndex,
        };
        clockHand = (clockHand + 1) % frameCount;
        break;
      }

      if (slot.referenceBit === 0) {
        targetIndex = clockHand;
        evictedPage = slot.page;
        frames[targetIndex] = {
          frameIndex: targetIndex,
          page,
          referenceBit: 1,
          loadedAtStep: stepIndex,
          lastUsedStep: stepIndex,
        };
        clockHand = (clockHand + 1) % frameCount;
        break;
      }

      // Give second chance: clear R=1 -> R=0 and advance hand
      slot.referenceBit = 0;
      clearedFrames.push(clockHand);
      clockHand = (clockHand + 1) % frameCount;
    }

    let explanation: string;
    if (evictedPage === null) {
      explanation = `Page ${page} caused a Page Fault and was loaded into empty Frame ${targetIndex} (R=1); clock hand advanced to Frame ${clockHand}.`;
    } else if (clearedFrames.length > 0) {
      explanation = `Page ${page} caused a Page Fault. Clock cleared R=1 on Frame(s) [${clearedFrames.join(', ')}], then evicted Page ${evictedPage} (R=0) from Frame ${targetIndex}; hand advanced to Frame ${clockHand}.`;
    } else {
      explanation = `Page ${page} caused a Page Fault. Clock evicted Page ${evictedPage} (R=0) from Frame ${targetIndex} and loaded Page ${page} (R=1); hand advanced to Frame ${clockHand}.`;
    }

    steps.push({
      stepIndex,
      page,
      frames: cloneFrames(frames),
      outcome: 'fault',
      targetFrameIndex: targetIndex,
      evictedPage,
      clockHand,
      clockClearedFrames: clearedFrames,
      explanation,
    });
  });

  return {
    algorithm: 'CLOCK',
    frameCount,
    referenceString: refs,
    steps,
    metrics: computePageReplacementMetrics(steps),
  };
}
