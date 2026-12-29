import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Award,
  Sparkles,
  CheckCircle2,
  Clock,
  Crown,
  Sword,
  Shield,
  ArrowLeft,
  Users,
  Zap,
  TrendingUp,
  Layers,
  Calendar,
  Check,
  ChevronRight,
  Flame,
  Star,
  RefreshCw,
  Edit3,
  Activity,
  AlertCircle,
  AlertTriangle,
  Camera,
  CheckCircle,
  ExternalLink,
  Scroll,
} from 'lucide-react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Modal,
  Input,
  Select,
  Alert,
} from '../components/ui';
import { getQuestDueDate, formatDueDate, getTimeRemaining } from '../utils/dateUtils';

// RPG Class Options for Profile Editing
const RPG_CLASSES = [
  'Grand Paladin (Team Lead)',
  'Shadow Rogue (Full-Stack Dev)',
  'Iron Knight (Backend Engineer)',
  'Arcane Mage (Frontend UI/UX)',
  'Apprentice Ranger (Junior Dev)',
  'Cyber Alchemist (DevOps & Infra)',
  'Mythic Champion (System Architect)',
];

// Curated RPG Avatar Presets
const AVATAR_PRESETS = [
  { name: 'Paladin', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
  { name: 'Rogue', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80' },
  { name: 'Knight', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' },
  { name: 'Mage', url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80' },
  { name: 'Cyber Rogue', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80' },
  { name: 'Sorceress', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80' },
];

const ACTIVITY_ICONS = {
  QUEST_CREATED: { icon: Scroll, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/60' },
  QUEST_CLAIMED: { icon: Sword, color: 'text-sky-500 bg-sky-50 dark:bg-sky-950/60' },
  QUEST_SUBMITTED: { icon: Clock, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/60' },
  QUEST_APPROVED: { icon: Trophy, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/60' },
  QUEST_REJECTED: { icon: AlertTriangle, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/60' },
  LEVEL_UP: { icon: Sparkles, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/60' },
};

export function AdventurerProfileView({ onReturnToBoard, targetUserId = null, onSelectQuest, onNavigate }) {
  const { user: currentUser, token, updateUserProfile } = useAuth();
  const { quests, feed } = useQuest();

  const [selectedUserId, setSelectedUserId] = useState(targetUserId || currentUser?._id);
  const [profileData, setProfileData] = useState(null);
  const [rosterUsers, setRosterUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Active Main Tab: 'overview' | 'quests' | 'achievements' | 'activity'
  const [activeTab, setActiveTab] = useState('overview');

  // Filter for Quests Tab: 'ALL' | 'In Progress' | 'Under Review' | 'Completed'
  const [questStatusFilter, setQuestStatusFilter] = useState('ALL');

  // Filter for Achievements Tab: 'ALL' | 'UNLOCKED' | 'LOCKED'
  const [achievementFilter, setAchievementFilter] = useState('ALL');

  // Profile Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editRpgClass, setEditRpgClass] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [editSuccessMsg, setEditSuccessMsg] = useState(null);
  const [editErrorMsg, setEditErrorMsg] = useState(null);

  // Fetch team roster for quick switcher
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
        console.error('Failed to fetch roster:', err);
      }
    }
    fetchRoster();
  }, [token]);

  // Fetch full adventurer profile
  const fetchProfile = async (userId) => {
    if (!token || !userId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/auth/profile/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to load adventurer profile');
      const data = await res.json();
      setProfileData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedUserId) {
      fetchProfile(selectedUserId);
    }
  }, [selectedUserId, token]);

  useEffect(() => {
    if (targetUserId) {
      setSelectedUserId(targetUserId);
    }
  }, [targetUserId]);

  const activeAdventurer = profileData?.user || currentUser;
  const isMe = currentUser && activeAdventurer?._id === currentUser._id;
  const isGM = activeAdventurer?.role === 'Guild Master';

  const tierInfo = profileData?.tierInfo || {
    level: activeAdventurer?.level || 1,
    title: activeAdventurer?.title || 'Novice Adventurer',
    badge: '🌱 Novice Scout',
    percentage: 0,
    progressInTier: 0,
    xpForNextTier: 100,
  };

  const stats = profileData?.contributionStats || {
    totalQuestsTaken: 0,
    completedQuestsCount: 0,
    inProgressCount: 0,
    underReviewCount: 0,
    totalXpEarned: activeAdventurer?.xp || 0,
    completionRate: 0,
    guildContributionRate: 0,
    difficultyBreakdown: { Easy: 0, Medium: 0, Hard: 0, Epic: 0 },
    weeklyProgress: [
      { day: 'Mon', short: 'M', completed: 0, xp: 0, heightPct: 0, isCurrent: false },
      { day: 'Tue', short: 'T', completed: 0, xp: 0, heightPct: 0, isCurrent: false },
      { day: 'Wed', short: 'W', completed: 0, xp: 0, heightPct: 0, isCurrent: false },
      { day: 'Thu', short: 'T', completed: 0, xp: 0, heightPct: 0, isCurrent: false },
      { day: 'Fri', short: 'F', completed: 0, xp: 0, heightPct: 0, isCurrent: false },
      { day: 'Sat', short: 'S', completed: 0, xp: 0, heightPct: 0, isCurrent: false },
      { day: 'Sun', short: 'S', completed: 0, xp: 0, heightPct: 0, isCurrent: false },
    ],
  };

  const completedQuests = profileData?.completedQuests || [];
  const inProgressQuests = profileData?.inProgressQuests || [];
  const underReviewQuests = profileData?.underReviewQuests || [];
  const achievements = profileData?.achievements || [];

  // All assigned quests combined for comprehensive status breakdown
  const allAssignedQuests = [
    ...inProgressQuests,
    ...underReviewQuests,
    ...completedQuests,
  ];

  const filteredQuests = allAssignedQuests.filter((q) => {
    if (questStatusFilter === 'ALL') return true;
    return q.status === questStatusFilter;
  });

  // Filtered achievements
  const filteredAchievements = achievements.filter((ach) => {
    if (achievementFilter === 'ALL') return true;
    if (achievementFilter === 'UNLOCKED') return ach.unlocked;
    if (achievementFilter === 'LOCKED') return !ach.unlocked;
    return true;
  });

  // Recent activity events: combine backend profile events with relevant live feed events
  const profileRecentActivity = profileData?.recentActivity || [];
  const relevantLiveEvents = feed.filter(
    (e) =>
      e.userId === activeAdventurer?._id ||
      (e.message && e.message.includes(activeAdventurer?.name))
  );

  // Deduplicate and combine activity events
  const combinedActivity = [
    ...relevantLiveEvents,
    ...profileRecentActivity,
  ].slice(0, 15);

  // Open Edit Profile Modal
  const handleOpenEditModal = () => {
    setEditName(activeAdventurer?.name || '');
    setEditRpgClass(activeAdventurer?.rpgClass || activeAdventurer?.class || 'Shadow Rogue (Full-Stack Dev)');
    setEditAvatar(activeAdventurer?.avatar || '');
    setEditErrorMsg(null);
    setEditSuccessMsg(null);
    setIsEditModalOpen(true);
  };

  // Submit Profile Edit
  const handleSaveProfile = async (e) => {
    e?.preventDefault();
    if (!editName.trim()) {
      setEditErrorMsg('Name cannot be empty.');
      return;
    }

    try {
      setEditSaving(true);
      setEditErrorMsg(null);

      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editName.trim(),
          rpgClass: editRpgClass.trim(),
          avatar: editAvatar.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update adventurer profile');
      }

      // Update in AuthContext
      updateUserProfile(data);

      // Refresh profile data
      await fetchProfile(selectedUserId);

      setEditSuccessMsg('Profile updated successfully!');
      setTimeout(() => {
        setIsEditModalOpen(false);
        setEditSuccessMsg(null);
      }, 1000);
    } catch (err) {
      setEditErrorMsg(err.message);
    } finally {
      setEditSaving(false);
    }
  };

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
        {/* TOP TOOLBAR: Return, Roster Quick Switcher & Refresh */}
        {/* ========================================================================= */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            {onReturnToBoard && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={ArrowLeft}
                onClick={onReturnToBoard}
              >
                Quest Board
              </Button>
            )}

            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <span>Citadel /</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Adventurer Profile
              </span>
            </div>
          </div>

          {/* Roster Member Selector */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 p-1 rounded-lg bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 text-xs shadow-xs">
              <Users className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
              <span className="text-[11px] text-slate-400 hidden sm:inline">Inspect:</span>
              <select
                value={selectedUserId || ''}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="bg-transparent font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer pr-2 text-xs"
              >
                {rosterUsers.map((u) => (
                  <option
                    key={u._id}
                    value={u._id}
                    className="bg-white dark:bg-[#0D121F] text-slate-900 dark:text-white"
                  >
                    {u.name} {currentUser && u._id === currentUser._id ? '(You)' : ''} · {u.rpgClass || u.role}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => fetchProfile(selectedUserId)}
              className="p-2 rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0D121F] text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shadow-xs"
              title="Refresh Profile Telemetry"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-500' : ''}`} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center text-slate-400 text-xs">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="font-mono">Loading Adventurer Profile & Real Telemetry...</p>
          </div>
        ) : error ? (
          <Alert variant="error" title="Failed to load adventurer record">
            {error}
          </Alert>
        ) : (
          <>
            {/* ========================================================================= */}
            {/* 1. MODERN PROFILE HERO HEADER */}
            {/* ========================================================================= */}
            <div className="bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 lg:p-7 shadow-card relative overflow-hidden transition-all duration-200">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-indigo-500 to-amber-500 opacity-80" />

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                {/* Left: Avatar, Name, Role & Class */}
                <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
                  <div className="relative shrink-0 group">
                    <img
                      src={
                        activeAdventurer?.avatar ||
                        `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(
                          activeAdventurer?.name || 'hero'
                        )}`
                      }
                      alt={activeAdventurer?.name}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 shadow-card ${
                        isGM ? 'border-amber-400/80' : 'border-indigo-500/80'
                      } bg-slate-100 dark:bg-slate-800`}
                    />
                    <span
                      className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-[#0D121F] shadow-xs"
                      title="Online presence"
                    />

                    {isMe && (
                      <button
                        onClick={handleOpenEditModal}
                        className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
                        title="Change Avatar"
                      >
                        <Camera className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={isGM ? 'gold' : 'indigo'} dot pulse mono size="xs">
                        {activeAdventurer?.role || 'Adventurer'}
                      </Badge>
                      <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <Crown className="w-3.5 h-3.5" />
                        Level {activeAdventurer?.level || 1} • {tierInfo.title}
                      </span>
                      {isMe && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/20 text-amber-800 dark:text-amber-300 font-mono">
                          YOUR CHARACTER
                        </span>
                      )}
                    </div>

                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-cinzel font-bold text-slate-900 dark:text-slate-100 truncate tracking-wide">
                      {activeAdventurer?.name}
                    </h1>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {activeAdventurer?.rpgClass || activeAdventurer?.class || 'Adventurer'}
                      </span>
                      <span>•</span>
                      <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {(activeAdventurer?.xp || 0).toLocaleString()} XP Total
                      </span>
                      <span>•</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                        {stats.completedQuestsCount} Honoured Quests
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Actions & XP Progression Widget */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch lg:items-end gap-3 shrink-0">
                  {isMe && (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={Edit3}
                      onClick={handleOpenEditModal}
                    >
                      Edit Profile
                    </Button>
                  )}

                  <div className="w-full sm:w-80 lg:w-80 bg-slate-50 dark:bg-[#0A0D15] rounded-xl p-3.5 border border-slate-200/80 dark:border-slate-800/80 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>Level {tierInfo.level + 1} Progress</span>
                      </span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400">
                        {tierInfo.percentage}%
                      </span>
                    </div>

                    <div className="w-full bg-slate-200/80 dark:bg-slate-800 h-2 rounded-full overflow-hidden p-0.5 border border-slate-300/40 dark:border-slate-700/60">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-amber-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(tierInfo.percentage, 100)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>
                        {tierInfo.progressInTier} / {tierInfo.progressInTier + tierInfo.xpForNextTier} XP
                      </span>
                      <span className="text-amber-600 dark:text-amber-400 font-semibold">
                        {tierInfo.xpForNextTier > 0
                          ? `+${tierInfo.xpForNextTier} XP to Level ${tierInfo.level + 1}`
                          : 'Max Tier Sovereign'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* 2. STATS SUMMARY ROW: 4 KEY QUEST COMPLETION METRICS */}
            {/* ========================================================================= */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-xl bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 shadow-card flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Total Assigned</span>
                  <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                    {stats.totalQuestsTaken}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-0.5 block font-mono">
                    Lifetime bounties taken
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500">
                  <Layers className="w-5 h-5" />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 shadow-card flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Honoured & Completed</span>
                  <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {stats.completedQuestsCount}
                  </div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5 block font-mono font-medium">
                    {stats.completionRate}% Success Rate
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <Trophy className="w-5 h-5" />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 shadow-card flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">In Progress</span>
                  <div className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-0.5">
                    {stats.inProgressCount}
                  </div>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5 block font-mono">
                    Active development
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500">
                  <Sword className="w-5 h-5" />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 shadow-card flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Pending Review</span>
                  <div className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400 mt-0.5">
                    {stats.underReviewCount}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-0.5 block font-mono">
                    {stats.underReviewCount > 0 ? 'Awaiting GM decision' : 'Queue clear'}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* 3. NAVIGATION TABS (OVERVIEW, QUESTS, ACHIEVEMENTS, ACTIVITY) */}
            {/* ========================================================================= */}
            <div className="flex items-center gap-1.5 border-b border-slate-200/80 dark:border-slate-800/80 text-xs overflow-x-auto pb-1">
              {[
                { id: 'overview', label: 'Contribution & Stats', icon: TrendingUp },
                {
                  id: 'quests',
                  label: `Quests (${allAssignedQuests.length})`,
                  icon: Sword,
                  badge: allAssignedQuests.length,
                },
                {
                  id: 'achievements',
                  label: `Achievements (${achievements.filter((a) => a.unlocked).length}/${achievements.length})`,
                  icon: Award,
                },
                { id: 'activity', label: 'Recent Activity', icon: Activity },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg font-medium transition-all duration-150 whitespace-nowrap ${
                      isActive
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* ========================================================================= */}
            {/* TAB 1: CONTRIBUTION METRICS & PROGRESS RING */}
            {/* ========================================================================= */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-150">
                {/* Left 7 Cols: Difficulty Breakdown & Weekly Activity */}
                <div className="lg:col-span-7 space-y-6">
                  {/* Difficulty Breakdown */}
                  <Card>
                    <CardHeader>
                      <div>
                        <CardTitle>Bounty Difficulty Breakdown</CardTitle>
                        <CardDescription>
                          Honoured quest distribution across difficulty tiers
                        </CardDescription>
                      </div>
                      <Badge variant="indigo" mono size="xs">
                        {stats.guildContributionRate}% Guild Share
                      </Badge>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A0D15] border border-slate-200/80 dark:border-slate-800 text-center">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">
                            Easy Tier
                          </span>
                          <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                            {stats.difficultyBreakdown.Easy}
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">+50 XP base</span>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A0D15] border border-slate-200/80 dark:border-slate-800 text-center">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">
                            Medium Tier
                          </span>
                          <div className="text-xl font-bold font-mono text-sky-600 dark:text-sky-400 mt-1">
                            {stats.difficultyBreakdown.Medium}
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">+120 XP base</span>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A0D15] border border-slate-200/80 dark:border-slate-800 text-center">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">
                            Hard Tier
                          </span>
                          <div className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
                            {stats.difficultyBreakdown.Hard}
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">+250 XP base</span>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A0D15] border border-slate-200/80 dark:border-slate-800 text-center">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">
                            Epic Tier
                          </span>
                          <div className="text-xl font-bold font-mono text-purple-600 dark:text-purple-400 mt-1">
                            {stats.difficultyBreakdown.Epic}
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">+500 XP base</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Weekly Activity Bar Chart (Mon - Sun) */}
                  <Card>
                    <CardHeader>
                      <div>
                        <CardTitle>Weekly Task Completions</CardTitle>
                        <CardDescription>
                          Authentic task resolutions completed this week by day
                        </CardDescription>
                      </div>
                      <span className="text-xs font-mono text-slate-400">Monday — Sunday</span>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-end justify-between gap-2 h-36 pt-6 pb-2 px-2">
                        {stats.weeklyProgress.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group cursor-pointer"
                          >
                            <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold">
                              {item.completed}
                            </span>

                            <div className="w-full max-w-[24px] bg-slate-100 dark:bg-slate-800/80 rounded-t-md h-full flex items-end overflow-hidden p-0.5">
                              <div
                                style={{ height: `${item.heightPct}%` }}
                                className={`w-full rounded-t-sm transition-all duration-500 ${
                                  item.isCurrent
                                    ? 'bg-amber-400 shadow-sm shadow-amber-400/50'
                                    : item.completed > 0
                                    ? 'bg-indigo-500 hover:bg-indigo-400'
                                    : 'bg-slate-200 dark:bg-slate-800'
                                }`}
                              />
                            </div>

                            <span
                              className={`text-[11px] font-mono font-medium ${
                                item.isCurrent
                                  ? 'text-amber-600 dark:text-amber-400 font-bold'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {item.short}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Right 5 Cols: Concentric Progress SVG Ring & Rank Card */}
                <div className="lg:col-span-5 space-y-6">
                  <Card>
                    <CardHeader>
                      <div>
                        <CardTitle>Sovereign Rank Progression</CardTitle>
                        <CardDescription>
                          Current tier: Level {activeAdventurer?.level || 1} • {tierInfo.title}
                        </CardDescription>
                      </div>
                      <Star className="w-4 h-4 text-amber-400" />
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center py-4">
                      {/* High Contrast Concentric SVG Ring */}
                      <div className="relative w-36 h-36 flex items-center justify-center">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            stroke="currentColor"
                            strokeWidth="8"
                            className="text-slate-200 dark:text-slate-800"
                            fill="transparent"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            stroke="currentColor"
                            strokeWidth="8"
                            strokeDasharray="251.2"
                            strokeDashoffset={
                              251.2 - (251.2 * Math.min(100, tierInfo.percentage || 0)) / 100
                            }
                            strokeLinecap="round"
                            className="text-amber-500 transition-all duration-700"
                            fill="transparent"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                            {tierInfo.percentage || 0}%
                          </span>
                          <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                            Tier Progress
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 text-center space-y-1">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {tierInfo.badge}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          {tierInfo.xpForNextTier > 0
                            ? `${tierInfo.xpForNextTier} XP remaining to Level ${tierInfo.level + 1}`
                            : 'Maximum Sovereign Rank Mastered'}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 2: COMPREHENSIVE QUESTS (ACTIVE, COMPLETED, PENDING) */}
            {/* ========================================================================= */}
            {activeTab === 'quests' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                {/* Status Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0D121F] p-3 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <div className="flex items-center gap-1.5 text-xs">
                    {[
                      { id: 'ALL', label: 'All Bounties', count: allAssignedQuests.length },
                      { id: 'In Progress', label: 'In Progress', count: inProgressQuests.length },
                      { id: 'Under Review', label: 'Under Review', count: underReviewQuests.length },
                      { id: 'Completed', label: 'Completed', count: completedQuests.length },
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        onClick={() => setQuestStatusFilter(btn.id)}
                        className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                          questStatusFilter === btn.id
                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span>{btn.label}</span>
                        <span className="ml-1.5 font-mono text-[10px] opacity-75">
                          ({btn.count})
                        </span>
                      </button>
                    ))}
                  </div>

                  <span className="text-xs text-slate-400 font-mono">
                    Showing {filteredQuests.length} of {allAssignedQuests.length} quests
                  </span>
                </div>

                {filteredQuests.length === 0 ? (
                  <div className="p-12 text-center bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 rounded-2xl text-slate-400 text-xs space-y-2">
                    <Scroll className="w-8 h-8 mx-auto opacity-40 text-slate-400" />
                    <p className="font-semibold text-slate-700 dark:text-slate-300">
                      No quests in "{questStatusFilter}" status
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Check other tabs or accept an available bounty from the Quest Board.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredQuests.map((quest) => {
                      const timeMeta = getTimeRemaining(quest);
                      const isCompleted = quest.status === 'Completed';
                      const isReview = quest.status === 'Under Review';

                      return (
                        <div
                          key={quest._id}
                          onClick={() => onSelectQuest && onSelectQuest(quest._id)}
                          className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#0D121F] border border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer shadow-card space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Badge
                                variant={
                                  isCompleted
                                    ? 'emerald'
                                    : isReview
                                    ? 'gold'
                                    : 'indigo'
                                }
                                size="xs"
                                dot
                              >
                                {quest.status}
                              </Badge>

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

                              <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                                {quest.title}
                              </h4>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                                +{quest.xpReward} XP
                              </span>
                              <span className="text-[11px] text-slate-400 font-mono">
                                {isCompleted
                                  ? `Completed ${formatDueDate(quest.completedAt || quest.updatedAt)}`
                                  : `Due: ${formatDueDate(getQuestDueDate(quest))}`}
                              </span>
                            </div>
                          </div>

                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {quest.description}
                          </p>

                          {/* Submission or Review Feedback */}
                          {quest.submissionNotes && (
                            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300">
                              <strong>Submission Notes:</strong> {quest.submissionNotes}
                            </div>
                          )}

                          {quest.reviewFeedback && (
                            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-start gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                              <div>
                                <strong>Guild Master Evaluation:</strong> {quest.reviewFeedback}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 3: ACHIEVEMENT SHOWCASE */}
            {/* ========================================================================= */}
            {activeTab === 'achievements' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                {/* Filter Controls */}
                <div className="flex items-center justify-between gap-3 bg-white dark:bg-[#0D121F] p-3 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <div className="flex items-center gap-1.5 text-xs">
                    {[
                      { id: 'ALL', label: 'All Honors', count: achievements.length },
                      {
                        id: 'UNLOCKED',
                        label: 'Unlocked',
                        count: achievements.filter((a) => a.unlocked).length,
                      },
                      {
                        id: 'LOCKED',
                        label: 'Locked',
                        count: achievements.filter((a) => !a.unlocked).length,
                      },
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        onClick={() => setAchievementFilter(btn.id)}
                        className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                          achievementFilter === btn.id
                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span>{btn.label}</span>
                        <span className="ml-1 font-mono text-[10px] opacity-75">
                          ({btn.count})
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-amber-600 dark:text-amber-400 font-mono font-bold">
                      {achievements.filter((a) => a.unlocked).length} of {achievements.length} Honors Unlocked
                    </span>
                    {onNavigate && (
                      <button
                        onClick={() => onNavigate('achievements')}
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 transition-colors"
                      >
                        Open Full Gallery
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Achievements Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredAchievements.map((ach) => (
                    <div
                      key={ach.id}
                      className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                        ach.unlocked
                          ? 'bg-white dark:bg-[#0D121F] border-slate-200/90 dark:border-slate-800 shadow-card'
                          : 'bg-slate-50/50 dark:bg-slate-900/30 border-dashed border-slate-200 dark:border-slate-800/60 opacity-60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2.5">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                                ach.unlocked
                                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                              }`}
                            >
                              <Award className="w-4 h-4" />
                            </div>
                            <div>
                              <h5 className="font-semibold text-xs text-slate-900 dark:text-white">
                                {ach.title}
                              </h5>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {ach.category}
                              </span>
                            </div>
                          </div>

                          <Badge
                            variant={ach.unlocked ? 'emerald' : 'slate'}
                            size="xs"
                            dot={ach.unlocked}
                            mono
                          >
                            {ach.unlocked ? 'UNLOCKED' : 'LOCKED'}
                          </Badge>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                          {ach.description}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
                        <span className="text-slate-500 text-[10px]">{ach.badge}</span>
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          +{ach.xpBonus} XP Bonus
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 4: RECENT ACTIVITY HISTORY */}
            {/* ========================================================================= */}
            {activeTab === 'activity' && (
              <Card className="animate-in fade-in duration-150">
                <CardHeader>
                  <div>
                    <CardTitle>Adventurer Activity Stream</CardTitle>
                    <CardDescription>
                      Chronological history of quest actions, deliverables, and guild honors
                    </CardDescription>
                  </div>
                  <Badge variant="indigo" size="xs" mono>
                    {combinedActivity.length} Events
                  </Badge>
                </CardHeader>
                <CardContent className="p-0">
                  {combinedActivity.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400">
                      No activity events recorded yet for this adventurer.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {combinedActivity.map((event, idx) => {
                        const iconConfig =
                          ACTIVITY_ICONS[event.type] || {
                            icon: Activity,
                            color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/60',
                          };
                        const EventIcon = iconConfig.icon;

                        return (
                          <div
                            key={event.id || event._id || idx}
                            className="p-4 flex items-start gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                          >
                            <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${iconConfig.color}`}>
                              <EventIcon className="w-4 h-4" />
                            </div>

                            <div className="min-w-0 flex-1 space-y-0.5">
                              <p className="text-xs text-slate-800 dark:text-slate-200">
                                {event.message || event.text || 'Performed a guild action'}
                              </p>
                              <span className="text-[10px] font-mono text-slate-400 block">
                                {formatTimeAgo(event.timestamp || event.createdAt)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>

      {/* ========================================================================= */}
      {/* PROFILE EDITING MODAL */}
      {/* ========================================================================= */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Adventurer Profile"
        subtitle="Update your name, RPG class specialty, and guild avatar"
        icon={Edit3}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsEditModalOpen(false)}
              disabled={editSaving}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSaveProfile}
              loading={editSaving}
            >
              Save Profile Changes
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          {editSuccessMsg && (
            <Alert variant="success" title="Success">
              {editSuccessMsg}
            </Alert>
          )}

          {editErrorMsg && (
            <Alert variant="error" title="Error">
              {editErrorMsg}
            </Alert>
          )}

          {/* Live Preview Card */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A0D15] border border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
            <img
              src={editAvatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=preview'}
              alt="Preview"
              className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {editName || 'Adventurer Name'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {editRpgClass || 'Adventurer'}
              </div>
            </div>
          </div>

          <Input
            label="Adventurer Name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            required
            placeholder="e.g. Elena Rostova"
          />

          <Select
            label="RPG Class Specialty"
            value={editRpgClass}
            onChange={(e) => setEditRpgClass(e.target.value)}
          >
            {RPG_CLASSES.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </Select>

          {/* Avatar Preset Grid */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Choose Avatar Preset
            </label>
            <div className="grid grid-cols-6 gap-2">
              {AVATAR_PRESETS.map((preset) => (
                <div
                  key={preset.name}
                  onClick={() => setEditAvatar(preset.url)}
                  className={`p-1 rounded-xl border cursor-pointer transition-all text-center ${
                    editAvatar === preset.url
                      ? 'border-indigo-500 ring-2 ring-indigo-500/30 bg-indigo-50/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.name}
                    className="w-full h-10 rounded-lg object-cover"
                  />
                  <span className="text-[9px] text-slate-500 block truncate mt-0.5">
                    {preset.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Input
            label="Or Custom Avatar Image URL"
            value={editAvatar}
            onChange={(e) => setEditAvatar(e.target.value)}
            placeholder="https://..."
            helperText="Direct image link (.png, .jpg, .svg)"
          />
        </form>
      </Modal>
    </div>
  );
}
