import {
  getProcessColor,
  type ProcessInput,
  type RandomDatasetOptions,
} from '@/core/scheduling/types';

/**
 * Mulberry32 deterministic PRNG for reproducible test generation.
 */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export const DEFAULT_RANDOM_OPTIONS: RandomDatasetOptions = {
  processCount: 5,
  minArrivalTime: 0,
  maxArrivalTime: 8,
  minBurstTime: 1,
  maxBurstTime: 10,
};

/**
 * Generates a valid, unique-PID process dataset within the configured ranges (T-17).
 */
export function generateRandomDataset(
  options: Partial<RandomDatasetOptions> = {}
): ProcessInput[] {
  const processCount = Math.floor(
    options.processCount ?? DEFAULT_RANDOM_OPTIONS.processCount
  );
  const minArrivalTime = Math.floor(
    options.minArrivalTime ?? DEFAULT_RANDOM_OPTIONS.minArrivalTime
  );
  const maxArrivalTime = Math.floor(
    options.maxArrivalTime ?? DEFAULT_RANDOM_OPTIONS.maxArrivalTime
  );
  const minBurstTime = Math.floor(
    options.minBurstTime ?? DEFAULT_RANDOM_OPTIONS.minBurstTime
  );
  const maxBurstTime = Math.floor(
    options.maxBurstTime ?? DEFAULT_RANDOM_OPTIONS.maxBurstTime
  );

  if (!Number.isInteger(processCount) || processCount < 1 || processCount > 26) {
    throw new Error('Process count must be an integer between 1 and 26.');
  }
  if (minArrivalTime < 0 || maxArrivalTime < minArrivalTime) {
    throw new Error('Arrival Time range must satisfy 0 <= min <= max.');
  }
  if (minBurstTime < 1 || maxBurstTime < minBurstTime) {
    throw new Error('Burst Time range must satisfy 1 <= min <= max.');
  }

  const rng =
    options.seed !== undefined
      ? createRng(options.seed)
      : () => Math.random();

  const processes: ProcessInput[] = [];
  for (let i = 0; i < processCount; i += 1) {
    processes.push({
      pid: `P${i + 1}`,
      arrivalTime: randomInt(rng, minArrivalTime, maxArrivalTime),
      burstTime: randomInt(rng, minBurstTime, maxBurstTime),
      color: getProcessColor(i),
    });
  }

  return processes;
}
