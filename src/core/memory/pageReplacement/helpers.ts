import {
  type FrameSlotState,
  type PageReplacementAlgorithmId,
  type PageReplacementMetrics,
  type PageReplacementStep,
} from '@/core/memory/types';
import { validatePageReplacementInput } from '@/core/memory/validation';

export function assertValidPageReplacement(
  algorithm: PageReplacementAlgorithmId,
  frameCount: number,
  referenceString: readonly number[]
): void {
  const validation = validatePageReplacementInput({
    algorithm,
    frameCount,
    referenceString,
  });
  if (!validation.valid) {
    throw new Error(validation.errors.map((e) => e.message).join(' '));
  }
}

export function createEmptyFrames(
  frameCount: number,
  options?: { withReferenceBit?: boolean; withFrequency?: boolean }
): FrameSlotState[] {
  return Array.from({ length: frameCount }, (_, frameIndex) => ({
    frameIndex,
    page: null,
    ...(options?.withReferenceBit ? { referenceBit: 0 as const } : {}),
    ...(options?.withFrequency ? { frequency: 0 } : {}),
  }));
}

export function cloneFrames(frames: readonly FrameSlotState[]): FrameSlotState[] {
  return frames.map((slot) => ({ ...slot }));
}

export function computePageReplacementMetrics(
  steps: readonly PageReplacementStep[]
): PageReplacementMetrics {
  const totalReferences = steps.length;
  const pageFaults = steps.reduce(
    (acc, step) => acc + (step.outcome === 'fault' ? 1 : 0),
    0
  );
  const pageHits = totalReferences - pageFaults;
  const faultRate = totalReferences === 0 ? 0 : (pageFaults / totalReferences) * 100;
  const hitRatio = totalReferences === 0 ? 0 : (pageHits / totalReferences) * 100;

  return {
    totalReferences,
    pageFaults,
    pageHits,
    faultRate,
    hitRatio,
  };
}
