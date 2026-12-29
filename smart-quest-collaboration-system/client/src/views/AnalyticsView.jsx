import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  Clock,
  Sparkles,
  Trophy,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Sword,
  Shield,
  Zap,
  Users,
  RefreshCw,
  ChevronRight,
  Download,
  Flame,
  Calendar,
  Star,
  FileSpreadsheet,
  FileText,
  PieChart,
  ArrowUpRight,
  Activity,
  Check,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';
import { formatDueDate } from '../utils/dateUtils';

export function AnalyticsView({ onReturnToBoard, onSelectQuest, onOpenProfile }) {
  const { token } = useAuth();
  const { metrics: liveMetrics } = useQuest();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Interactive Chart & Tab States
  const [activeChartTab, setActiveChartTab] = useState('weekly'); // 'weekly' | 'difficulty' | 'members' | 'lifecycle'
  const [selectedDayIdx, setSelectedDayIdx] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);
  const [memberRoleFilter, setMemberRoleFilter] = useState('ALL'); // 'ALL' | 'Adventurer' | 'Guild Master'
  const [memberSortBy, setMemberSortBy] = useState('XP_DESC'); // 'XP_DESC' | 'COMPLETED_DESC' | 'RATE_DESC' | 'NAME_ASC'
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/metrics/analytics', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to load real guild analytics data');
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [token]);

  // Real Calculated Metrics
  const availableCount = (data?.statusCounts && data.statusCounts['Available']) ?? data?.availableQuests ?? 0;
  const inProgressCount = (data?.statusCounts && data.statusCounts['In Progress']) ?? data?.inProgressQuests ?? 0;
  const underReviewCount = (data?.statusCounts && data.statusCounts['Under Review']) ?? data?.pendingReviews ?? data?.underReviewQuests ?? 0;
  const completedCount = (data?.statusCounts && data.statusCounts['Completed']) ?? data?.completedQuests ?? 0;
  const totalQuests = data?.totalQuests || (availableCount + inProgressCount + underReviewCount + completedCount) || 0;
  const completionRate = data?.completionRate ?? (totalQuests > 0 ? Math.round((completedCount / totalQuests) * 100) : 0);
  const totalXpPool = data?.totalXpPool || data?.totalXpInPool || 0;
  const totalXpAwarded = data?.totalXpAwarded || 0;
  const unclaimedXp = data?.unclaimedXp ?? Math.max(0, totalXpPool - totalXpAwarded);
  const overdueCount = data?.overdueCount || 0;
  const overdueQuests = data?.overdueQuests || [];
  const difficultyBreakdown = data?.difficultyBreakdown || [];
  const weeklyProgress = data?.weeklyProgress || [];
  const monthlyProgress = data?.monthlyProgress || {
    percentage: completionRate,
    targetQuests: totalQuests,
    completedQuests: completedCount,
    comparison: `${completedCount} of ${totalQuests} quests honoured`,
    categories: [],
  };
  const teamMembers = data?.teamMembers || data?.adventurers || [];
  const teamProductivity = data?.teamProductivity || {
    completionRate,
    velocityQuestsPerWeek: completedCount,
    activeAdventurersCount: teamMembers.filter((a) => a.completedCount > 0 || a.inProgressCount > 0).length,
    totalAdventurersCount: teamMembers.length,
    avgXpPerQuest: completedCount > 0 ? Math.round(totalXpAwarded / completedCount) : 0,
    pendingReviewsCount: underReviewCount,
    peakVelocityDay: 'Sprint Active',
    trendPercentage: `${completionRate}% completed`,
  };

  // Filtered & Sorted Team Members
  const filteredTeamMembers = useMemo(() => {
    let list = [...teamMembers];
    if (memberRoleFilter !== 'ALL') {
      list = list.filter((m) => m.role === memberRoleFilter);
    }
    if (memberSortBy === 'XP_DESC') {
      list.sort((a, b) => (b.xp || 0) - (a.xp || 0));
    } else if (memberSortBy === 'COMPLETED_DESC') {
      list.sort((a, b) => (b.completedCount || 0) - (a.completedCount || 0));
    } else if (memberSortBy === 'RATE_DESC') {
      list.sort((a, b) => (b.completionRate || 0) - (a.completionRate || 0));
    } else if (memberSortBy === 'NAME_ASC') {
      list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    return list;
  }, [teamMembers, memberRoleFilter, memberSortBy]);

  // Selected Day Details for Interactive Bar Chart
  const activeDayData = useMemo(() => {
    if (selectedDayIdx !== null && weeklyProgress[selectedDayIdx]) {
      return weeklyProgress[selectedDayIdx];
    }
    return weeklyProgress.find((d) => d.isCurrent) || weeklyProgress[0] || null;
  }, [weeklyProgress, selectedDayIdx]);

  // Export CSV Handler
  const handleExportCSV = () => {
    if (!data) return;
    const headers = ['Quest ID', 'Title', 'Status', 'Difficulty', 'Assignee', 'XP Reward', 'Due Date', 'Created At', 'Completed At', 'Overdue'];
    const rows = (data.exportQuests || []).map((q) => [
      `"${q.id}"`,
      `"${(q.title || '').replace(/"/g, '""')}"`,
      `"${q.status}"`,
      `"${q.difficulty}"`,
      `"${(q.assigneeName || '').replace(/"/g, '""')}"`,
      q.xpReward,
      `"${q.dueDate || ''}"`,
      `"${q.createdAt || ''}"`,
      `"${q.completedAt || ''}"`,
      q.isOverdue ? 'YES' : 'NO',
    ]);

    const memberHeaders = ['Member ID', 'Name', 'Role', 'RPG Class', 'Level', 'XP', 'Completed Quests', 'Active Quests', 'Completion Rate %', 'Contribution Share %'];
    const memberRows = (data.teamMembers || []).map((m) => [
      `"${m.id}"`,
      `"${(m.name || '').replace(/"/g, '""')}"`,
      `"${m.role}"`,
      `"${(m.rpgClass || '').replace(/"/g, '""')}"`,
      m.level,
      m.xp,
      m.completedCount,
      m.inProgressCount,
      `${m.completionRate}%`,
      `${m.contributionRate}%`,
    ]);

    const csvContent = [
      '=== SMART QUEST GUILD TELEMETRY & ANALYTICS ===',
      `"Generated At","${new Date().toISOString()}"`,
      `"Total Quests",${totalQuests},"Completed",${completedCount},"Completion Rate","${completionRate}%"`,
      `"Total XP Awarded",${totalXpAwarded},"Total XP Pool",${totalXpPool}`,
      '',
      '=== QUEST LIFECYCLE DATA ===',
      headers.join(','),
      ...rows.map((r) => r.join(',')),
      '',
      '=== TEAM PRODUCTIVITY & PERFORMANCE ===',
      memberHeaders.join(','),
      ...memberRows.map((r) => r.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `smartquest-guild-analytics-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExportDropdownOpen(false);
  };

  // Export JSON Handler
  const handleExportJSON = () => {
    if (!data) return;
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `smartquest-guild-analytics-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExportDropdownOpen(false);
  };

  if (loading && !data) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-400 text-xs select-none min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="font-mono text-sm font-semibold text-slate-700 dark:text-slate-300">
          Aggregating Guild Velocity & Quest Telemetry...
        </p>
        <span className="text-xs text-slate-400 mt-1">Querying verified database records</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-center select-none min-h-[60vh]">
        <AlertTriangle className="w-12 h-12 text-rose-500 mb-3" />
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Failed to load guild analytics</h3>
        <p className="text-xs text-slate-500 max-w-sm mt-1">{error}</p>
        <button
          onClick={fetchAnalytics}
          className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-2 shadow-sm hover:bg-indigo-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Telemetry Query</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1920px] mx-auto w-full select-none pb-20">
      {/* ============================================================ */}
      {/* HEADER: Title, Breadcrumb & Export / Refresh Actions */}
      {/* ============================================================ */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          {onReturnToBoard && (
            <button
              onClick={onReturnToBoard}
              className="p-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0E131F] text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors shadow-xs"
              title="Return to Quest Board"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold font-cinzel text-slate-900 dark:text-white">
                Guild Analytics Dashboard
              </h1>
              <span className="font-mono text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                LIVE TELEMETRY
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Team velocity, quest lifecycle distribution, XP yields, difficulty breakdown, and individual performance.
            </p>
          </div>
        </div>

        {/* Action Buttons: Export & Refresh */}
        <div className="flex items-center gap-2.5">
          {/* Export Dropdown */}
          <div className="relative">
            <button
              onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
              className="px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0E131F] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1.5 text-xs font-semibold shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Report</span>
            </button>

            {exportDropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#0F1420] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800/80">
                  Select Format
                </div>
                <button
                  onClick={handleExportCSV}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors mt-1"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                  <div>
                    <div className="font-semibold">Export as CSV</div>
                    <div className="text-[10px] text-slate-400">Spreadsheet table format</div>
                  </div>
                </button>
                <button
                  onClick={handleExportJSON}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                >
                  <FileText className="w-4 h-4 text-indigo-500" />
                  <div>
                    <div className="font-semibold">Export as JSON</div>
                    <div className="text-[10px] text-slate-400">Raw telemetry dataset</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Refresh Button */}
          <button
            onClick={fetchAnalytics}
            disabled={loading}
            className="px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0E131F] text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1.5 text-xs font-semibold shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 1. TOP STAT CARDS: CORE METRICS & OVERDUE INDICATORS */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Quests & Completion Rate */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Quests & Completion
            </span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-black font-mono text-slate-900 dark:text-white">
                {totalQuests}
              </span>
              <span className="text-xs text-slate-400 ml-1.5 font-medium">Bounties</span>
            </div>
            <div className="text-right">
              <span className="text-xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
                {completionRate}%
              </span>
              <span className="text-[10px] text-slate-400 block font-medium">Rate</span>
            </div>
          </div>
          {/* Progress bar */}
          <div className="mt-3 w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>{completedCount} Completed</span>
            <span>{totalQuests - completedCount} In Flight</span>
          </div>
        </div>

        {/* KPI 2: Available & Active Workflow Stages */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Active Workflow Load
            </span>
            <div className="p-2 rounded-lg bg-pink-500/10 text-pink-500">
              <Sword className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-black font-mono text-pink-600 dark:text-pink-400">
                {inProgressCount}
              </span>
              <span className="text-xs text-slate-400 ml-1.5 font-medium">In Progress</span>
            </div>
            <div className="text-right">
              <span className="text-xl font-bold font-mono text-amber-500">
                {underReviewCount}
              </span>
              <span className="text-[10px] text-slate-400 block font-medium">Reviewing</span>
            </div>
          </div>
          {/* Segmented status indicator */}
          <div className="mt-3 w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
            <div
              className="bg-sky-500 h-full"
              style={{ width: `${totalQuests > 0 ? (availableCount / totalQuests) * 100 : 0}%` }}
              title={`Available: ${availableCount}`}
            />
            <div
              className="bg-pink-500 h-full"
              style={{ width: `${totalQuests > 0 ? (inProgressCount / totalQuests) * 100 : 0}%` }}
              title={`In Progress: ${inProgressCount}`}
            />
            <div
              className="bg-amber-400 h-full"
              style={{ width: `${totalQuests > 0 ? (underReviewCount / totalQuests) * 100 : 0}%` }}
              title={`Under Review: ${underReviewCount}`}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>{availableCount} Available</span>
            <span>{underReviewCount > 0 ? `${underReviewCount} Pending GM` : 'Queue Clear'}</span>
          </div>
        </div>

        {/* KPI 3: XP Earned & Distribution Capacity */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              XP Earned & Capacity
            </span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-black font-mono text-amber-600 dark:text-amber-400">
                {totalXpAwarded}
              </span>
              <span className="text-xs text-slate-400 ml-1.5 font-medium">Earned XP</span>
            </div>
            <div className="text-right">
              <span className="text-sm font-bold font-mono text-slate-400">
                / {totalXpPool}
              </span>
              <span className="text-[10px] text-slate-400 block font-medium">Pool Max</span>
            </div>
          </div>
          {/* XP Progress Bar */}
          <div className="mt-3 w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full transition-all duration-500"
              style={{ width: `${totalXpPool > 0 ? Math.round((totalXpAwarded / totalXpPool) * 100) : 0}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>{totalXpPool > 0 ? Math.round((totalXpAwarded / totalXpPool) * 100) : 0}% Unlocked</span>
            <span>{unclaimedXp} XP Unclaimed</span>
          </div>
        </div>

        {/* KPI 4: Overdue Quest Indicators / Schedule Health */}
        <div
          className={`p-5 rounded-2xl border shadow-xs flex flex-col justify-between ${
            overdueCount > 0
              ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50'
              : 'bg-white dark:bg-[#0F1420] border-slate-200/80 dark:border-slate-800/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                overdueCount > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Schedule Health
            </span>
            <div
              className={`p-2 rounded-lg ${
                overdueCount > 0 ? 'bg-rose-500/20 text-rose-600' : 'bg-emerald-500/10 text-emerald-500'
              }`}
            >
              {overdueCount > 0 ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <span
                className={`text-3xl font-black font-mono ${
                  overdueCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {overdueCount}
              </span>
              <span className="text-xs text-slate-400 ml-1.5 font-medium">
                {overdueCount === 1 ? 'Overdue Quest' : 'Overdue Quests'}
              </span>
            </div>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                overdueCount > 0
                  ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                  : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {overdueCount > 0 ? 'Attention Needed' : 'On Schedule'}
            </span>
          </div>
          <div className="mt-3 w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                overdueCount > 0 ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${overdueCount > 0 ? Math.min(100, overdueCount * 25) : 100}%` }}
            />
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono flex items-center justify-between">
            <span>{overdueCount > 0 ? `${overdueCount} missed deadlines` : 'Zero sprint delays'}</span>
            <span>{liveMetrics?.collisionsPreventedCount ?? 0} OCC Protected</span>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. INTERACTIVE CHARTS & VISUAL COMPARISON HUB */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (Cols 1-8): Interactive Multi-Chart Panel */}
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between space-y-6">
          {/* Chart Header & Tab Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800/80">
            <div>
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-500" />
                <span>Interactive Telemetry & Visual Comparisons</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Inspect daily velocity, difficulty distribution, lifecycle status, and party performance.
              </p>
            </div>

            {/* View Switcher Pills */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl text-xs overflow-x-auto">
              <button
                onClick={() => setActiveChartTab('weekly')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeChartTab === 'weekly'
                    ? 'bg-white dark:bg-[#0F1420] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Daily Velocity
              </button>
              <button
                onClick={() => setActiveChartTab('difficulty')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeChartTab === 'difficulty'
                    ? 'bg-white dark:bg-[#0F1420] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Difficulty Matrix
              </button>
              <button
                onClick={() => setActiveChartTab('members')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeChartTab === 'members'
                    ? 'bg-white dark:bg-[#0F1420] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Member Comparisons
              </button>
              <button
                onClick={() => setActiveChartTab('lifecycle')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeChartTab === 'lifecycle'
                    ? 'bg-white dark:bg-[#0F1420] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Lifecycle
              </button>
            </div>
          </div>

          {/* TAB 1: Interactive Daily Velocity Bar Chart */}
          {activeChartTab === 'weekly' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Click any day column to inspect task output and XP yields:</span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  Peak Velocity: {teamProductivity.peakVelocityDay}
                </span>
              </div>

              {/* Bar Chart Columns */}
              <div className="flex items-end justify-between gap-3 h-48 pt-6 pb-2 px-2 bg-slate-50/50 dark:bg-slate-900/30 rounded-2xl border border-slate-100 dark:border-slate-800/60">
                {weeklyProgress.map((item, idx) => {
                  const isSelected = selectedDayIdx === idx;
                  return (
                    <div
                      key={item.day || idx}
                      onClick={() => setSelectedDayIdx(idx)}
                      className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer"
                    >
                      {/* Tooltip on Hover/Selection */}
                      <span
                        className={`text-[10px] font-mono font-bold transition-opacity ${
                          isSelected || item.completed > 0 ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        } ${isSelected ? 'text-indigo-600 dark:text-indigo-400 scale-110' : 'text-slate-500'}`}
                      >
                        {item.completed} q
                      </span>

                      {/* Bar Column Container */}
                      <div
                        className={`w-full max-w-[32px] rounded-t-lg h-full flex items-end overflow-hidden p-1 transition-all ${
                          isSelected
                            ? 'bg-indigo-100 dark:bg-indigo-950/60 ring-2 ring-indigo-500'
                            : 'bg-slate-200/60 dark:bg-slate-800/70 hover:bg-slate-300 dark:hover:bg-slate-700/70'
                        }`}
                      >
                        <div
                          style={{ height: `${item.heightPct}%` }}
                          className={`w-full rounded-t-md transition-all duration-500 ${
                            item.isCurrent
                              ? 'bg-amber-400 shadow-md shadow-amber-400/40'
                              : item.completed > 0
                              ? 'bg-gradient-to-t from-indigo-600 to-indigo-400'
                              : 'bg-transparent'
                          }`}
                        />
                      </div>

                      {/* Day Label */}
                      <div className="text-center">
                        <span
                          className={`text-xs font-mono font-bold block ${
                            item.isCurrent
                              ? 'text-amber-500'
                              : isSelected
                              ? 'text-indigo-600 dark:text-indigo-400'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {item.day}
                        </span>
                        {item.isCurrent && (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mx-auto mt-0.5 block" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Day Inspector Card */}
              {activeDayData && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-indigo-500" />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {activeDayData.day} Guild Velocity Record
                      </span>
                      {activeDayData.isCurrent && (
                        <span className="ml-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold">
                          Today
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 font-mono">
                    <div>
                      <span className="text-slate-400 text-[10px] block">Completed</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {activeDayData.completed} Quests
                      </span>
                    </div>
                    <div className="border-l border-slate-200 dark:border-slate-700 pl-4">
                      <span className="text-slate-400 text-[10px] block">Yielded XP</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        +{activeDayData.xp} XP
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Interactive Quest Difficulty Matrix */}
          {activeChartTab === 'difficulty' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-500">
                Distribution and completion velocity across all quest difficulty tiers:
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {difficultyBreakdown.map((tier) => {
                  const isSelected = selectedDifficulty === tier.difficulty;
                  const tierColor =
                    tier.difficulty === 'Epic'
                      ? 'border-purple-500/40 text-purple-600 dark:text-purple-400'
                      : tier.difficulty === 'Hard'
                      ? 'border-amber-500/40 text-amber-600 dark:text-amber-400'
                      : tier.difficulty === 'Medium'
                      ? 'border-indigo-500/40 text-indigo-600 dark:text-indigo-400'
                      : 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400';

                  return (
                    <div
                      key={tier.difficulty}
                      onClick={() => setSelectedDifficulty(tier.difficulty)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-slate-100 dark:bg-slate-800/90 ring-2 ring-indigo-500 shadow-sm'
                          : 'bg-slate-50/70 dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
                      } ${tierColor}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">{tier.difficulty}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                          {tier.total} quests
                        </span>
                      </div>

                      <div className="mt-3 flex items-baseline justify-between font-mono">
                        <div>
                          <span className="text-2xl font-black">{tier.completed}</span>
                          <span className="text-xs text-slate-400 ml-1">done</span>
                        </div>
                        <span className="text-xs font-bold">{tier.completionRate}%</span>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-2 w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-current rounded-full transition-all"
                          style={{ width: `${tier.completionRate}%` }}
                        />
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                        <span>XP: +{tier.earnedXp} / {tier.totalXp}</span>
                        <span>{tier.percentageOfTotal}% share</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Comparative Difficulty Stacked Bar */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 space-y-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Difficulty Composition Share
                </span>
                <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
                  {difficultyBreakdown.map((t) => (
                    <div
                      key={t.difficulty}
                      style={{ width: `${t.percentageOfTotal}%` }}
                      className={`h-full ${
                        t.difficulty === 'Epic'
                          ? 'bg-purple-500'
                          : t.difficulty === 'Hard'
                          ? 'bg-amber-500'
                          : t.difficulty === 'Medium'
                          ? 'bg-indigo-500'
                          : 'bg-emerald-500'
                      }`}
                      title={`${t.difficulty}: ${t.total} quests (${t.percentageOfTotal}%)`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-500 pt-1">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> Easy
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" /> Medium
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500" /> Hard
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-purple-500" /> Epic
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Member Performance Multi-Bar Comparison */}
          {activeChartTab === 'members' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-500 flex items-center justify-between">
                <span>Comparative output of top guild contributors:</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                  {teamMembers.length} active party members
                </span>
              </div>

              <div className="space-y-3">
                {teamMembers.slice(0, 5).map((m) => {
                  const maxPossibleQuests = Math.max(...teamMembers.map((x) => x.completedCount || 1), 1);
                  const questBarWidth = Math.min(100, Math.round(((m.completedCount || 0) / maxPossibleQuests) * 100));
                  return (
                    <div
                      key={m.id}
                      onClick={() => onOpenProfile && onOpenProfile(m.id)}
                      className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer flex items-center gap-3"
                    >
                      <img
                        src={m.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${m.name}`}
                        alt={m.name}
                        className="w-9 h-9 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                            {m.name} ({m.rpgClass ? m.rpgClass.split(' ')[0] : m.role})
                          </span>
                          <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                            +{m.xp} XP ({m.xpShare || 0}%)
                          </span>
                        </div>
                        {/* Comparative Bar */}
                        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-amber-500 rounded-full transition-all"
                            style={{ width: `${questBarWidth || 8}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                          <span>{m.completedCount} quests completed</span>
                          <span>{m.completionRate}% completion rate</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: Lifecycle Breakdown */}
          {activeChartTab === 'lifecycle' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-500">
                Kanban status workflow distribution across the entire software quest board:
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-center">
                  <span className="text-xs text-slate-400 font-medium block">Available</span>
                  <span className="text-2xl font-black font-mono text-slate-800 dark:text-white mt-1 block">
                    {availableCount}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {totalQuests > 0 ? Math.round((availableCount / totalQuests) * 100) : 0}% pool
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-center">
                  <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium block">In Progress</span>
                  <span className="text-2xl font-black font-mono text-indigo-600 dark:text-indigo-400 mt-1 block">
                    {inProgressCount}
                  </span>
                  <span className="text-[10px] text-indigo-500 font-mono">
                    {totalQuests > 0 ? Math.round((inProgressCount / totalQuests) * 100) : 0}% active
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                  <span className="text-xs text-amber-600 dark:text-amber-400 font-medium block">Under Review</span>
                  <span className="text-2xl font-black font-mono text-amber-600 dark:text-amber-400 mt-1 block">
                    {underReviewCount}
                  </span>
                  <span className="text-[10px] text-amber-500 font-mono">
                    {underReviewCount > 0 ? 'Pending GM' : 'Cleared'}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium block">Completed</span>
                  <span className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1 block">
                    {completedCount}
                  </span>
                  <span className="text-[10px] text-emerald-500 font-mono">
                    {totalQuests > 0 ? Math.round((completedCount / totalQuests) * 100) : 0}% done
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right (Cols 9-12): Month / Sprint Progress Circular Dial & Focus Areas */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-indigo-500" />
                <span>Monthly Sprint Velocity</span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {monthlyProgress.comparison}
              </p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-bold">
              Sprint 2.0
            </span>
          </div>

          {/* Circular SVG Gauge */}
          <div className="flex items-center justify-center py-2">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-slate-100 dark:text-slate-800/80"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * Math.min(100, monthlyProgress.percentage)) / 100}
                  strokeLinecap="round"
                  className="text-indigo-500 transition-all duration-700"
                  fill="transparent"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                  {monthlyProgress.percentage}%
                </span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                  Target Met
                </span>
              </div>
            </div>
          </div>

          {/* Categorized Architecture Focus Areas */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Architectural Focus Domains
            </span>
            {monthlyProgress.categories.map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between text-slate-700 dark:text-slate-300 py-1">
                <span className="flex items-center gap-2 truncate">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="truncate">{cat.name}</span>
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{cat.count} quests</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 3. OVERDUE QUEST BOTTLENECK INSPECTION SECTION */}
      {/* ============================================================ */}
      {overdueCount > 0 && (
        <div className="p-5 sm:p-6 rounded-2xl bg-rose-50/40 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              <h3 className="font-bold text-sm text-rose-800 dark:text-rose-200">
                Critical Bottlenecks: Overdue Quests ({overdueCount})
              </h3>
            </div>
            <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
              Immediate Attention Advised
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {overdueQuests.map((q) => (
              <div
                key={q.id}
                onClick={() => onSelectQuest && onSelectQuest(q.id)}
                className="p-3.5 rounded-xl bg-white dark:bg-[#0F1420] border border-rose-200/80 dark:border-rose-900/40 hover:border-rose-400 transition-all cursor-pointer shadow-xs space-y-2 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 border border-rose-500/20 font-mono">
                    {q.daysOverdue ? `Overdue by ${q.daysOverdue}d` : 'Overdue'}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-amber-500">
                    +{q.xpReward} XP
                  </span>
                </div>

                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-rose-600 transition-colors line-clamp-2">
                  {q.title}
                </h4>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="truncate">👤 {q.assigneeName}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-rose-500 shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 4. INDIVIDUAL & TEAM PERFORMANCE ROSTER */}
      {/* ============================================================ */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800/80">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>Individual & Team Performance Telemetry</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Verified completion rates, guild contribution shares, and lifetime XP rewards per adventurer.
            </p>
          </div>

          {/* Role Filter & Sorter */}
          <div className="flex items-center gap-2">
            <select
              value={memberRoleFilter}
              onChange={(e) => setMemberRoleFilter(e.target.value)}
              className="text-xs font-semibold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
            >
              <option value="ALL">All Roles ({teamMembers.length})</option>
              <option value="Adventurer">Adventurers Only</option>
              <option value="Guild Master">Guild Masters</option>
            </select>

            <select
              value={memberSortBy}
              onChange={(e) => setMemberSortBy(e.target.value)}
              className="text-xs font-semibold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
            >
              <option value="XP_DESC">Sort: Highest XP</option>
              <option value="COMPLETED_DESC">Most Completed Quests</option>
              <option value="RATE_DESC">Completion Rate</option>
              <option value="NAME_ASC">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Members Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-800/80 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-3">Rank & Adventurer</th>
                <th className="py-3 px-3">Role / RPG Class</th>
                <th className="py-3 px-3 text-center">Completed</th>
                <th className="py-3 px-3 text-center">Active</th>
                <th className="py-3 px-3 text-center">Completion Rate</th>
                <th className="py-3 px-3 text-center">Contribution Share</th>
                <th className="py-3 px-3 text-right">Earned XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
              {filteredTeamMembers.map((m, idx) => (
                <tr
                  key={m.id}
                  onClick={() => onOpenProfile && onOpenProfile(m.id)}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60 transition-colors cursor-pointer group"
                >
                  {/* Rank & Adventurer Name */}
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-slate-400 text-xs w-4 text-center">
                        #{idx + 1}
                      </span>
                      <img
                        src={m.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${m.name}`}
                        alt={m.name}
                        className="w-8 h-8 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
                      />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {m.name}
                        </span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          Lvl {m.level || 1}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* RPG Class / Role */}
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                    <span className="truncate block max-w-[180px]">
                      {m.rpgClass || m.role}
                    </span>
                  </td>

                  {/* Completed Quests */}
                  <td className="py-3 px-3 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {m.completedCount}
                  </td>

                  {/* Active / In Progress */}
                  <td className="py-3 px-3 text-center font-mono font-semibold text-slate-600 dark:text-slate-300">
                    {m.inProgressCount}
                  </td>

                  {/* Completion Rate Bar */}
                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${m.completionRate}%` }}
                        />
                      </div>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200 text-[11px]">
                        {m.completionRate}%
                      </span>
                    </div>
                  </td>

                  {/* Contribution Share */}
                  <td className="py-3 px-3 text-center font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                    {m.contributionRate}%
                  </td>

                  {/* XP Earned */}
                  <td className="py-3 px-3 text-right">
                    <span className="font-mono font-bold text-amber-600 dark:text-amber-400 text-sm">
                      +{m.xp} XP
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono block">
                      {m.xpShare || 0}% share
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
