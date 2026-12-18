import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    'bg-[var(--surface-elevated)] text-[var(--text-secondary)] border-[var(--border)]',
  accent:
    'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/30',
  success:
    'bg-[var(--success)]/12 text-[var(--success)] border-[var(--success)]/25',
  warning:
    'bg-[var(--warning)]/12 text-[var(--warning)] border-[var(--warning)]/25',
  danger:
    'bg-[var(--danger)]/12 text-[var(--danger)] border-[var(--danger)]/30',
  info:
    'bg-[var(--info)]/12 text-[var(--info)] border-[var(--info)]/25',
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
