interface OsLabLogoProps {
  className?: string;
}

/**
 * Custom geometric Kernel-Layers SVG brand mark for OS Lab.
 */
export function OsLabLogo({ className = 'w-8 h-8' }: OsLabLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="oslab-mark-grad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="15"
        fill="var(--surface)"
        stroke="url(#oslab-mark-grad)"
        strokeWidth="3"
      />
      <path
        d="M32 15L49 24.5L32 34L15 24.5L32 15Z"
        fill="url(#oslab-mark-grad)"
        fillOpacity="0.92"
      />
      <path
        d="M15 33L32 42.5L49 33"
        stroke="#818CF8"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 41.5L32 51L49 41.5"
        stroke="#22D3EE"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
