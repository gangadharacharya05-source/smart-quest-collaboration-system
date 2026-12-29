import React from 'react';
import { Sparkles, Trophy, X, Shield, ArrowUpRight } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';

export function LevelUpModal() {
  const { levelUpData, setLevelUpData } = useQuest();

  if (!levelUpData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-xs animate-in fade-in zoom-in-95 duration-200">
      <div className="bg-white dark:bg-[#0F1420] border border-amber-400/70 dark:border-amber-500/40 rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl text-center relative overflow-hidden transition-colors">
        <button
          onClick={() => setLevelUpData(null)}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg transition-colors"
          title="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Level Up Badge */}
        <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-3">
          <Trophy className="w-8 h-8 text-amber-500" />
        </div>

        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider uppercase bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25">
          Rank Ascension
        </span>

        <h2 className="text-xl font-bold font-cinzel text-slate-900 dark:text-white mt-2">
          {levelUpData.userName} Ascended!
        </h2>

        <div className="mt-1 text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">
          Level {levelUpData.newLevel}
        </div>

        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5">
          {levelUpData.newTitle}
        </p>

        <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
          Through exceptional software craftsmanship and quest completion, your contributions have been honoured by the Guild.
        </p>

        <div className="mt-6">
          <button
            onClick={() => setLevelUpData(null)}
            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs transition-colors"
          >
            Claim Glory & Continue
          </button>
        </div>
      </div>
    </div>
  );
}
