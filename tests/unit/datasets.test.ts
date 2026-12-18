import { generateRandomDataset } from '@/core/datasets/random';
import { clonePresetProcesses, PRESET_SCENARIOS } from '@/data/presets/scenarios';
import { validateProcessDataset } from '@/core/validation';

describe('Random Dataset Generator (T-17)', () => {
  it('generates deterministic valid datasets when given a seed', () => {
    const d1 = generateRandomDataset({
      processCount: 6,
      minArrivalTime: 0,
      maxArrivalTime: 5,
      minBurstTime: 1,
      maxBurstTime: 8,
      seed: 42,
    });
    const d2 = generateRandomDataset({
      processCount: 6,
      minArrivalTime: 0,
      maxArrivalTime: 5,
      minBurstTime: 1,
      maxBurstTime: 8,
      seed: 42,
    });

    expect(d1).toEqual(d2);
    expect(d1).toHaveLength(6);
    expect(validateProcessDataset(d1).valid).toBe(true);

    for (const proc of d1) {
      expect(proc.arrivalTime).toBeGreaterThanOrEqual(0);
      expect(proc.arrivalTime).toBeLessThanOrEqual(5);
      expect(proc.burstTime).toBeGreaterThanOrEqual(1);
      expect(proc.burstTime).toBeLessThanOrEqual(8);
    }
  });

  it('rejects invalid ranges or process counts', () => {
    expect(() => generateRandomDataset({ processCount: 0 })).toThrow();
    expect(() =>
      generateRandomDataset({ minArrivalTime: 5, maxArrivalTime: 2 })
    ).toThrow();
    expect(() => generateRandomDataset({ minBurstTime: 0 })).toThrow();
  });
});

describe('Preset Scenarios (T-18)', () => {
  it('provides all seven required educational scenarios with valid datasets', () => {
    expect(PRESET_SCENARIOS).toHaveLength(7);

    const names = PRESET_SCENARIOS.map((s) => s.name);
    expect(names).toEqual([
      'Basic Scheduling',
      'Convoy Effect',
      'Short vs Long Jobs',
      'Different Arrival Times',
      'Preemption',
      'Time Quantum Impact',
      'Context Switch Overhead',
    ]);

    for (const scenario of PRESET_SCENARIOS) {
      expect(scenario.description.length).toBeGreaterThan(10);
      expect(scenario.learningObjective.length).toBeGreaterThan(10);
      expect(validateProcessDataset(scenario.processes).valid).toBe(true);
    }
  });

  it('clones preset processes without mutating original preset data', () => {
    const scenario = PRESET_SCENARIOS[0]!;
    const originalFirstBurst = scenario.processes[0]!.burstTime;
    const cloned = clonePresetProcesses(scenario);
    cloned[0] = { ...cloned[0]!, burstTime: 999 };
    expect(scenario.processes[0]!.burstTime).toBe(originalFirstBurst);
  });
});
