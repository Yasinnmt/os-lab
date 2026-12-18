import {
  ALGORITHM_METADATA,
  ALL_ALGORITHMS,
  DEFAULT_CONTEXT_SWITCH_OVERHEAD,
  DEFAULT_QUANTUM,
  getProcessColor,
  PROCESS_PALETTE,
  type ProcessInput,
  type SchedulingConfig,
} from '@/core/scheduling/types';

describe('Core domain types and constants', () => {
  it('defines metadata for all five approved algorithms', () => {
    expect(ALL_ALGORITHMS).toEqual(['FCFS', 'SPN', 'HRRN', 'RR', 'SRTF']);
    for (const algo of ALL_ALGORITHMS) {
      expect(ALGORITHM_METADATA[algo].id).toBe(algo);
    }
    expect(ALGORITHM_METADATA.RR.requiresQuantum).toBe(true);
    expect(ALGORITHM_METADATA.FCFS.classification).toBe('non-preemptive');
    expect(ALGORITHM_METADATA.SRTF.classification).toBe('preemptive');
  });

  it('provides deterministic process colors wrapping around the palette', () => {
    expect(getProcessColor(0)).toBe(PROCESS_PALETTE[0]);
    expect(getProcessColor(PROCESS_PALETTE.length)).toBe(PROCESS_PALETTE[0]);
    expect(getProcessColor(3)).toBe(PROCESS_PALETTE[3]);
  });

  it('supports typed ProcessInput and SchedulingConfig contracts', () => {
    const process: ProcessInput = {
      pid: 'P1',
      arrivalTime: 0,
      burstTime: 5,
      color: getProcessColor(0),
    };
    const config: SchedulingConfig = {
      algorithm: 'RR',
      quantum: DEFAULT_QUANTUM,
      contextSwitchOverhead: DEFAULT_CONTEXT_SWITCH_OVERHEAD,
    };

    expect(process.pid).toBe('P1');
    expect(config.quantum).toBe(2);
    expect(config.contextSwitchOverhead).toBe(0);
  });
});
