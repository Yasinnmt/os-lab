import type {
  SimulationResult,
  SimulationStepSnapshot,
} from '@/core/scheduling/types';

export function getInitialStepIndex(): number {
  return 0;
}

export function getLastStepIndex(result: SimulationResult): number {
  return Math.max(0, result.snapshots.length - 1);
}

export function clampStepIndex(result: SimulationResult, index: number): number {
  const last = getLastStepIndex(result);
  if (index < 0) return 0;
  if (index > last) return last;
  return Math.floor(index);
}

export function canStepForward(result: SimulationResult, currentIndex: number): boolean {
  return currentIndex < getLastStepIndex(result);
}

export function canStepBackward(currentIndex: number): boolean {
  return currentIndex > 0;
}

export function getNextStepIndex(result: SimulationResult, currentIndex: number): number {
  return clampStepIndex(result, currentIndex + 1);
}

export function getPreviousStepIndex(
  result: SimulationResult,
  currentIndex: number
): number {
  return clampStepIndex(result, currentIndex - 1);
}

export function getSnapshotAt(
  result: SimulationResult,
  index: number
): SimulationStepSnapshot {
  const safeIndex = clampStepIndex(result, index);
  const snapshot = result.snapshots[safeIndex];
  if (!snapshot) {
    throw new Error(`Simulation snapshot at index ${safeIndex} does not exist.`);
  }
  return snapshot;
}
