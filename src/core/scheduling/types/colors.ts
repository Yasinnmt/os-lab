/**
 * Process and special timeline colors — Obsidian + Spectral Jewel palette.
 */
export const PROCESS_PALETTE = [
  '#818CF8', // P1 - Electric Indigo
  '#22D3EE', // P2 - Vivid Cyan
  '#34D399', // P3 - Emerald
  '#FBBF24', // P4 - Amber
  '#F472B6', // P5 - Rose
  '#C084FC', // P6 - Violet
  '#FB923C', // P7 - Coral Orange
  '#38BDF8', // P8 - Sky Blue
] as const;

export const SEGMENT_COLORS = {
  idle: '#27272A',
  contextSwitch: '#52525B',
} as const;

/**
 * Deterministically picks a color from the predefined process palette by index.
 */
export function getProcessColor(index: number): string {
  const safeIndex = Math.abs(Math.floor(index)) % PROCESS_PALETTE.length;
  return PROCESS_PALETTE[safeIndex] ?? PROCESS_PALETTE[0];
}
