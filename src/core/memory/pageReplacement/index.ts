import {
  ALL_PAGE_REPLACEMENT_ALGORITHMS,
  type BeladyAnomalyTransition,
  type BeladySweepPoint,
  type BeladySweepResult,
  type PageReplacementAlgorithmId,
  type PageReplacementComparisonResult,
  type PageReplacementConfig,
  type PageReplacementResult,
} from '@/core/memory/types';
import { MAX_FRAME_COUNT, MIN_FRAME_COUNT } from '@/core/memory/validation';
import { runClock } from './clock';
import { runFifo } from './fifo';
import { runLfu } from './lfu';
import { runLru } from './lru';
import { runOptimal } from './optimal';

export { runClock, runFifo, runLfu, runLru, runOptimal };

/**
 * Executes a single Page Replacement algorithm using the unified configuration contract.
 */
export function runPageReplacement(config: PageReplacementConfig): PageReplacementResult {
  switch (config.algorithm) {
    case 'FIFO':
      return runFifo(config.frameCount, config.referenceString);
    case 'OPT':
      return runOptimal(config.frameCount, config.referenceString);
    case 'LRU':
      return runLru(config.frameCount, config.referenceString);
    case 'CLOCK':
      return runClock(config.frameCount, config.referenceString);
    case 'LFU':
      return runLfu(config.frameCount, config.referenceString);
    default: {
      const exhaustive: never = config.algorithm;
      throw new Error(`Unsupported page replacement algorithm: ${String(exhaustive)}`);
    }
  }
}

/**
 * Executes all 5 Page Replacement algorithms on the exact same reference string and frame count.
 */
export function comparePageReplacement(
  frameCount: number,
  referenceString: readonly number[]
): PageReplacementComparisonResult {
  const refs = [...referenceString];
  const results = {} as Record<PageReplacementAlgorithmId, PageReplacementResult>;

  for (const algorithm of ALL_PAGE_REPLACEMENT_ALGORITHMS) {
    results[algorithm] = runPageReplacement({
      algorithm,
      frameCount,
      referenceString: refs,
    });
  }

  return {
    frameCount,
    referenceString: refs,
    results,
  };
}

/**
 * Evaluates Page Faults across frame counts 1..maxFrames for FIFO, LRU, and OPT,
 * flagging any frame increment where FIFO page faults strictly increase (Belady's Anomaly).
 */
export function runBeladySweep(
  referenceString: readonly number[],
  maxFrames = 7
): BeladySweepResult {
  const clampedMax = Math.max(
    MIN_FRAME_COUNT,
    Math.min(MAX_FRAME_COUNT, Math.floor(maxFrames))
  );
  const refs = [...referenceString];

  const points: BeladySweepPoint[] = [];
  const anomalyTransitions: BeladyAnomalyTransition[] = [];

  for (let frames = MIN_FRAME_COUNT; frames <= clampedMax; frames += 1) {
    const fifoFaults = runFifo(frames, refs).metrics.pageFaults;
    const lruFaults = runLru(frames, refs).metrics.pageFaults;
    const optFaults = runOptimal(frames, refs).metrics.pageFaults;

    const prev = points[points.length - 1];
    const isAnomalyIncrease = prev !== undefined && fifoFaults > prev.fifoFaults;

    if (isAnomalyIncrease && prev !== undefined) {
      anomalyTransitions.push({
        fromFrames: prev.frameCount,
        toFrames: frames,
        fromFaults: prev.fifoFaults,
        toFaults: fifoFaults,
      });
    }

    points.push({
      frameCount: frames,
      fifoFaults,
      lruFaults,
      optFaults,
      isAnomalyIncrease,
    });
  }

  return {
    referenceString: refs,
    maxFrames: clampedMax,
    points,
    anomalyDetected: anomalyTransitions.length > 0,
    anomalyTransitions,
  };
}
