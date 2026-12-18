import { buildExportFilename, generateSimulationCsv } from '@/core/export/csv';
import { serializeGanttSvg } from '@/core/export/png';
import { runSimulation } from '@/core/scheduling/engine';
import { getProcessColor } from '@/core/scheduling/types';

describe('Export Modules (T-29, T-30)', () => {
  const dataset = [
    { pid: 'P1', arrivalTime: 0, burstTime: 4, color: getProcessColor(0) },
    { pid: 'P2', arrivalTime: 1, burstTime: 3, color: getProcessColor(1) },
  ];

  it('generates accurate CSV without mutating simulation result (T-29)', () => {
    const result = runSimulation(dataset, {
      algorithm: 'FCFS',
      quantum: 2,
      contextSwitchOverhead: 0,
    });
    const snapshot = structuredClone(result);
    const csv = generateSimulationCsv(result);

    expect(result).toEqual(snapshot);
    expect(csv).toContain('Configuration,Algorithm,FCFS');
    expect(csv).toContain(
      'PID,Arrival Time,Burst Time,First Start Time,Completion Time,Turnaround Time,Waiting Time,Response Time'
    );
    expect(csv).toContain('P1,0,4,0,4,4,0,0');
    expect(csv).toContain('P2,1,3,4,7,6,3,3');
    expect(csv).toContain('Average Waiting Time,1.50');
    expect(buildExportFilename('FCFS', 'csv')).toMatch(/^os-lab-fcfs-.*\.csv$/);
  });

  it('serializes Gantt Chart SVG with dark background and dimensions (T-30)', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '600');
    svg.setAttribute('height', '120');
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('width', '100');
    rect.setAttribute('height', '40');
    svg.appendChild(rect);

    const { svgString, width, height } = serializeGanttSvg(svg);
    expect(width).toBe(600);
    expect(height).toBe(120);
    expect(svgString).toContain('fill="#09090B"');
    expect(svgString).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(buildExportFilename('SRTF', 'png')).toMatch(/^os-lab-srtf-.*\.png$/);
  });
});
