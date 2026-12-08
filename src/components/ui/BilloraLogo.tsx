import React from 'react';
import { cn } from '@/lib/utils';

interface BilloraLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showText?: boolean;
  showBadge?: boolean;
  showTagline?: boolean;
  theme?: 'light' | 'dark' | 'auto';
  className?: string;
}

const iconSizes = {
  xs: 'w-6 h-6 rounded-md',
  sm: 'w-8 h-8 rounded-lg',
  md: 'w-9 h-9 rounded-xl',
  lg: 'w-10 h-10 rounded-xl',
};

const svgSizes = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-5 h-5',
};

export function BilloraMark({
  size = 'md',
  className,
}: {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative flex items-center justify-center shrink-0 bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25 ring-1 ring-inset ring-white/20',
        iconSizes[size],
        className
      )}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={svgSizes[size]}
        aria-hidden="true"
      >
        {/* Top invoice / billing ledger bar */}
        <path
          d="M8.5 7.5H17.5C20.8137 7.5 23.5 10.1863 23.5 13.5C23.5 15.16 22.825 16.662 21.735 17.748C23.133 18.815 24 20.492 24 22.375C24 25.589 21.389 28.2 18.175 28.2H8.5C7.67157 28.2 7 27.5284 7 26.7V9C7 8.17157 7.67157 7.5 8.5 7.5Z"
          fill="white"
          fillOpacity="0.16"
        />
        {/* Crisp stylized Billora "B" + layered ledger accent */}
        <path
          d="M9.5 7.5H17C19.7614 7.5 22 9.73858 22 12.5C22 14.088 21.2593 15.5028 20.1047 16.4188C21.8495 17.3193 23 19.124 23 21.2C23 24.1823 20.5823 26.6 17.6 26.6H9.5C8.67157 26.6 8 25.9284 8 25.1V9C8 8.17157 8.67157 7.5 9.5 7.5Z"
          stroke="white"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 16.6H18.2"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Accent live node dot */}
        <circle cx="24.5" cy="7.5" r="2.5" fill="#A5F3FC" />
      </svg>
    </div>
  );
}

export function BilloraLogo({
  size = 'md',
  showText = true,
  showBadge = true,
  showTagline = false,
  theme = 'auto',
  className,
}: BilloraLogoProps) {
  const titleColor =
    theme === 'dark'
      ? 'text-white'
      : theme === 'light'
      ? 'text-slate-900'
      : 'text-slate-900 dark:text-slate-100';

  const badgeStyles =
    theme === 'dark'
      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
      : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800';

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <BilloraMark size={size} />
      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'font-bold tracking-tight leading-none',
                size === 'xs' ? 'text-sm' : size === 'sm' ? 'text-base' : 'text-lg',
                titleColor
              )}
            >
              Billora
            </span>
            {showBadge && (
              <span
                className={cn(
                  'text-[10px] font-semibold px-1.5 py-0.5 rounded border leading-none',
                  badgeStyles
                )}
              >
                SaaS
              </span>
            )}
          </div>
          {showTagline && (
            <span className="text-[11px] text-slate-400 mt-0.5 leading-tight">
              Smart Billing. Simple Business.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
