import React from 'react';
import { X } from 'lucide-react';

const VARIANTS = {
  slate: {
    container: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    dot: 'bg-slate-400',
  },
  indigo: {
    container: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/80',
    dot: 'bg-indigo-500',
  },
  gold: {
    container: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300/80 dark:border-amber-700/60',
    dot: 'bg-amber-500',
  },
  emerald: {
    container: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/80',
    dot: 'bg-emerald-500',
  },
  rose: {
    container: 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/80',
    dot: 'bg-rose-500',
  },
  sky: {
    container: 'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border-sky-200/80 dark:border-sky-800/80',
    dot: 'bg-sky-500',
  },
  purple: {
    container: 'bg-purple-50 dark:bg-purple-950/50 text-purple-800 dark:text-purple-300 border-purple-200/80 dark:border-purple-800/80',
    dot: 'bg-purple-500',
  },
};

const SIZES = {
  xs: 'px-1.5 py-0.5 text-[10px] gap-1',
  sm: 'px-2 py-0.5 text-xs gap-1.5',
  md: 'px-2.5 py-1 text-xs gap-1.5',
};

export function Badge({
  children,
  variant = 'slate',
  size = 'sm',
  dot = false,
  pulse = false,
  mono = false,
  icon: Icon,
  onRemove,
  className = '',
  ...props
}) {
  const selectedVariant = VARIANTS[variant] || VARIANTS.slate;
  const sizeClass = SIZES[size] || SIZES.sm;

  return (
    <span
      className={`inline-flex items-center justify-center font-medium rounded-md border select-none transition-colors ${
        selectedVariant.container
      } ${sizeClass} ${mono ? 'font-mono' : ''} ${className}`}
      {...props}
    >
      {dot && (
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          {pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${selectedVariant.dot}`}
            />
          )}
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${selectedVariant.dot}`} />
        </span>
      )}

      {Icon && <Icon className="w-3 h-3 shrink-0" />}

      <span>{children}</span>

      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 -mr-1 p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          title="Remove"
        >
          <X className="w-2.5 h-2.5" />
        </button>
      )}
    </span>
  );
}
