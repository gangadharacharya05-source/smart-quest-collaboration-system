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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';
import { getSocket } from '../socket';

export function LeaderboardProfileView({ onReturnToBoard, onSelectUser }) {
  const { user, token } = useAuth();
  const { quests } = useQuest();

  const [leaderboardUsers, setLeaderboardUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all users for the leaderboard
  useEffect(() => {
    async function fetchLeaderboard() {
      if (!token) return;
      try {
        setLoading(true);
        const res = await fetch('/api/auth/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setLeaderboardUsers(data);
        }
      } catch (err) {
        console.error('Failed to load leaderboard users:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, [token]);

  // Live updates for leaderboard rankings
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on('users:updated', (updatedUsers) => {
      const sorted = [...updatedUsers].sort((a, b) => (b.xp || 0) - (a.xp || 0));
      setLeaderboardUsers(sorted);
    });

    return () => {
      socket.off('users:updated');
    };
  }, []);

  const isGM = user?.role === 'Guild Master';
  const tierInfo = user?.tierInfo || {
    percentage: 35,
    xpForNextTier: 70,
    title: 'Adept Knight',
    badge: '⚔️ Iron Blade',
  };

  // User's completed quests
  const myCompletedQuests = quests.filter(
    (q) => q.status === 'Completed' && (user ? q.assigneeId === user._id || isGM : false)
  );

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-7xl mx-auto w-full">
      {/* Return button */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onReturnToBoard}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Quest Board</span>
        </button>

        <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-mono">
          <Trophy className="w-4 h-4 text-amber-500 dark:text-amber-400" />
          <span>Leaderboard & Character Record</span>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN (Cols 1-7): Personal Profile, XP Bar, Badges & Completed History */}
        <div className="lg:col-span-7 space-y-6">
          {/* User Hero Header Card */}
          <div className="bg-white dark:bg-[#101726] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden transition-colors">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <div className="relative">
                <img
                  src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.name}`}
                  alt={user?.name}
                  className={`w-24 h-24 rounded-2xl object-cover border-2 shadow-card ${
                    isGM ? 'border-amber-400' : 'border-indigo-500'
                  }`}
                />
                <span className="absolute -bottom-2 -right-2 text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-amber-700 dark:text-amber-300 shadow-sm">
                  Lv. {user?.level || 1}
                </span>
              </div>

              <div className="flex-1 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h2 className="text-xl font-bold font-cinzel text-slate-900 dark:text-white">{user?.name}</h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold border flex items-center gap-1 ${
                      isGM
                        ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30'
                        : 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-500/30'
                    }`}
                  >
                    {isGM ? <Crown className="w-3 h-3 text-amber-500 dark:text-amber-400" /> : <Sword className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />}
                    {user?.role}
                  </span>
                </div>

                <p className="text-xs text-indigo-600 dark:text-indigo-300 font-medium mt-1">
                  {user?.rpgClass || 'Adventurer'} • <span className="text-slate-600 dark:text-slate-300">{tierInfo.title}</span>
                </p>

                {/* Level Progress Bar */}
                <div className="mt-4 p-3.5 bg-slate-50 dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                  <div className="flex items-center justify-between text-slate-700 dark:text-slate-300 mb-1.5 font-medium">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                      <span>Experience Progression</span>
                    </span>
                    <span className="text-amber-600 dark:text-amber-400 font-mono font-bold">{user?.xp || 0} Total XP</span>
                  </div>

                  <div className="w-full bg-slate-200 dark:bg-slate-950 rounded-full h-3 p-0.5 border border-slate-300 dark:border-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 transition-all duration-500"
                      style={{ width: `${Math.max(6, tierInfo.percentage || 30)}%` }}
                    ></div>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Rank Progress: {tierInfo.percentage || 0}%</span>
                    <span>
                      {tierInfo.xpForNextTier ? `${tierInfo.xpForNextTier} XP to Next Tier` : 'Maximum Sovereign Tier'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Unlocked Badges */}
            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800/80">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-2.5">
                <Award className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                <span>Unlocked RPG Honors & Badges</span>
              </span>

              <div className="flex flex-wrap gap-2">
                {(user?.badges || ['Novice Scout', 'First Step']).map((badge, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-700 dark:text-slate-200"
                  >
                    <Sparkles className="w-3 h-3 text-amber-500 dark:text-amber-400" />
                    <span>{badge}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Completed Quest History */}
          <div className="bg-white dark:bg-[#101726] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl transition-colors">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white font-cinzel">Completed Quest History</h3>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                {myCompletedQuests.length} Honoured
              </span>
            </div>

            <div className="space-y-3">
              {myCompletedQuests.length > 0 ? (
                myCompletedQuests.map((quest) => (
                  <div
                    key={quest._id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{quest.title}</span>
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-400 shrink-0">+{quest.xpReward} XP</span>
                    </div>

                    <p className="text-slate-600 dark:text-slate-400 text-[11px] line-clamp-2">{quest.description}</p>

                    {quest.reviewFeedback && (
                      <div className="mt-2 p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/20 text-[11px] text-emerald-800 dark:text-emerald-300">
                        <strong>Guild Master Note:</strong> {quest.reviewFeedback}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-slate-500 text-xs">
                  No completed quests on record yet. Claim and submit tasks to build your record!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (Cols 8-12): Project-Wide Ranking Leaderboard */}
        <div className="lg:col-span-5">
          <div className="bg-white dark:bg-[#101726] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl sticky top-20 transition-colors">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white font-cinzel">Project-Wide Leaderboard</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Real-time team ranking by total XP</p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                ● Live Updates
              </span>
            </div>

            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {loading ? (
                <div className="py-12 text-center text-slate-500 text-xs">Loading champion ranks...</div>
              ) : (
                leaderboardUsers.map((u, idx) => {
                  const isMe = user && u._id === user._id;
                  const isGMUser = u.role === 'Guild Master';

                  return (
                    <div
                      key={u._id}
                      onClick={() => onSelectUser && onSelectUser(u._id)}
                      className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 text-xs cursor-pointer hover:scale-[1.01] ${
                        isMe
                          ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-500/50 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                      title={`Click to view ${u.name}'s Adventurer Profile`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-6 text-center font-bold font-mono">
                          {idx === 0 ? (
                            <span className="text-amber-400 text-base">🥇</span>
                          ) : idx === 1 ? (
                            <span className="text-slate-400 text-base">🥈</span>
                          ) : idx === 2 ? (
                            <span className="text-amber-600 text-base">🥉</span>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500 text-xs">#{idx + 1}</span>
                          )}
                        </div>

                        <div className="relative">
                          <img
                            src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.name}`}
                            alt={u.name}
                            className={`w-9 h-9 rounded-xl object-cover border ${
                              isGMUser ? 'border-amber-400' : 'border-indigo-400'
                            }`}
                          />
                          <span className="absolute -bottom-1 -right-1 text-[8px] font-bold px-1 rounded bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-amber-700 dark:text-amber-300">
                            Lv.{u.level || 1}
                          </span>
                        </div>

                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-200">
                            {u.name} {isMe && <span className="text-indigo-600 dark:text-indigo-400 font-bold">(You)</span>}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">{u.rpgClass || u.title}</div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono font-bold text-amber-700 dark:text-amber-300 flex items-center justify-end gap-1">
                          <Sparkles className="w-3 h-3 text-amber-500 dark:text-amber-400" />
                          <span>{u.xp || 0} XP</span>
                        </div>
                        <div className="text-[10px] text-slate-500">{u.completedQuestsCount || 0} Quests</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
