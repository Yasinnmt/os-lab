import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    'bg-white/[0.04] text-[var(--text-secondary)] border-white/[0.09]',
  accent:
    'bg-[#6366F1]/15 text-[#A5B4FC] border-[#818CF8]/30',
  success:
    'bg-[#10B981]/14 text-[#34D399] border-[#34D399]/25',
  warning:
    'bg-[#F59E0B]/14 text-[#FBBF24] border-[#FBBF24]/25',
  danger:
    'bg-[#F43F5E]/14 text-[#FB7185] border-[#FB7185]/30',
  info:
    'bg-[#06B6D4]/14 text-[#22D3EE] border-[#22D3EE]/25',
};

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[11px] font-medium border whitespace-nowrap leading-4',
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    />
  );
}
