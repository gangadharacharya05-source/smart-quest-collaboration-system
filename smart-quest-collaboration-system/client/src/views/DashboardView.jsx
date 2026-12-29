import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Sword,
  Shield,
  Crown,
  Trophy,
  Scroll,
  Clock,
  Layers,
  CheckCircle2,
  TrendingUp,
  BarChart3,
  Video,
  PlusCircle,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  AlertTriangle,
  Zap,
  Activity,
  Award,
  Users,
  Compass,
  LayoutGrid,
  Send,
  Calendar,
  Flame,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';
import { getSocket } from '../socket';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
} from '../components/ui';
import { getQuestDueDate, formatDueDate, getTimeRemaining } from '../utils/dateUtils';

// Tier calculation matching server/src/gamification.js
const LEVEL_TIERS = [
  { level: 1, minXP: 0, maxXP: 99, title: 'Novice Adventurer', badge: '🌱 Novice Scout' },
  { level: 2, minXP: 100, maxXP: 299, title: 'Apprentice Ranger', badge: '🏹 Ranger Badge' },
  { level: 3, minXP: 300, maxXP: 699, title: 'Adept Knight', badge: '⚔️ Iron Blade' },
  { level: 4, minXP: 700, maxXP: 1399, title: 'Master Paladin', badge: '🛡️ Shield of Valour' },
  { level: 5, minXP: 1400, maxXP: 2499, title: 'Mythic Champion', badge: '⚡ Arcane Crest' },
  { level: 6, minXP: 2500, maxXP: Infinity, title: 'Grand Sovereign', badge: '👑 Crown of Mastery' },
];

function getTierProgression(xp = 0) {
  for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_TIERS[i].minXP) {
      const current = LEVEL_TIERS[i];
      const next = LEVEL_TIERS[i + 1] || null;
      const progressXP = current.maxXP === Infinity ? 100 : xp - current.minXP;
      const neededXP = current.maxXP === Infinity ? 100 : current.maxXP - current.minXP + 1;
      const percentage =
        current.maxXP === Infinity ? 100 : Math.min(100, Math.floor((progressXP / neededXP) * 100));

      return {
        level: current.level,
        title: current.title,
        badge: current.badge,
        currentTierMin: current.minXP,
        nextTierMin: next ? next.minXP : null,
        nextTitle: next ? next.title : 'Max Tier Achieved',
        nextBadge: next ? next.badge : '👑 Crown of Mastery',
        progressInTier: progressXP,
        xpForNextTier: next ? next.minXP - xp : 0,
        percentage,
      };
    }
  }
  return {
    level: 1,
    title: 'Novice Adventurer',
    badge: '🌱 Novice Scout',
    nextTitle: 'Apprentice Ranger',
    nextBadge: '🏹 Ranger Badge',
    percentage: 0,
    progressInTier: 0,
    xpForNextTier: 100,
  };
}

const FEED_ICONS = {
  QUEST_CREATED: { icon: Scroll, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/60' },
  QUEST_CLAIMED: { icon: Sword, color: 'text-sky-500 bg-sky-50 dark:bg-sky-950/60' },
  QUEST_SUBMITTED: { icon: Clock, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/60' },
  QUEST_APPROVED: { icon: Trophy, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/60' },
  QUEST_REJECTED: { icon: AlertTriangle, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/60' },
  LEVEL_UP: { icon: Sparkles, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/60' },
};

export function DashboardView({
  onNavigate,
  onOpenDetails,
  onSubmitQuest,
  onOpenCreateModal,
}) {
  const { user, token } = useAuth();
  const { quests, feed, loading } = useQuest();

  const [leaderboardUsers, setLeaderboardUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Fetch top leaderboard members and subscribe to real-time updates
  useEffect(() => {
    async function fetchRoster() {
      if (!token) return;
      try {
        setLoadingUsers(true);
        const res = await fetch('/api/auth/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          // Sort by XP descending
          const sorted = [...data].sort((a, b) => (b.xp || 0) - (a.xp || 0));
          setLeaderboardUsers(sorted);
        }
      } catch (err) {
        console.error('Failed to load dashboard roster:', err);
      } finally {
        setLoadingUsers(false);
      }
    }
    fetchRoster();
  }, [token]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleUsersUpdated = (updatedUsers) => {
      if (Array.isArray(updatedUsers)) {
        const sorted = [...updatedUsers].sort((a, b) => (b.xp || 0) - (a.xp || 0));
        setLeaderboardUsers(sorted);
      }
    };

    socket.on('users:updated', handleUsersUpdated);
    return () => {
      socket.off('users:updated', handleUsersUpdated);
    };
  }, []);

  // Personalized Greeting
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? 'Good morning'
      : currentHour < 18
      ? 'Good afternoon'
      : 'Good evening';

  const isGM = user?.role === 'Guild Master';

  // Real data calculations
  const totalQuests = quests.length;
  const availableQuests = quests.filter((q) => q.status === 'Available');
  const inProgressQuests = quests.filter((q) => q.status === 'In Progress');
  const underReviewQuests = quests.filter((q) => q.status === 'Under Review');
  const completedQuests = quests.filter((q) => q.status === 'Completed');

  const totalXpInPool = quests.reduce((acc, q) => acc + (q.xpReward || 0), 0);
  const totalXpAwarded = completedQuests.reduce((acc, q) => acc + (q.xpReward || 0), 0);
  const completionRate =
    totalQuests > 0 ? Math.round((completedQuests.length / totalQuests) * 100) : 0;

  // Personal Quest Activity: Quests assigned strictly to the current logged-in user
  const myQuests = quests.filter(
    (q) =>
      q.assigneeId === user?._id ||
      q.assigneeName === user?.name ||
      (q.assignedTo &&
        (q.assignedTo._id === user?._id ||
          q.assignedTo.name === user?.name ||
          q.assignedTo.email === user?.email))
  );

  const myActiveQuests = myQuests.filter(
    (q) => q.status === 'In Progress' || q.status === 'Under Review'
  );
  const myCompletedQuests = myQuests.filter((q) => q.status === 'Completed');

  // Recently updated quests (sorted by updatedAt or createdAt descending)
  const recentlyUpdatedQuests = [...quests]
    .sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return dateB - dateA;
    })
    .slice(0, 5);

  // Difficulty breakdown counts
  const difficultyCounts = {
    Easy: quests.filter((q) => q.difficulty === 'Easy').length,
    Medium: quests.filter((q) => q.difficulty === 'Medium').length,
    Hard: quests.filter((q) => q.difficulty === 'Hard').length,
    Epic: quests.filter((q) => q.difficulty === 'Epic').length,
  };

  // Tier info & progression
  const tierInfo = getTierProgression(user?.xp || 0);

  // Format relative time helper
  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return 'Recently';
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-[#080C14] text-slate-800 dark:text-slate-200">
      <div className="max-w-[1920px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6 select-none">
        {/* ========================================================================= */}
        {/* 1. PERSONALIZED WELCOME & ADVENTURER HERO SECTION */}
        {/* ========================================================================= */}
        <section className="bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 lg:p-7 shadow-card relative overflow-hidden transition-all duration-200">
          {/* Subtle background ambient line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-amber-500 to-indigo-500 opacity-80" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Left: Avatar & Adventurer Identity */}
            <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={
                    user?.avatar ||
                    `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(
                      user?.name || 'adventurer'
                    )}`
                  }
                  alt={user?.name || 'Adventurer'}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shadow-xs"
                />
                <span
                  className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-[#0D121F] shadow-xs"
                  title="Zero-latency live status: Online"
                />
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
                    {greeting},
                  </span>
                  <Badge variant={isGM ? 'gold' : 'indigo'} dot pulse mono size="xs">
                    {user?.role || 'Adventurer'}
                  </Badge>
                  <span className="hidden sm:inline text-xs text-slate-400">•</span>
                  <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {new Date().toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                <h1 className="text-xl sm:text-2xl lg:text-3xl font-cinzel font-bold text-slate-900 dark:text-slate-100 truncate tracking-wide">
                  {user?.name || 'Brave Adventurer'}
                </h1>

                <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                  <span className="text-slate-600 dark:text-slate-400 font-medium">
                    {user?.class || user?.rpgClass || 'Novice Adventurer'}
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5" />
                    Level {tierInfo.level} ({tierInfo.title})
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                    {user?.xp || 0} XP
                  </span>
                </div>
              </div>
            </div>

            {/* Right: XP Progress Bar & Next Level Progression */}
            <div className="w-full lg:max-w-md bg-slate-50 dark:bg-[#0A0D15] rounded-xl p-4 border border-slate-200/80 dark:border-slate-800/80 shrink-0 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>XP Progression to Level {tierInfo.level + 1}</span>
                </div>
                <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  {tierInfo.percentage}%
                </span>
              </div>

              {/* Visual Progress Bar */}
              <div className="w-full bg-slate-200/80 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-300/40 dark:border-slate-700/60">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-amber-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(tierInfo.percentage, 100)}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                <span>
                  {tierInfo.progressInTier} / {tierInfo.progressInTier + tierInfo.xpForNextTier} XP in tier
                </span>
                <span className="text-amber-600 dark:text-amber-400 font-semibold">
                  {tierInfo.xpForNextTier > 0
                    ? `${tierInfo.xpForNextTier} XP to next level`
                    : 'Max Tier Mastered'}
                </span>
              </div>

              <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-200/60 dark:border-slate-800/60">
                <span className="truncate">Next Unlock: {tierInfo.nextTitle}</span>
                <span className="shrink-0">{tierInfo.nextBadge}</span>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 2. SUMMARY METRIC CARDS (REAL DATA & DYNAMIC CALCULATIONS) */}
        {/* ========================================================================= */}
        <section className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Card 1: Total Quests */}
          <div
            onClick={() => onNavigate && onNavigate('board', 'ALL')}
            className="group bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 shadow-card hover:shadow-card-hover hover:border-indigo-400/60 dark:hover:border-indigo-500/50 cursor-pointer transition-all duration-150 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Total Quests
              </span>
              <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-transform">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 dark:text-slate-100">
                {totalQuests}
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-mono truncate">
                {totalXpInPool.toLocaleString()} XP Total Pool
              </p>
            </div>
          </div>

          {/* Card 2: Active Quests (In Progress) */}
          <div
            onClick={() => onNavigate && onNavigate('board', 'In Progress')}
            className="group bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 shadow-card hover:shadow-card-hover hover:border-amber-400/60 dark:hover:border-amber-500/50 cursor-pointer transition-all duration-150 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Active Quests
              </span>
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 group-hover:scale-105 transition-transform">
                <Sword className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 dark:text-slate-100">
                {inProgressQuests.length}
              </div>
              <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 font-medium truncate">
                In Active Development
              </p>
            </div>
          </div>

          {/* Card 3: Pending Reviews */}
          <div
            onClick={() => onNavigate && onNavigate(isGM ? 'review-queue' : 'board', 'Under Review')}
            className="group bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 shadow-card hover:shadow-card-hover hover:border-rose-400/60 dark:hover:border-rose-500/50 cursor-pointer transition-all duration-150 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Pending Reviews
              </span>
              <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 group-hover:scale-105 transition-transform">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 dark:text-slate-100">
                  {underReviewQuests.length}
                </span>
                {underReviewQuests.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white font-mono text-[10px] font-bold animate-pulse">
                    AWAITING GM
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 truncate">
                {underReviewQuests.length === 0 ? 'Review queue clear' : 'Awaiting deliverable review'}
              </p>
            </div>
          </div>

          {/* Card 4: Completed Quests */}
          <div
            onClick={() => onNavigate && onNavigate('board', 'Completed')}
            className="group bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 shadow-card hover:shadow-card-hover hover:border-emerald-400/60 dark:hover:border-emerald-500/50 cursor-pointer transition-all duration-150 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Completed & Honoured
              </span>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                <Trophy className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 dark:text-slate-100">
                {completedQuests.length}
              </div>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-mono truncate">
                +{totalXpAwarded.toLocaleString()} XP Bestowed
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 3. QUICK ACTIONS & SHORTCUTS BAR */}
        {/* ========================================================================= */}
        <section className="bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-card">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            {/* Quick Actions (Action buttons) */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1 font-mono">
                Quick Actions:
              </span>

              {/* Forge Quest (Guild Master priority) */}
              {isGM ? (
                <Button
                  variant="gold"
                  size="sm"
                  leftIcon={PlusCircle}
                  onClick={() =>
                    onOpenCreateModal ? onOpenCreateModal() : onNavigate('quest-creator')
                  }
                >
                  Forge New Quest
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={Scroll}
                  onClick={() => onNavigate('board', 'Available')}
                >
                  Claim Bounty
                </Button>
              )}

              {/* Explore Bounties */}
              <Button
                variant="secondary"
                size="sm"
                leftIcon={Compass}
                onClick={() => onNavigate('board', 'Available')}
              >
                Explore Bounties ({availableQuests.length})
              </Button>

              {/* Manage Active */}
              <Button
                variant="outline"
                size="sm"
                leftIcon={Sword}
                onClick={() => onNavigate('board', 'In Progress')}
              >
                Manage Active
              </Button>

              {/* War Room Live */}
              <Button
                variant="subtle"
                size="sm"
                leftIcon={Video}
                onClick={() => onNavigate('war-room')}
              >
                <span>War Room</span>
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping ml-1" />
              </Button>
            </div>

            {/* Shortcuts (Navigation Links) */}
            <div className="flex flex-wrap items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800/80">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1 font-mono">
                Shortcuts:
              </span>

              <button
                onClick={() => onNavigate('board')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1.5"
                title="Go to Kanban Quest Board"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-indigo-500" />
                <span>Questboard</span>
              </button>

              <button
                onClick={() => onNavigate('profile')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1.5"
                title="View Adventurer Profile"
              >
                <Shield className="w-3.5 h-3.5 text-indigo-500" />
                <span>Profile</span>
              </button>

              <button
                onClick={() => onNavigate('achievements')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1.5"
                title="View Hall of Achievements"
              >
                <Award className="w-3.5 h-3.5 text-amber-500" />
                <span>Achievements</span>
              </button>

              <button
                onClick={() => onNavigate('analytics')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1.5"
                title="View Guild Analytics"
              >
                <BarChart3 className="w-3.5 h-3.5 text-indigo-500" />
                <span>Analytics</span>
              </button>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 4. MAIN WORKSPACE: TWO-COLUMN LAYOUT */}
        {/* Left: Quest Completion Stats & Personal Quests & Recently Updated */}
        {/* Right: Guild Leaderboard & Real-Time Activity Feed */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* ============================================================ */}
          {/* LEFT 7/12 COLUMNS: PERSONAL ACTIVITY & COMPLETION STATS */}
          {/* ============================================================ */}
          <div className="lg:col-span-7 space-y-6">
            {/* SECTION: QUEST COMPLETION STATISTICS & PROGRESS VISUALIZATION */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <CardTitle>Quest Completion Statistics</CardTitle>
                    <CardDescription>
                      Guild velocity and difficulty distribution across Sprint Cycle 4
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="xs"
                  rightIcon={ArrowRight}
                  onClick={() => onNavigate('analytics')}
                >
                  Full Analytics
                </Button>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Overall Velocity Progress Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-300">
                      Guild Sprint Completion Velocity
                    </span>
                    <span className="font-mono text-indigo-600 dark:text-indigo-400">
                      {completionRate}% ({completedQuests.length}/{totalQuests} Quests)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800/80 h-3 rounded-full overflow-hidden p-0.5 border border-slate-200/80 dark:border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(completionRate, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Difficulty Breakdown Grid */}
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 font-mono">
                    Bounties by Difficulty Tier
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A0D15] border border-slate-200/80 dark:border-slate-800/80">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Easy (+50 XP)</div>
                      <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">
                        {difficultyCounts.Easy}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A0D15] border border-slate-200/80 dark:border-slate-800/80">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Medium (+120 XP)</div>
                      <div className="text-lg font-bold font-mono text-sky-600 dark:text-sky-400">
                        {difficultyCounts.Medium}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A0D15] border border-slate-200/80 dark:border-slate-800/80">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Hard (+250 XP)</div>
                      <div className="text-lg font-bold font-mono text-amber-600 dark:text-amber-400">
                        {difficultyCounts.Hard}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A0D15] border border-slate-200/80 dark:border-slate-800/80">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Epic (+500 XP)</div>
                      <div className="text-lg font-bold font-mono text-purple-600 dark:text-purple-400">
                        {difficultyCounts.Epic}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* SECTION: PERSONAL QUEST ACTIVITY */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                    <Sword className="w-4 h-4" />
                  </div>
                  <div>
                    <CardTitle>My Personal Quests ({myActiveQuests.length} Active)</CardTitle>
                    <CardDescription>
                      Tasks currently locked to your character in active development
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => onNavigate('board', 'In Progress')}
                >
                  View on Board
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                {myActiveQuests.length === 0 ? (
                  <div className="p-8 text-center space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 mx-auto">
                      <Scroll className="w-6 h-6 stroke-[1.5]" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        No Active Quests Claimed
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                        Your blade is currently idle at the tavern. Accept an available software bounty to
                        begin earning XP!
                      </p>
                    </div>
                    <Button
                      variant="gold"
                      size="sm"
                      leftIcon={Compass}
                      onClick={() => onNavigate('board', 'Available')}
                    >
                      Browse Tavern Bounties ({availableQuests.length})
                    </Button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {myActiveQuests.map((quest) => {
                      const timeMeta = getTimeRemaining(quest);
                      const isReview = quest.status === 'Under Review';

                      return (
                        <div
                          key={quest._id}
                          className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                        >
                          <div className="min-w-0 space-y-1.5 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant={
                                  quest.difficulty === 'Epic'
                                    ? 'purple'
                                    : quest.difficulty === 'Hard'
                                    ? 'gold'
                                    : quest.difficulty === 'Medium'
                                    ? 'indigo'
                                    : 'emerald'
                                }
                                size="xs"
                                mono
                              >
                                {quest.difficulty}
                              </Badge>

                              <Badge
                                variant={isReview ? 'gold' : 'indigo'}
                                size="xs"
                                dot
                                pulse={!isReview}
                              >
                                {quest.status}
                              </Badge>

                              <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                                +{quest.xpReward || 100} XP
                              </span>
                            </div>

                            <h4
                              onClick={() => onOpenDetails && onOpenDetails(quest)}
                              className="text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer truncate"
                            >
                              {quest.title}
                            </h4>

                            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                <span>{timeMeta.label}</span>
                              </span>
                              <span>•</span>
                              <span>Due {formatDueDate(getQuestDueDate(quest))}</span>
                            </div>
                          </div>

                          {/* Quick Actions for this quest */}
                          <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                            {quest.status === 'In Progress' && onSubmitQuest && (
                              <Button
                                variant="primary"
                                size="xs"
                                leftIcon={Send}
                                onClick={() => onSubmitQuest(quest)}
                              >
                                Submit
                              </Button>
                            )}

                            <Button
                              variant="secondary"
                              size="xs"
                              onClick={() => onOpenDetails && onOpenDetails(quest)}
                            >
                              Inspect
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* SECTION: RECENTLY UPDATED QUESTS */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <CardTitle>Recently Updated Quests</CardTitle>
                    <CardDescription>
                      Latest assignments touched across all party members
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="xs"
                  rightIcon={ArrowRight}
                  onClick={() => onNavigate('board')}
                >
                  View Board
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {recentlyUpdatedQuests.map((quest) => {
                    const assigneeName = quest.assigneeName || quest.assignedTo?.name;
                    const assigneeUser = leaderboardUsers.find(
                      (u) =>
                        u._id === (quest.assigneeId || quest.assignedTo?._id) ||
                        u.name === assigneeName
                    );
                    const assigneeAvatar = quest.assignedTo?.avatar || assigneeUser?.avatar;

                    return (
                      <div
                        key={quest._id}
                        onClick={() => onOpenDetails && onOpenDetails(quest)}
                        className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 cursor-pointer transition-colors"
                      >
                        <div className="min-w-0 flex items-center gap-3">
                          {/* Assignee Avatar */}
                          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                            {assigneeAvatar ? (
                              <img
                                src={assigneeAvatar}
                                alt={assigneeName || 'Hero'}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Sword className="w-3.5 h-3.5 text-slate-400" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <h5 className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                              {quest.title}
                            </h5>
                            <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                              <span>
                                {assigneeName || 'Available Bounty'}
                              </span>
                              <span>•</span>
                              <span>{formatTimeAgo(quest.updatedAt || quest.createdAt)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Badge
                            variant={
                              quest.status === 'Completed'
                                ? 'emerald'
                                : quest.status === 'Under Review'
                                ? 'gold'
                                : quest.status === 'In Progress'
                                ? 'indigo'
                                : 'sky'
                            }
                            size="xs"
                          >
                            {quest.status}
                          </Badge>
                          <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                            +{quest.xpReward} XP
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ============================================================ */}
          {/* RIGHT 5/12 COLUMNS: LEADERBOARD PREVIEW & GUILD ACTIVITY FEED */}
          {/* ============================================================ */}
          <div className="lg:col-span-5 space-y-6">
            {/* SECTION: GUILD LEADERBOARD PREVIEW */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <div>
                    <CardTitle>Guild Leaderboard</CardTitle>
                    <CardDescription>
                      Top adventurers ranked by earned XP and honours
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="xs"
                  rightIcon={ArrowRight}
                  onClick={() => onNavigate('leaderboard-profile')}
                >
                  Full Roster
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {leaderboardUsers.slice(0, 4).map((member, idx) => {
                    const isCurrentUser = member._id === user?._id;
                    const rankMedals = ['🥇', '🥈', '🥉'];

                    return (
                      <div
                        key={member._id}
                        onClick={() => onNavigate('leaderboard-profile')}
                        className={`p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                          isCurrentUser
                            ? 'bg-amber-500/10 dark:bg-amber-500/10'
                            : 'hover:bg-slate-50/70 dark:hover:bg-slate-900/40'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Rank # */}
                          <div className="w-6 text-center font-bold text-xs shrink-0 font-mono text-slate-500">
                            {idx < 3 ? rankMedals[idx] : `#${idx + 1}`}
                          </div>

                          {/* Avatar */}
                          <div className="relative shrink-0">
                            <img
                              src={
                                member.avatar ||
                                `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(
                                  member.name
                                )}`
                              }
                              alt={member.name}
                              className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
                            />
                            {isCurrentUser && (
                              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-white dark:ring-[#0D121F]" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {member.name}
                              </span>
                              {isCurrentUser && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500 text-slate-950 font-mono">
                                  YOU
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              Level {member.level || 1} • {member.class || member.rpgClass || 'Adventurer'}
                            </div>
                          </div>
                        </div>

                        {/* XP & Quests Count */}
                        <div className="text-right shrink-0">
                          <div className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                            {(member.xp || 0).toLocaleString()} XP
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {member.completedQuestsCount || 0} completed
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* SECTION: REAL-TIME GUILD ACTIVITY FEED */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle>Guild Activity Feed</CardTitle>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>
                    <CardDescription>
                      Live party actions broadcasted via WebSocket
                    </CardDescription>
                  </div>
                </div>
                <Badge variant="emerald" size="xs" dot pulse mono>
                  LIVE SYNC
                </Badge>
              </CardHeader>
              <CardContent className="p-0">
                {feed.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No recent party events recorded.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {feed.slice(0, 6).map((item) => {
                      const iconConfig =
                        FEED_ICONS[item.type] || {
                          icon: Sparkles,
                          color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/60',
                        };
                      const IconComponent = iconConfig.icon;

                      return (
                        <div
                          key={item.id || item._id || Math.random()}
                          className="p-3.5 flex items-start gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                        >
                          <div
                            className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${iconConfig.color}`}
                          >
                            <IconComponent className="w-3.5 h-3.5" />
                          </div>

                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-xs text-slate-800 dark:text-slate-200 leading-snug">
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {item.user?.name || item.userName || 'An adventurer'}
                              </span>{' '}
                              <span className="text-slate-600 dark:text-slate-400">
                                {item.message || item.text || 'performed an action'}
                              </span>
                            </p>
                            <span className="text-[10px] font-mono text-slate-400 block">
                              {formatTimeAgo(item.timestamp || item.createdAt)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
