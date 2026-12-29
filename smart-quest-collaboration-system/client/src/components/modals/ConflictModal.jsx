import React from 'react';
import { AlertTriangle, RefreshCw, Zap, Shield, GitBranch } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';

export function ConflictModal() {
  const { conflictData, resolveConflict } = useQuest();

  if (!conflictData) return null;

  const current = conflictData.currentQuest || {};
  const pending = conflictData.pendingUpdates || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#0F1420] border border-rose-300/80 dark:border-rose-500/40 rounded-2xl max-w-xl w-full p-6 shadow-2xl transition-colors">
        {/* Header */}
        <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400 mb-4">
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/20 border border-rose-200 dark:border-rose-500/30">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Optimistic Concurrency Collision Intercepted</span>
            </h3>
            <p className="text-xs text-rose-700 dark:text-rose-300">
              Protocol: OCC Version Guard (Preventing Silent Data Overwrites)
            </p>
          </div>
        </div>

        {/* Conflict explanation */}
        <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-500/20 text-xs text-slate-700 dark:text-slate-300 space-y-1 mb-4">
          <p>
            Your client attempted to update this quest using outdated version{' '}
            <span className="font-mono font-bold text-rose-600 dark:text-rose-400">v{conflictData.clientVersion || 1}</span>, but another
            collaborator already committed changes advancing the database to{' '}
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">v{conflictData.dbVersion || current.version || 2}</span>.
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            In standard REST architectures, the last write silently deletes earlier work. Smart Quest eliminates this race condition.
          </p>
        </div>

        {/* Diff preview */}
        <div className="grid grid-cols-2 gap-3 text-xs mb-5">
          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="font-semibold text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-1">
              <GitBranch className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Your Pending Edits (Outdated)</span>
            </div>
            <div className="space-y-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
              <div><span className="text-slate-400 dark:text-slate-500">Title:</span> {pending.title || current.title}</div>
              <div><span className="text-slate-400 dark:text-slate-500">Diff:</span> {pending.difficulty || current.difficulty}</div>
              <div><span className="text-slate-400 dark:text-slate-500">Reward:</span> {pending.xpReward || current.xpReward} XP</div>
            </div>
          </div>

          <div className="p-3 bg-emerald-50/50 dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-500/30">
            <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-2 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Latest Server State (v{conflictData.dbVersion || current.version})</span>
            </div>
            <div className="space-y-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
              <div><span className="text-slate-400 dark:text-slate-500">Title:</span> {current.title}</div>
              <div><span className="text-slate-400 dark:text-slate-500">Diff:</span> {current.difficulty}</div>
              <div><span className="text-slate-400 dark:text-slate-500">Reward:</span> {current.xpReward} XP</div>
            </div>
          </div>
        </div>

        {/* Resolution Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
          <button
            onClick={() => resolveConflict('reload')}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reload Latest Server Data (Recommended)</span>
          </button>

          <button
            onClick={() => resolveConflict('force_overwrite')}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Zap className="w-4 h-4 text-amber-500 dark:text-amber-400" />
            <span>Overwrite with My Edits</span>
          </button>
        </div>
      </div>
    </div>
  );
}
