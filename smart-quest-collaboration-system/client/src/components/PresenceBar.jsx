import React from 'react';
import { Users, Zap, Shield, Sparkles } from 'lucide-react';
import { useQuest } from '../context/QuestContext';
import { useAuth } from '../context/AuthContext';

export function PresenceBar({ onOpenProfile }) {
  const { onlineUsers, currentPing, metrics } = useQuest();
  const { user } = useAuth();

  return (
    <div className="bg-slate-50/70 dark:bg-[#080B11] border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-3 text-xs transition-colors duration-200 select-none">
      {/* Real-time Connection Status & Latency Ticker */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Live WebSocket Status */}
        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-medium text-[11px]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse"></span>
          <span>WebSocket Live</span>
        </span>

        {/* Live Measured Socket Latency */}
        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px]">
          <Zap className="w-3 h-3 text-amber-500" />
          <span>Latency:</span>
          <span className="text-slate-900 dark:text-slate-200 font-mono font-semibold">{currentPing}ms</span>
          <span
            className="text-[10px] text-slate-400 dark:text-slate-500 font-mono hidden sm:inline"
            title="Comparison baseline: Simulated 2500ms HTTP polling interval vs real-time socket push"
          >
            [Baseline ~{metrics.averagePollingIntervalMs || 2500}ms Polling]
          </span>
        </div>

        {/* Live OCC Conflict Interceptions Counter */}
        <div className="hidden md:flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px] border-l border-slate-200 dark:border-slate-800 pl-3">
          <Shield className="w-3 h-3 text-indigo-500" />
          <span>OCC Interceptions:</span>
          <span className="text-indigo-600 dark:text-indigo-400 font-mono font-semibold">
            {metrics.collisionsPreventedCount || 0} prevented
          </span>
        </div>
      </div>

      {/* Online Users Presence */}
      <div className="flex items-center gap-2">
        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1 text-[11px]">
          <Users className="w-3 h-3 text-slate-400" />
          <span>In Room ({onlineUsers.length}):</span>
        </span>
        <div className="flex items-center -space-x-1 overflow-hidden">
          {onlineUsers.map((u) => {
            const isMe = user && u.userId === user._id;
            const isGM = u.role === 'Guild Master';
            return (
              <div
                key={u.userId}
                onClick={() => onOpenProfile && onOpenProfile(u.userId)}
                title={`${u.name} (${u.role}) - ${u.rpgClass || 'Adventurer'}${isMe ? ' [You]' : ''} • Click to view profile`}
                className="relative group cursor-pointer"
              >
                <img
                  src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.name}`}
                  alt={u.name}
                  className={`w-5 h-5 rounded-md object-cover ring-1 transition-transform group-hover:scale-110 ${
                    isGM ? 'ring-amber-500/60' : 'ring-indigo-500/50'
                  }`}
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-500 border border-white dark:border-slate-900 rounded-full"></span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
