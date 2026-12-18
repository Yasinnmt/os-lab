import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-b from-[#6366F1] to-[#4F46E5] text-white font-semibold border border-[#818CF8]/40 shadow-[0_1px_2px_rgba(0,0,0,0.5),0_6px_18px_-4px_rgba(99,102,241,0.55),inset_0_1px_0_rgba(255,255,255,0.22)] hover:from-[#818CF8] hover:to-[#6366F1] hover:shadow-[0_8px_24px_-4px_rgba(99,102,241,0.7)] active:translate-y-[0.5px]',
  secondary:
    'bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] border border-transparent hover:bg-white/[0.06] hover:text-[var(--text-primary)]',
  destructive:
    'bg-[var(--danger)]/12 text-[var(--danger)] border border-[var(--danger)]/30 hover:bg-[var(--danger)]/20',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-[7px]',
  md: 'h-9 px-4 text-sm rounded-[8px]',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 font-medium transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none select-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    />
  );
}
