import React from 'react';
import { Trophy, Sparkles, X, ChevronRight } from 'lucide-react';
import { useQuest } from '../context/QuestContext';

export function AchievementUnlockBanner({ onOpenAchievements }) {
  const { achievementUnlockAlert, dismissAchievementAlert } = useQuest();

  if (!achievementUnlockAlert) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-bounce-in transition-all duration-300"
    >
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 p-[2px] shadow-2xl shadow-amber-500/30">
        <div className="rounded-[14px] bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md p-4 text-white">
          <div className="flex items-start gap-3.5">
            {/* Radiant Icon Container */}
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-yellow-600 text-2xl shadow-lg shadow-amber-500/40 ring-2 ring-amber-300/50">
              <Sparkles className="h-6 w-6 text-slate-950 animate-pulse" />
            </div>

            {/* Content Details */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300 ring-1 ring-amber-400/30">
                  <Trophy className="h-3 w-3" /> Guild Honor Unlocked
                </span>
                <span className="text-[11px] text-slate-400">Just now</span>
              </div>

              <h4 className="mt-1 truncate text-base font-bold text-white">
                {achievementUnlockAlert.badge || 'New Achievement'}
              </h4>

              <p className="mt-0.5 text-xs text-slate-300 line-clamp-2">
                <span className="font-semibold text-amber-300">
                  {achievementUnlockAlert.userName || 'Adventurer'}
                </span>{' '}
                unlocked a new honor
                {achievementUnlockAlert.questTitle ? (
                  <> on <span className="italic text-slate-200">"{achievementUnlockAlert.questTitle}"</span></>
                ) : (
                  '!'
                )}
              </p>

              <div className="mt-3 flex items-center gap-2">
                {onOpenAchievements && (
                  <button
                    onClick={() => {
                      dismissAchievementAlert();
                      onOpenAchievements();
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors shadow-sm"
                  >
                    View Honors Gallery
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  onClick={dismissAchievementAlert}
                  className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-400 hover:text-white transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </div>

            {/* Dismiss Button */}
            <button
              onClick={dismissAchievementAlert}
              aria-label="Close notification"
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
