import React, { useState, useEffect, useRef } from 'react';

const PLACEMENTS = {
  'bottom-left': 'left-0 mt-2 origin-top-left',
  'bottom-right': 'right-0 mt-2 origin-top-right',
  'top-left': 'left-0 bottom-full mb-2 origin-bottom-left',
  'top-right': 'right-0 bottom-full mb-2 origin-bottom-right',
};

export function Dropdown({
  trigger,
  children,
  placement = 'bottom-left',
  className = '',
  width = 'w-56',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('touchstart', handleClickOutside);
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen]);

  const placementClass = PLACEMENTS[placement] || PLACEMENTS['bottom-left'];

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <div onClick={() => setIsOpen((prev) => !prev)} className="cursor-pointer">
        {typeof trigger === 'function' ? trigger({ isOpen }) : trigger}
      </div>

      {isOpen && (
        <div
          className={`absolute ${placementClass} ${width} bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-dropdown p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 ${className}`}
        >
          {typeof children === 'function' ? children({ close: () => setIsOpen(false) }) : children}
        </div>
      )}
    </div>
  );
}

export function DropdownHeader({ children, className = '' }) {
  return (
    <div
      className={`px-3 py-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider ${className}`}
    >
      {children}
    </div>
  );
}

export function DropdownItem({
  children,
  icon: Icon,
  badge,
  danger = false,
  active = false,
  disabled = false,
  onClick,
  className = '',
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors select-none ${
        disabled
          ? 'opacity-40 cursor-not-allowed pointer-events-none'
          : danger
          ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
          : active
          ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-semibold'
          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
      } ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {Icon && <Icon className="w-4 h-4 shrink-0 opacity-80" />}
        <span className="truncate">{children}</span>
      </div>

      {badge !== undefined && (
        <span className="ml-auto px-1.5 py-0.5 rounded font-mono text-[9px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
          {badge}
        </span>
      )}
    </button>
  );
}

export function DropdownDivider({ className = '' }) {
  return (
    <div
      className={`my-1 border-t border-slate-100 dark:border-slate-800/80 ${className}`}
    />
  );
}
