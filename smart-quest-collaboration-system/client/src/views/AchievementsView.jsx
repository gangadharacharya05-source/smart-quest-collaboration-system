import React, { useState, useEffect, useMemo } from 'react';
import {
  Trophy,
  Award,
  Sparkles,
  CheckCircle2,
  Lock,
  Unlock,
  Search,
  Filter,
  ArrowLeft,
  Crown,
  Sword,
  Shield,
  Zap,
  Users,
  Star,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
} from '../components/ui';

export function AchievementsView({ onReturnToBoard, onSelectUser, onNavigate }) {
  const { user: currentUser, token } = useAuth();
  const { feed, quests, setAchievementUnlockAlert } = useQuest();

  // Target Adventurer
  const [selectedUserId, setSelectedUserId] = useState(currentUser?._id || 'user-adv-1');
  const [rosterUsers, setRosterUsers] = useState([]);

  // Data fetching state
  const [achievementsData, setAchievementsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters and search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'UNLOCKED' | 'LOCKED'
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('DEFAULT'); // 'DEFAULT' | 'PROGRESS_DESC' | 'XP_DESC' | 'TITLE_ASC'

  // Fetch guild roster members for selector
  useEffect(() => {
    async function fetchRoster() {
      if (!token) return;
      try {
        const res = await fetch('/api/auth/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setRosterUsers(data);
        }
      } catch (err) {
        console.error('Failed to load roster:', err);
      }
    }
    fetchRoster();
  }, [token]);

  // Keep selected user updated if current user changes
  useEffect(() => {
    if (currentUser?._id && !selectedUserId) {
      setSelectedUserId(currentUser._id);
    }
  }, [currentUser, selectedUserId]);

  // Fetch achievements for selected user
  const fetchAchievements = async (userId) => {
    if (!token || !userId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/auth/achievements?userId=${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error('Failed to load achievement catalog and status');
      }
      const data = await res.json();
      setAchievementsData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedUserId) {
      fetchAchievements(selectedUserId);
    }
  }, [selectedUserId, token]);

  const activeAdventurer = achievementsData?.user || currentUser;
  const rawAchievements = achievementsData?.achievements || [];

  // Extract all categories
  const categories = useMemo(() => {
    const set = new Set();
    rawAchievements.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return Array.from(set);
  }, [rawAchievements]);

  // Next closest achievement (highest incomplete progress)
  const nextClosestAchievement = useMemo(() => {
    const locked = rawAchievements.filter((a) => !a.unlocked && a.progressPct > 0);
    if (locked.length === 0) {
      return rawAchievements.find((a) => !a.unlocked) || null;
    }
    return [...locked].sort((a, b) => b.progressPct - a.progressPct)[0];
  }, [rawAchievements]);

  // Filter & sort logic
  const filteredAchievements = useMemo(() => {
    let result = [...rawAchievements];

    // Status filter
    if (statusFilter === 'UNLOCKED') {
      result = result.filter((a) => a.unlocked);
    } else if (statusFilter === 'LOCKED') {
      result = result.filter((a) => !a.unlocked);
    }

    // Category filter
    if (categoryFilter !== 'ALL') {
      result = result.filter((a) => a.category === categoryFilter);
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description?.toLowerCase().includes(q) ||
          a.requirement?.toLowerCase().includes(q) ||
          a.badge?.toLowerCase().includes(q) ||
          a.category?.toLowerCase().includes(q)
      );
    }

    // Sorting
    if (sortBy === 'PROGRESS_DESC') {
      result.sort((a, b) => b.progressPct - a.progressPct);
    } else if (sortBy === 'XP_DESC') {
      result.sort((a, b) => (b.xpBonus || 0) - (a.xpBonus || 0));
    } else if (sortBy === 'TITLE_ASC') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [rawAchievements, statusFilter, categoryFilter, searchQuery, sortBy]);

  // Recent achievement unlocks from the activity feed
  const recentGuildUnlocks = useMemo(() => {
    return (feed || [])
      .filter((e) => e.type === 'ACHIEVEMENT_UNLOCKED' || e.badge)
      .slice(0, 6);
  }, [feed]);

  // Map icon name to Lucide component
  const renderIcon = (iconName, className = 'h-5 w-5') => {
    switch (iconName) {
      case 'Sparkles':
        return <Sparkles className={className} />;
      case 'Sword':
        return <Sword className={className} />;
      case 'Shield':
        return <Shield className={className} />;
      case 'Zap':
        return <Zap className={className} />;
      case 'Crown':
        return <Crown className={className} />;
      case 'Users':
        return <Users className={className} />;
      case 'Award':
        return <Award className={className} />;
      case 'Trophy':
      default:
        return <Trophy className={className} />;
    }
  };

  // Helper to trigger interactive test unlock notification
  const handleTestNotification = () => {
    setAchievementUnlockAlert({
      userId: activeAdventurer?._id,
      userName: activeAdventurer?.name || 'Adventurer',
      badge: '👑 Master Sovereign (Preview)',
      questTitle: 'Eradicate Edit Collisions using Optimistic Concurrency Control',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#080C14] text-slate-900 dark:text-slate-100 transition-colors pb-16">
      {/* Top Header / Breadcrumb Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800/80 bg-white/70 dark:bg-[#0c121e]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {onReturnToBoard && (
              <button
                onClick={onReturnToBoard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800/60 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all border border-slate-200 dark:border-slate-700/60"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Return to Questboard
              </button>
            )}

            <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-700 hidden sm:block" />

            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Guild Sanctum</span>
              <ChevronRight className="h-3 w-3" />
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Honors & Achievements
              </span>
            </div>
          </div>

          {/* Adventurer Member Switcher */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="party-switcher"
              className="text-xs font-medium text-slate-500 dark:text-slate-400 hidden sm:inline"
            >
              Viewing Honors for:
            </label>
            <select
              id="party-switcher"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-sm cursor-pointer"
            >
              {rosterUsers.length > 0 ? (
                rosterUsers.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.rpgClass ? u.rpgClass.split(' ')[0] : u.role}) • Lvl {u.level || 1}
                  </option>
                ))
              ) : (
                <option value={selectedUserId}>{activeAdventurer?.name || 'Current User'}</option>
              )}
            </select>

            <button
              onClick={() => fetchAchievements(selectedUserId)}
              disabled={loading}
              title="Refresh Achievements"
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-white bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white p-6 sm:p-8 border border-indigo-500/20 shadow-2xl">
          {/* Subtle background ambient glow */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold tracking-wide uppercase">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Guild Codex of Honors & Badges
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                <span>Hall of Achievements</span>
                <span className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-white/10 text-slate-200 border border-white/10">
                  {achievementsData?.unlockedCount || 0} / {achievementsData?.totalAchievements || 10} Unlocked
                </span>
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Honors unlocked through live pull requests, zero-collision concurrency fixes, and
                consistent guild contributions. Each badge bestows permanent reputation and XP bonuses.
              </p>
            </div>

            {/* Active Adventurer Card Preview */}
            {activeAdventurer && (
              <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex-shrink-0">
                <img
                  src={
                    activeAdventurer.avatar ||
                    `https://api.dicebear.com/7.x/bottts/svg?seed=${activeAdventurer.name || 'Hero'}`
                  }
                  alt={activeAdventurer.name}
                  className="w-14 h-14 rounded-xl object-cover ring-2 ring-amber-400/50 shadow-md"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-white text-base">{activeAdventurer.name}</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-500/30 text-indigo-300 border border-indigo-400/30">
                      Lvl {activeAdventurer.level || 1}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{activeAdventurer.rpgClass || activeAdventurer.role}</p>
                  <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold">
                    <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                    <span>{activeAdventurer.xp || 0} Total XP</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Real-Time Metrics Bar */}
          <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
              <span className="text-xs text-slate-400 block font-medium">Unlocked Badges</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-black text-amber-300">
                  {achievementsData?.unlockedCount || 0}
                </span>
                <span className="text-xs text-slate-400">
                  of {achievementsData?.totalAchievements || 10}
                </span>
              </div>
              <div className="mt-2 w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full transition-all duration-500"
                  style={{ width: `${achievementsData?.overallProgress || 0}%` }}
                />
              </div>
            </div>

            <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
              <span className="text-xs text-slate-400 block font-medium">Bonus XP Accrued</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-black text-emerald-400">
                  +{achievementsData?.earnedXpBonus || 0}
                </span>
                <span className="text-xs text-slate-400">
                  / {achievementsData?.totalXpBonus || 0} XP
                </span>
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                {achievementsData?.totalXpBonus && achievementsData.earnedXpBonus
                  ? `${Math.round((achievementsData.earnedXpBonus / achievementsData.totalXpBonus) * 100)}% of codex bonus`
                  : 'Earned via honor criteria'}
              </span>
            </div>

            <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
              <span className="text-xs text-slate-400 block font-medium">Locked Honors</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-300">
                  {achievementsData?.lockedCount || 0}
                </span>
                <span className="text-xs text-slate-400">Remaining</span>
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Available to unlock in active sprint
              </span>
            </div>

            <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
              <span className="text-xs text-slate-400 block font-medium">Closest to Unlock</span>
              {nextClosestAchievement ? (
                <div className="mt-1">
                  <div className="flex items-center justify-between text-xs font-bold text-amber-300 truncate">
                    <span className="truncate">{nextClosestAchievement.title}</span>
                    <span>{nextClosestAchievement.progressPct}%</span>
                  </div>
                  <div className="mt-1.5 w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-500"
                      style={{ width: `${nextClosestAchievement.progressPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block truncate">
                    Needs: {nextClosestAchievement.requirement}
                  </span>
                </div>
              ) : (
                <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-400 font-bold">
                  <CheckCircle2 className="h-4 w-4" /> All Badges Claimed!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Filter and Search Navigation Bar */}
        <div className="bg-white dark:bg-[#101726] rounded-2xl p-4 border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, badge, requirement, category..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Status Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  statusFilter === 'ALL'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                All ({rawAchievements.length})
              </button>
              <button
                onClick={() => setStatusFilter('UNLOCKED')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  statusFilter === 'UNLOCKED'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <CheckCircle2 className="h-3 w-3" />
                Unlocked ({achievementsData?.unlockedCount || 0})
              </button>
              <button
                onClick={() => setStatusFilter('LOCKED')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  statusFilter === 'LOCKED'
                    ? 'bg-slate-700 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Lock className="h-3 w-3" />
                Locked ({achievementsData?.lockedCount || 0})
              </button>
            </div>

            {/* Sorting Dropdown & Test Notification Button */}
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs font-semibold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
              >
                <option value="DEFAULT">Sort: Codex Order</option>
                <option value="PROGRESS_DESC">Highest Progress First</option>
                <option value="XP_DESC">Highest XP Reward</option>
                <option value="TITLE_ASC">Alphabetical (A-Z)</option>
              </select>

              <button
                onClick={handleTestNotification}
                title="Preview real-time achievement unlock notification popup"
                className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 transition-all flex items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Preview Alert</span>
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-1 border-t border-slate-100 dark:border-slate-800/60">
            <button
              onClick={() => setCategoryFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                categoryFilter === 'ALL'
                  ? 'bg-slate-800 dark:bg-slate-700 text-white font-bold'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  categoryFilter === cat
                    ? 'bg-slate-800 dark:bg-slate-700 text-white font-bold'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && !achievementsData && (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
            <div className="h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              Consulting the Guild Achievement Vault...
            </p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/40 p-6 text-center space-y-3">
            <AlertCircle className="h-8 w-8 text-rose-500 mx-auto" />
            <h3 className="text-base font-bold text-rose-900 dark:text-rose-200">
              Unable to Retrieve Codex Records
            </h3>
            <p className="text-xs text-rose-700 dark:text-rose-300 max-w-md mx-auto">{error}</p>
            <Button size="sm" onClick={() => fetchAchievements(selectedUserId)}>
              Retry Query
            </Button>
          </div>
        )}

        {/* Achievement Gallery Cards Grid */}
        {!loading && !error && filteredAchievements.length === 0 && (
          <div className="py-16 text-center space-y-3 bg-white dark:bg-[#101726] rounded-2xl border border-slate-200 dark:border-slate-800/80 p-8">
            <Trophy className="h-10 w-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              No Achievements Found
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              No honors match your active search and filter parameters. Try clearing the query or
              switching categories.
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('ALL');
                setCategoryFilter('ALL');
              }}
            >
              Reset Filters
            </Button>
          </div>
        )}

        {/* The Achievement Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAchievements.map((item) => {
            const isUnlocked = item.unlocked;
            const progress = Math.min(100, Math.max(0, item.progressPct || 0));

            return (
              <div
                key={item.id}
                className={`group relative rounded-2xl transition-all duration-300 flex flex-col justify-between overflow-hidden ${
                  isUnlocked
                    ? 'bg-white dark:bg-[#101726] border-2 border-amber-400/40 dark:border-amber-500/30 shadow-lg shadow-amber-500/5 hover:border-amber-400 dark:hover:border-amber-400/60 hover:shadow-xl hover:shadow-amber-500/10'
                    : 'bg-white/80 dark:bg-[#0c121e] border border-slate-200/90 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 opacity-90 hover:opacity-100 shadow-sm'
                }`}
              >
                {/* Top Radiant Accent Strip for Unlocked */}
                {isUnlocked ? (
                  <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600" />
                ) : (
                  <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800" />
                )}

                <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Header: Icon, Category & Unlock/XP Badges */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {/* Emblem Container */}
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 transition-transform group-hover:scale-105 ${
                            isUnlocked
                              ? 'bg-gradient-to-br from-amber-400/20 via-yellow-500/20 to-amber-600/30 text-amber-500 ring-2 ring-amber-400/40 shadow-md shadow-amber-500/20'
                              : 'bg-slate-100 dark:bg-slate-800/80 text-slate-400 ring-1 ring-slate-200 dark:ring-slate-700'
                          }`}
                        >
                          {/* Badge emoji or Lucide icon */}
                          {item.badge ? (
                            <span className="select-none text-2xl">{item.badge.split(' ')[0]}</span>
                          ) : (
                            renderIcon(item.icon, 'h-6 w-6')
                          )}
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 block">
                            {item.category || 'Guild Honor'}
                          </span>
                          <h3
                            className={`text-base font-bold leading-tight ${
                              isUnlocked
                                ? 'text-slate-900 dark:text-white'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {item.title}
                          </h3>
                        </div>
                      </div>

                      {/* Status Tag */}
                      {isUnlocked ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-500/30 flex-shrink-0">
                          <CheckCircle2 className="h-3 w-3" />
                          UNLOCKED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 ring-1 ring-slate-200 dark:ring-slate-700 flex-shrink-0">
                          <Lock className="h-3 w-3" />
                          LOCKED
                        </span>
                      )}
                    </div>

                    {/* Honor Badge Name Banner */}
                    <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/60 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60">
                      <span className="text-amber-500">🏷️</span>
                      <span>Honor: </span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">{item.badge}</span>
                    </div>

                    {/* Narrative Description */}
                    <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.description}
                    </p>

                    {/* Requirement Box */}
                    <div className="mt-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 p-3 border border-slate-200/80 dark:border-slate-800/70 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <span>Codex Requirement</span>
                        {item.xpBonus > 0 && (
                          <span className="text-amber-600 dark:text-amber-400 font-extrabold">
                            +{item.xpBonus} XP Bonus
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 font-medium">
                        {item.requirement}
                      </p>
                    </div>
                  </div>

                  {/* Progress Indicator Footer */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/60 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        {isUnlocked ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Criteria Fulfilled
                          </span>
                        ) : (
                          <span>Progress to Unlock</span>
                        )}
                      </span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {item.currentValue !== undefined && item.targetValue !== undefined ? (
                          <>
                            {item.currentValue} / {item.targetValue} {item.unit || ''}{' '}
                            <span className="text-slate-400 font-normal">({progress}%)</span>
                          </>
                        ) : (
                          `${progress}%`
                        )}
                      </span>
                    </div>

                    {/* Visual Progress Bar */}
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden ring-1 ring-inset ring-slate-200/50 dark:ring-slate-700/50">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          isUnlocked
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                            : progress > 0
                            ? 'bg-gradient-to-r from-indigo-500 to-amber-500'
                            : 'bg-transparent'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    {/* Unlocked timestamp or hint */}
                    <div className="text-[11px] text-slate-400 dark:text-slate-400 flex items-center justify-between pt-0.5">
                      {isUnlocked ? (
                        <span>
                          {item.unlockedAt ? (
                            `Unlocked on ${new Date(item.unlockedAt).toLocaleDateString()}`
                          ) : (
                            'Permanently inscribed in user codex'
                          )}
                        </span>
                      ) : (
                        <span>
                          {item.targetValue && item.currentValue !== undefined && item.targetValue > item.currentValue
                            ? `Remaining: ${item.targetValue - item.currentValue} ${item.unit || ''} needed`
                            : 'Action required on active quests'}
                        </span>
                      )}

                      {/* Small XP badge */}
                      <span className="font-bold text-amber-500 dark:text-amber-400">
                        +{item.xpBonus} XP
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Guild Unlocks Feed */}
        {recentGuildUnlocks.length > 0 && (
          <div className="bg-white dark:bg-[#101726] rounded-2xl p-6 border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Recent Guild Honors Inscribed
                </h3>
              </div>
              <span className="text-xs text-slate-400">Live WebRTC Broadcast</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {recentGuildUnlocks.map((event, idx) => (
                <div
                  key={event._id || idx}
                  className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3.5 border border-slate-200/80 dark:border-slate-800/70 flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center flex-shrink-0 font-bold">
                    🏆
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-2">
                      {event.message || `${event.userName} unlocked ${event.badge}`}
                    </p>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      {event.timestamp
                        ? new Date(event.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Recent'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
