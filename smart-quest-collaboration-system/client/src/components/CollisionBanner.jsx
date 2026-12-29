import React, { useEffect } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { useQuest } from '../context/QuestContext';

export function CollisionBanner() {
  const { collisionBanner, setCollisionBanner } = useQuest();

  // Auto-dismiss after 6 seconds so it never permanently hangs on screen
  useEffect(() => {
    if (!collisionBanner) return;
    const timer = setTimeout(() => {
      setCollisionBanner(null);
    }, 6000);
    return () => clearTimeout(timer);
  }, [collisionBanner, setCollisionBanner]);

  if (!collisionBanner) return null;

  return (
    <div className="fixed top-18 left-1/2 -translate-x-1/2 z-50 max-w-lg w-full px-4 pointer-events-none animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="pointer-events-auto bg-slate-900/95 dark:bg-[#140F22]/95 border border-rose-500/80 rounded-2xl p-4 shadow-2xl backdrop-blur-xl text-white flex items-start gap-3">
        <div className="p-2 bg-rose-500/20 text-rose-400 rounded-xl shrink-0">
          <ShieldAlert className="w-5 h-5 animate-pulse" />
        </div>
        <div className="flex-1 text-xs">
          <div className="font-bold text-rose-300 flex items-center justify-between">
            <span>Concurrency Guard Triggered (OCC Intercepted)</span>
            <span className="text-[10px] font-mono text-rose-400/80">
              {new Date(collisionBanner.timestamp).toLocaleTimeString()}
            </span>
          </div>
          <p className="mt-1 text-slate-200 leading-snug">
            {collisionBanner.message || 'Edit collision intercepted and prevented by Optimistic Concurrency Control!'}
          </p>
          {collisionBanner.winner && (
            <div className="mt-2 text-[11px] bg-rose-950/60 border border-rose-500/30 rounded-lg px-2.5 py-1 font-mono text-rose-200">
              Claim Winner: <span className="text-emerald-400 font-bold">{collisionBanner.winner}</span> | Blocked: <span className="text-rose-400">{collisionBanner.loser}</span>
            </div>
          )}
        </div>
        <button
          onClick={() => setCollisionBanner(null)}
          className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          title="Dismiss Alert"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
