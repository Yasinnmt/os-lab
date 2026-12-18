import {
  validateProcess,
  validateProcessDataset,
  validateSchedulingConfig,
  validateSimulationInput,
} from '@/core/validation';
import { getProcessColor, type ProcessInput, type SchedulingConfig } from '@/core/scheduling/types';

function makeProcess(
  pid: string,
  arrivalTime: number,
  burstTime: number,
  index = 0
): ProcessInput {
  return { pid, arrivalTime, burstTime, color: getProcessColor(index) };
}

describe('Process dataset validation', () => {
  it('accepts a valid dataset without mutating input', () => {
    const dataset: ProcessInput[] = [
      makeProcess('P1', 0, 5, 0),
      makeProcess('P2', 2, 3, 1),
      makeProcess('P3', 4, 1, 2),
    ];
    const snapshot = structuredClone(dataset);

    const result = validateProcessDataset(dataset);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(dataset).toEqual(snapshot);
  });

  it('rejects an empty dataset', () => {
    const result = validateProcessDataset([]);
    expect(result.valid).toBe(false);
    expect(result.errors[0]?.field).toBe('dataset');
  });

  it('rejects missing or whitespace-only PID', () => {
    const result = validateProcess(makeProcess('   ', 0, 4));
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'pid')).toBe(true);
  });

  it('rejects duplicate PIDs', () => {
    const dataset = [makeProcess('P1', 0, 4, 0), makeProcess('P1', 2, 3, 1)];
    const result = validateProcessDataset(dataset);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'pid' && e.message.includes('Duplicate'))).toBe(
      true
    );
  });

  it('rejects negative Arrival Time', () => {
    const result = validateProcess(makeProcess('P1', -1, 4));
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'arrivalTime')).toBe(true);
  });

  it('rejects non-integer or NaN Arrival Time', () => {
    expect(validateProcess(makeProcess('P1', 1.5, 4)).valid).toBe(false);
    expect(validateProcess(makeProcess('P1', Number.NaN, 4)).valid).toBe(false);
  });

  it('rejects zero and negative Burst Time', () => {
    const zeroResult = validateProcess(makeProcess('P1', 0, 0));
    expect(zeroResult.valid).toBe(false);
    expect(zeroResult.errors.some((e) => e.field === 'burstTime')).toBe(true);

    const negResult = validateProcess(makeProcess('P1', 0, -3));
    expect(negResult.valid).toBe(false);
    expect(negResult.errors.some((e) => e.field === 'burstTime')).toBe(true);
  });

  it('rejects non-integer Burst Time', () => {
    expect(validateProcess(makeProcess('P1', 0, 2.5)).valid).toBe(false);
  });
});

describe('Scheduling config validation', () => {
  const baseConfig: SchedulingConfig = {
    algorithm: 'RR',
    quantum: 2,
    contextSwitchOverhead: 0,
  };

  it('accepts a valid configuration', () => {
    expect(validateSchedulingConfig(baseConfig).valid).toBe(true);
  });

  it('rejects zero, negative, or non-integer Quantum', () => {
    expect(validateSchedulingConfig({ ...baseConfig, quantum: 0 }).valid).toBe(false);
    expect(validateSchedulingConfig({ ...baseConfig, quantum: -2 }).valid).toBe(false);
    expect(validateSchedulingConfig({ ...baseConfig, quantum: 1.5 }).valid).toBe(false);
  });

  it('rejects negative or non-integer Context Switch Overhead', () => {
    expect(validateSchedulingConfig({ ...baseConfig, contextSwitchOverhead: -1 }).valid).toBe(
      false
    );
    expect(validateSchedulingConfig({ ...baseConfig, contextSwitchOverhead: 0.5 }).valid).toBe(
      false
    );
  });

  it('combines dataset and config validation in validateSimulationInput', () => {
    const res = validateSimulationInput([], { ...baseConfig, quantum: 0 });
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(2);
  });
});
