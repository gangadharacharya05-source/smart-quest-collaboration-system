import React from 'react';
import {
  Layers,
  Scroll,
  Sword,
  CheckCircle2,
  TrendingUp,
  Clock,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useQuest } from '../context/QuestContext';

export function ProjectOverview({ customQuests, activeFilter = 'ALL', onSelectFilter }) {
  const { quests: contextQuests, loading } = useQuest();
  const quests = customQuests || contextQuests || [];

  // Dynamic calculations strictly from actual live application data
  const totalQuests = quests.length;
  const availableQuests = quests.filter((q) => q.status === 'Available').length;
  const inProgressQuests = quests.filter((q) => q.status === 'In Progress').length;
  const underReviewQuests = quests.filter((q) => q.status === 'Under Review').length;
  const completedQuests = quests.filter((q) => q.status === 'Completed').length;
  const teamCompletionRate =
    totalQuests > 0 ? Math.round((completedQuests / totalQuests) * 100) : 0;

  // 6 Metric Cards with refined Linear/Notion styling
  const STATS = [
    {
      id: 'total',
      filterTarget: 'ALL',
      label: 'Total Quests',
      value: totalQuests,
      icon: Layers,
      accentColor: 'text-indigo-600 dark:text-indigo-400',
      badgeText: 'All items',
    },
    {
      id: 'available',
      filterTarget: 'Available',
      label: 'Available',
      value: availableQuests,
      icon: Scroll,
      accentColor: 'text-sky-600 dark:text-sky-400',
      badgeText: 'Ready to claim',
    },
    {
      id: 'in-progress',
      filterTarget: 'In Progress',
      label: 'In Progress',
      value: inProgressQuests,
      icon: Sword,
      accentColor: 'text-amber-600 dark:text-amber-400',
      badgeText: 'Active sprint',
    },
    {
      id: 'under-review',
      filterTarget: 'Under Review',
      label: 'Under Review',
      value: underReviewQuests,
      icon: Clock,
      accentColor: 'text-amber-700 dark:text-amber-300',
      badgeText: underReviewQuests > 0 ? `${underReviewQuests} pending` : 'Queue clear',
    },
    {
      id: 'completed',
      filterTarget: 'Completed',
      label: 'Completed',
      value: completedQuests,
      icon: Trophy,
      accentColor: 'text-emerald-600 dark:text-emerald-400',
      badgeText: 'Honoured & closed',
    },
    {
      id: 'progress',
      filterTarget: 'Completed',
      label: 'Completion Velocity',
      value: `${teamCompletionRate}%`,
      icon: TrendingUp,
      accentColor: 'text-purple-600 dark:text-purple-400',
      badgeText: `${completedQuests} of ${totalQuests} quests`,
      isProgress: true,
      percentage: teamCompletionRate,
    },
  ];

  return (
    <div className="mb-5">
      {/* 6 Grid Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          const isSelected = activeFilter === stat.filterTarget;

          return (
            <div
              key={stat.id}
              role={onSelectFilter ? 'button' : undefined}
              tabIndex={onSelectFilter ? 0 : undefined}
              onClick={() => onSelectFilter && onSelectFilter(stat.filterTarget)}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && onSelectFilter) {
                  e.preventDefault();
                  onSelectFilter(stat.filterTarget);
                }
              }}
              title={onSelectFilter ? `Filter board by ${stat.label}` : undefined}
              className={`group bg-white dark:bg-[#0F1420] border rounded-xl p-3 sm:p-3.5 shadow-card transition-all duration-150 flex flex-col justify-between ${
                onSelectFilter ? 'cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 hover:-translate-y-0.5' : ''
              } ${
                isSelected
                  ? 'border-indigo-500/80 dark:border-indigo-500/80 ring-1 ring-indigo-500/30 bg-indigo-50/20 dark:bg-indigo-950/20'
                  : 'border-slate-200/80 dark:border-slate-800/80'
              }`}
            >
              {/* Header row: Label & Icon */}
              <div className="flex items-center justify-between gap-1.5 mb-2">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {stat.label}
                </span>
                <Icon className={`w-3.5 h-3.5 ${stat.accentColor} opacity-70 group-hover:opacity-100 transition-opacity`} />
              </div>

              {/* Value & sub-metric */}
              <div>
                <div className="text-xl sm:text-2xl font-semibold font-mono text-slate-900 dark:text-slate-100 leading-none">
                  {loading && quests.length === 0 ? '—' : stat.value}
                </div>

                {stat.isProgress ? (
                  <div className="mt-2 space-y-1">
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 transition-all duration-500 rounded-full"
                        style={{ width: `${Math.min(stat.percentage, 100)}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono truncate">
                      {stat.badgeText}
                    </div>
                  </div>
                ) : (
                  <p className="mt-1.5 text-[10px] text-slate-400 truncate font-mono">
                    {stat.badgeText}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
