import React from 'react';

export function Card({
  children,
  variant = 'default',
  hoverable = false,
  className = '',
  onClick,
  ...props
}) {
  const baseClasses =
    'rounded-xl border transition-all duration-150 overflow-hidden';

  const variants = {
    default:
      'bg-white dark:bg-[#0D121F] border-slate-200/80 dark:border-slate-800 shadow-card',
    interactive:
      'bg-white dark:bg-[#0D121F] border-slate-200/80 dark:border-slate-800 shadow-card hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-card-hover cursor-pointer transition-transform hover:-translate-y-0.5',
    muted:
      'bg-slate-50/70 dark:bg-[#090C14] border-slate-200/70 dark:border-slate-850',
    accent:
      'bg-white dark:bg-[#0D121F] border-indigo-200 dark:border-indigo-900/60 shadow-card',
    gold:
      'bg-white dark:bg-[#0D121F] border-amber-300/80 dark:border-amber-700/50 shadow-card',
  };

  const selectedVariant = hoverable ? variants.interactive : variants[variant] || variants.default;

  return (
    <div
      onClick={onClick}
      className={`${baseClasses} ${selectedVariant} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div
      className={`px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '', ...props }) {
  return (
    <h3
      className={`font-semibold text-slate-900 dark:text-slate-100 text-sm tracking-tight ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = '', ...props }) {
  return (
    <p
      className={`text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed ${className}`}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardContent({ children, className = '', ...props }) {
  return (
    <div className={`p-5 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div
      className={`px-5 py-3.5 bg-slate-50/50 dark:bg-slate-900/30 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3 text-xs ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
