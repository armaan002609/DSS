import { cn } from "@/lib/utils";

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Faceted cyber-shield + 4-point star vector emblem paired with the Tektur wordmark lockup.
 */
export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-[calc(7*var(--u))] sm:gap-[calc(10*var(--u))]", className)}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="size-[calc(24*var(--u))] shrink-0 sm:size-[calc(30*var(--u))]"
      >
        <defs>
          <linearGradient id="dss-brand-grad" x1="4" y1="4" x2="36" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff4d57" />
            <stop offset="100%" stopColor="#c8141e" />
          </linearGradient>
        </defs>
        {/* Outer octagonal security frame */}
        <path
          d="M20 2.5L33.5 8v10.5c0 9.1-5.8 16.5-13.5 19.2C12.3 35 6.5 27.6 6.5 18.5V8L20 2.5Z"
          fill="#11141d"
          stroke="url(#dss-brand-grad)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Inner telemetry facet ring */}
        <path
          d="M20 6.8L29.8 10.8v7.6c0 6.9-4.3 12.6-9.8 14.9-5.5-2.3-9.8-8-9.8-14.9v-7.6L20 6.8Z"
          fill="#05060a"
          stroke="#2dd4bf"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        {/* Signature 4-point star core */}
        <path
          d="M20 11.2c.65 4.85 3.95 8.15 8.8 8.8-4.85.65-8.15 3.95-8.8 8.8-.65-4.85-3.95-8.15-8.8-8.8 4.85-.65 8.15-3.95 8.8-8.8Z"
          fill="#f4f4f6"
        />
        <circle cx="20" cy="20" r="2.1" fill="#ff4d57" />
      </svg>

      {!compact && (
        <span className="font-wordmark inline-flex items-baseline whitespace-nowrap leading-none tracking-[-0.02em]">
          <span className="text-ink">DarkSpace</span>
          <span className="text-signal-red">Security</span>
        </span>
      )}
    </span>
  );
}
