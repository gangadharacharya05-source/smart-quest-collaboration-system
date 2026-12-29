import React from 'react';
import { User, Award, Shield, Sparkles, X, CheckCircle2, Crown, Sword } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function ProfileModal({ isOpen, onClose }) {
  const { user } = useAuth();

  if (!isOpen || !user) return null;

  const tierInfo = user.tierInfo || {
    percentage: 35,
    xpForNextTier: 70,
    title: 'Adept Knight',
    badge: '⚔️ Iron Blade',
  };

  const isGM = user.role === 'Guild Master';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#101726] border border-slate-700 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Profile Card Header */}
        <div className="flex flex-col items-center text-center mt-2">
          <div className="relative">
            <img
              src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.name}`}
              alt={user.name}
              className={`w-20 h-20 rounded-2xl object-cover border-2 shadow-xl ${
                isGM ? 'border-amber-400 glow-gold' : 'border-indigo-500 glow-indigo'
              }`}
            />
            <span className="absolute -bottom-2 -right-2 text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-amber-300">
              Lv. {user.level || 1}
            </span>
          </div>

          <h3 className="font-bold text-lg text-white font-cinzel mt-4">{user.name}</h3>
          <p className="text-xs text-indigo-300 font-medium">{user.rpgClass || 'Adventurer'}</p>
          <span className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
            {isGM ? <Crown className="w-3 h-3 text-amber-400" /> : <Sword className="w-3 h-3 text-indigo-400" />}
            {user.role} • {tierInfo.title}
          </span>
        </div>

        {/* Level & XP Progress Section */}
        <div className="mt-6 p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs">
          <div className="flex items-center justify-between text-slate-300 mb-1.5 font-medium">
            <span>Level Progression</span>
            <span className="text-amber-400 font-mono font-bold">{user.xp || 0} Total XP</span>
          </div>

          {/* XP Bar */}
          <div className="w-full bg-slate-950 rounded-full h-3 p-0.5 border border-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 transition-all duration-500"
              style={{ width: `${Math.max(5, tierInfo.percentage || 25)}%` }}
            ></div>
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Progress: {tierInfo.percentage || 0}%</span>
            <span>{tierInfo.xpForNextTier ? `${tierInfo.xpForNextTier} XP to Next Tier` : 'Max Sovereign Tier'}</span>
          </div>
        </div>

        {/* RPG Badges & Honors */}
        <div className="mt-5">
          <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Honors & Unlocked Badges</span>
          </h4>

          <div className="flex flex-wrap gap-2">
            {(user.badges || ['Novice Scout', 'First Step']).map((badge, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-700/80 text-xs text-slate-200"
              >
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>{badge}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 gap-3 mt-5 text-center text-xs">
          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[11px]">Quests Completed</span>
            <div className="font-mono font-bold text-lg text-emerald-400 mt-0.5">
              {user.completedQuestsCount || 0}
            </div>
          </div>
          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[11px]">Current Tier</span>
            <div className="font-mono font-bold text-lg text-indigo-300 mt-0.5">
              Rank {user.level || 1}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
