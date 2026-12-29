import React, { useState } from 'react';
import {
  Activity,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Trophy,
  Sword,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Scroll,
} from 'lucide-react';
import { useQuest } from '../context/QuestContext';

const EVENT_ICONS = {
  QUEST_CREATED: { icon: Scroll, color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10' },
  QUEST_CLAIMED: { icon: Sword, color: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10' },
  QUEST_SUBMITTED: { icon: Clock, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10' },
  QUEST_APPROVED: { icon: Trophy, color: 'text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/20' },
  QUEST_REJECTED: { icon: AlertTriangle, color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10' },
  LEVEL_UP: { icon: Sparkles, color: 'text-purple-600 dark:text-purple-300 bg-purple-50 dark:bg-purple-500/20' },
  CONCURRENCY_TEST: { icon: ShieldCheck, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' },
};

export function LiveActivityFeed({ isOpen, onToggle }) {
  const { feed } = useQuest();
  const [filterType, setFilterType] = useState('ALL');

  const filteredFeed = feed.filter((item) => {
    if (filterType === 'ALL') return true;
    if (filterType === 'APPROVALS') return item.type === 'QUEST_APPROVED';
    if (filterType === 'CLAIMS') return item.type === 'QUEST_CLAIMED';
    if (filterType === 'LEVELS') return item.type === 'LEVEL_UP';
    return true;
  });

  if (!isOpen) return null;

  return (
    <aside className="w-80 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0F19] transition-all duration-300 flex flex-col shrink-0 z-30 shadow-2xl">
      {/* Header */}
      <div className="h-14 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-[#0B0F19]">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-pulse" />
          <span className="font-semibold text-xs text-slate-800 dark:text-slate-100">Live Activity Feed Panel</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/20">
            {feed.length}
          </span>
        </div>

        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          title="Close Feed Drawer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800/80 flex items-center gap-1 overflow-x-auto text-[10px] bg-slate-50/60 dark:bg-transparent">
        {['ALL', 'APPROVALS', 'CLAIMS', 'LEVELS'].map((f) => (
          <button
            key={f}
            onClick={() => setFilterType(f)}
            className={`px-2 py-1 rounded-md font-semibold transition-colors shrink-0 ${
              filterType === f
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Feed List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {filteredFeed.length > 0 ? (
          filteredFeed.map((item) => {
            const meta = EVENT_ICONS[item.type] || { icon: Activity, color: 'text-slate-500 bg-slate-100 dark:bg-slate-800' };
            const Icon = meta.icon;
            const isLevelUp = item.type === 'LEVEL_UP';
            const isApproved = item.type === 'QUEST_APPROVED';

            return (
              <div
                key={item._id || item.timestamp}
                className={`p-3 rounded-2xl border transition-all text-xs shadow-sm dark:shadow-none ${
                  isLevelUp
                    ? 'bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-500/30'
                    : isApproved
                    ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-500/30'
                    : 'bg-slate-50 dark:bg-[#101626] border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`p-1.5 rounded-lg shrink-0 ${meta.color}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-800 dark:text-slate-200 leading-snug break-words text-[11px]">{item.message}</p>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
                      <span className="font-mono">{new Date(item.timestamp).toLocaleTimeString()}</span>
                      {item.xpAwarded && (
                        <span className="text-amber-600 dark:text-amber-400 font-bold font-mono">+{item.xpAwarded} XP</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-16 text-center text-slate-400 dark:text-slate-500 text-xs">
            No events match the selected filter.
          </div>
        )}
      </div>
    </aside>
  );
}
