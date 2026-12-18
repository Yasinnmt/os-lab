/**
 * Process and special timeline colors from DESIGN.md Section 4.
 */
export const PROCESS_PALETTE = [
  '#60A5FA', // P1
  '#A78BFA', // P2
  '#34D399', // P3
  '#FBBF24', // P4
  '#F472B6', // P5
  '#22D3EE', // P6
  '#FB923C', // P7
  '#818CF8', // P8
] as const;

export const SEGMENT_COLORS = {
  idle: '#334155',
  contextSwitch: '#64748B',
} as const;

/**
 * Deterministically picks a color from the predefined process palette by index.
 */
export function getProcessColor(index: number): string {
  const safeIndex = Math.abs(Math.floor(index)) % PROCESS_PALETTE.length;
  return PROCESS_PALETTE[safeIndex] ?? PROCESS_PALETTE[0];
}
