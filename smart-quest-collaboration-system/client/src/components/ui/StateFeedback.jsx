import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Info,
  RefreshCw,
  Inbox,
  Loader2,
  X,
} from 'lucide-react';
import { Button } from './Button';

/**
 * 1. Animated Skeleton Loader for cards and content
 */
export function Skeleton({ className = '', rounded = 'rounded-md' }) {
  return (
    <div
      className={`animate-pulse bg-slate-200 dark:bg-slate-800/80 ${rounded} ${className}`}
    />
  );
}

export function QuestCardSkeleton() {
  return (
    <div className="p-4 bg-white dark:bg-[#0D121F] rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-20 rounded-md" />
        <Skeleton className="h-4 w-12 rounded-full" />
      </div>
      <Skeleton className="h-5 w-4/5 rounded-md" />
      <Skeleton className="h-3 w-full rounded-md" />
      <Skeleton className="h-3 w-2/3 rounded-md" />
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-6 rounded-full" />
      </div>
    </div>
  );
}

/**
 * 2. Centered Loading Spinner with label
 */
export function LoadingState({
  message = 'Loading...',
  subtext,
  className = 'py-12',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${className}`}
    >
      <div className="w-9 h-9 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-3" />
      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
        {message}
      </p>
      {subtext && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          {subtext}
        </p>
      )}
    </div>
  );
}

/**
 * 3. Empty State with customizable icon, title, description, and action
 */
export function EmptyState({
  icon: Icon = Inbox,
  title = 'No items found',
  description = 'There are no records to display matching your criteria.',
  actionLabel,
  onAction,
  className = 'py-12',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center px-4 ${className}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-center text-slate-400 dark:text-slate-500 mb-3 shadow-xs">
        <Icon className="w-6 h-6 stroke-[1.5]" />
      </div>

      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
        {title}
      </h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mb-4 leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

/**
 * 4. Error State with optional retry button
 */
export function ErrorState({
  title = 'Something went wrong',
  message = 'An unexpected error occurred while communicating with the server.',
  onRetry,
  className = 'py-8',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center px-4 ${className}`}
    >
      <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-3">
        <AlertCircle className="w-5 h-5" />
      </div>

      <h4 className="text-sm font-semibold text-rose-700 dark:text-rose-300 mb-1">
        {title}
      </h4>
      <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mb-4 leading-relaxed">
        {message}
      </p>

      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          leftIcon={RefreshCw}
          onClick={onRetry}
        >
          Try Again
        </Button>
      )}
    </div>
  );
}

/**
 * 5. General Alert Banner (info, warning, error, success)
 */
export function Alert({
  variant = 'info',
  title,
  children,
  onClose,
  className = '',
}) {
  const styles = {
    info: {
      container:
        'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-200/80 dark:border-indigo-900/60 text-indigo-900 dark:text-indigo-200',
      icon: Info,
      iconColor: 'text-indigo-600 dark:text-indigo-400',
    },
    success: {
      container:
        'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200',
      icon: CheckCircle2,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    },
    warning: {
      container:
        'bg-amber-50/70 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-900/60 text-amber-900 dark:text-amber-200',
      icon: AlertTriangle,
      iconColor: 'text-amber-600 dark:text-amber-400',
    },
    error: {
      container:
        'bg-rose-50/70 dark:bg-rose-950/40 border-rose-200/80 dark:border-rose-900/60 text-rose-900 dark:text-rose-200',
      icon: AlertCircle,
      iconColor: 'text-rose-600 dark:text-rose-400',
    },
  };

  const current = styles[variant] || styles.info;
  const IconComponent = current.icon;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 p-3.5 rounded-xl border text-xs ${current.container} ${className}`}
    >
      <IconComponent className={`w-4 h-4 shrink-0 mt-0.5 ${current.iconColor}`} />
      <div className="flex-1 min-w-0">
        {title && <div className="font-semibold mb-0.5">{title}</div>}
        <div className="leading-relaxed opacity-90">{children}</div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 shrink-0 transition-colors"
          title="Dismiss"
        >
          <X className="w-3.5 h-3.5 opacity-70" />
        </button>
      )}
    </div>
  );
}
