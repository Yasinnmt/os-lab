import {
  ALL_ALGORITHMS,
  type ProcessInput,
  type SchedulingConfig,
  type ValidationError,
  type ValidationResult,
} from '@/core/scheduling/types';

function isValidNonNegativeInteger(value: number): boolean {
  return Number.isFinite(value) && Number.isInteger(value) && value >= 0;
}

function isValidPositiveInteger(value: number): boolean {
  return Number.isFinite(value) && Number.isInteger(value) && value > 0;
}

/**
 * Validates a single process entry without mutating it.
 */
export function validateProcess(
  process: ProcessInput,
  existingPids?: ReadonlySet<string>,
  index?: number
): ValidationResult {
  const errors: ValidationError[] = [];
  const trimmedPid = process.pid.trim();

  if (trimmedPid.length === 0) {
    errors.push({
      field: 'pid',
      message: 'PID is required and cannot be empty.',
      pid: process.pid,
      index,
    });
  } else if (existingPids && existingPids.has(trimmedPid)) {
    errors.push({
      field: 'pid',
      message: `Duplicate PID "${trimmedPid}" is not allowed.`,
      pid: trimmedPid,
      index,
    });
  }

  if (!Number.isFinite(process.arrivalTime) || !Number.isInteger(process.arrivalTime)) {
    errors.push({
      field: 'arrivalTime',
      message: `Arrival Time for ${trimmedPid || 'process'} must be an integer.`,
      pid: trimmedPid || undefined,
      index,
    });
  } else if (process.arrivalTime < 0) {
    errors.push({
      field: 'arrivalTime',
      message: `Arrival Time for ${trimmedPid || 'process'} cannot be negative.`,
      pid: trimmedPid || undefined,
      index,
    });
  }

  if (!Number.isFinite(process.burstTime) || !Number.isInteger(process.burstTime)) {
    errors.push({
      field: 'burstTime',
      message: `Burst Time for ${trimmedPid || 'process'} must be an integer.`,
      pid: trimmedPid || undefined,
      index,
    });
  } else if (process.burstTime <= 0) {
    errors.push({
      field: 'burstTime',
      message: `Burst Time for ${trimmedPid || 'process'} must be greater than zero.`,
      pid: trimmedPid || undefined,
      index,
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates an entire process dataset without mutating the input array or elements.
 */
export function validateProcessDataset(processes: readonly ProcessInput[]): ValidationResult {
  const errors: ValidationError[] = [];

  if (processes.length === 0) {
    errors.push({
      field: 'dataset',
      message: 'Dataset must contain at least one process.',
    });
    return { valid: false, errors };
  }

  const seenPids = new Set<string>();

  processes.forEach((process, index) => {
    const result = validateProcess(process, seenPids, index);
    errors.push(...result.errors);
    const trimmedPid = process.pid.trim();
    if (trimmedPid.length > 0) {
      seenPids.add(trimmedPid);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates scheduling configuration parameters (algorithm, RR quantum, context switch overhead).
 */
export function validateSchedulingConfig(config: SchedulingConfig): ValidationResult {
  const errors: ValidationError[] = [];

  if (!ALL_ALGORITHMS.includes(config.algorithm)) {
    errors.push({
      field: 'algorithm',
      message: `Unsupported scheduling algorithm "${String(config.algorithm)}".`,
    });
  }

  if (config.algorithm === 'RR' && !isValidPositiveInteger(config.quantum)) {
    errors.push({
      field: 'quantum',
      message: 'Time Quantum must be a positive integer (>= 1).',
    });
  } else if (config.algorithm !== 'RR' && !isValidPositiveInteger(config.quantum)) {
    errors.push({
      field: 'quantum',
      message: 'Time Quantum must be a positive integer (>= 1).',
    });
  }

  if (!isValidNonNegativeInteger(config.contextSwitchOverhead)) {
    errors.push({
      field: 'contextSwitchOverhead',
      message: 'Context Switch Overhead must be a non-negative integer (>= 0).',
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates both the process dataset and scheduling configuration together.
 */
export function validateSimulationInput(
  processes: readonly ProcessInput[],
  config: SchedulingConfig
): ValidationResult {
  const datasetResult = validateProcessDataset(processes);
  const configResult = validateSchedulingConfig(config);
  const errors = [...datasetResult.errors, ...configResult.errors];

  return {
    valid: errors.length === 0,
    errors,
  };
}
