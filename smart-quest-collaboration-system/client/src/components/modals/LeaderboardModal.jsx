import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Sparkles, X, Crown, Sword, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getSocket } from '../../socket';

export function LeaderboardModal({ isOpen, onClose }) {
  const { token, user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch('/api/auth/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error('Failed to load leaderboard users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen, token]);

  // Listen for real-time user list updates
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on('users:updated', (updatedUsers) => {
      const sorted = [...updatedUsers].sort((a, b) => (b.xp || 0) - (a.xp || 0));
      setUsers(sorted);
    });

    return () => {
      socket.off('users:updated');
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#101726] border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-100 font-cinzel">Hall of Champions</h3>
              <p className="text-xs text-slate-400">Live Project Leaderboard & XP Standings</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto mt-4 space-y-2.5 pr-1">
          {loading ? (
            <div className="py-12 text-center text-slate-500 text-xs">Loading champion ranks...</div>
          ) : (
            users.map((u, idx) => {
              const isCurrentUser = user && u._id === user._id;
              const isGM = u.role === 'Guild Master';

              return (
                <div
                  key={u._id}
                  className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 text-xs ${
                    isCurrentUser
                      ? 'bg-indigo-950/40 border-indigo-500/50 glow-indigo'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Rank & Avatar */}
                  <div className="flex items-center gap-3">
                    <div className="w-7 text-center font-bold font-mono">
                      {idx === 0 ? (
                        <span className="text-amber-400 text-base">🥇</span>
                      ) : idx === 1 ? (
                        <span className="text-slate-300 text-base">🥈</span>
                      ) : idx === 2 ? (
                        <span className="text-amber-600 text-base">🥉</span>
                      ) : (
                        <span className="text-slate-500 text-xs">#{idx + 1}</span>
                      )}
                    </div>

                    <div className="relative">
                      <img
                        src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.name}`}
                        alt={u.name}
                        className={`w-9 h-9 rounded-xl object-cover border ${
                          isGM ? 'border-amber-400' : 'border-indigo-400'
                        }`}
                      />
                      <span className="absolute -bottom-1 -right-1 text-[9px] font-bold px-1 rounded bg-slate-950 border border-slate-800 text-amber-300">
                        Lv.{u.level || 1}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-200">
                          {u.name} {isCurrentUser && <span className="text-indigo-400 font-bold">(You)</span>}
                        </span>
                        {isGM ? (
                          <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1 rounded border border-amber-500/20">
                            GM
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[11px] text-slate-400">{u.rpgClass || u.title}</p>
                    </div>
                  </div>

                  {/* Quests completed & XP */}
                  <div className="text-right shrink-0">
                    <div className="font-mono font-bold text-sm text-amber-300 flex items-center justify-end gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>{u.xp || 0} XP</span>
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center justify-end gap-1 mt-0.5">
                      <CheckCircle className="w-3 h-3 text-emerald-400" />
                      <span>{u.completedQuestsCount || 0} Quests</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
