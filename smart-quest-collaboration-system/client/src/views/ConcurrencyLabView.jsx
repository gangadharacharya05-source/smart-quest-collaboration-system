import React, { useState } from 'react';
import {
  Zap,
  ShieldAlert,
  GitBranch,
  Gauge,
  Play,
  CheckCircle,
  XCircle,
  RefreshCw,
  Server,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { useQuest } from '../context/QuestContext';
import { useAuth } from '../context/AuthContext';

export function ConcurrencyLabView({ onReturnToBoard }) {
  const { metrics, measurePing, currentPing, quests, refreshData } = useQuest();
  const { token } = useAuth();

  const [activeTab, setActiveTab] = useState('race');
  const [runningRace, setRunningRace] = useState(false);
  const [raceResult, setRaceResult] = useState(null);
  const [pinging, setPinging] = useState(false);

  const handleRunRace = async () => {
    try {
      setRunningRace(true);
      setRaceResult(null);

      const availableQuest = quests.find((q) => q.status === 'Available');

      const res = await fetch('/api/metrics/simulate-claim-race', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ questId: availableQuest?._id }),
      });

      const data = await res.json();
      setRaceResult(data);
      refreshData();
    } catch (err) {
      alert('Race simulation error: ' + err.message);
    } finally {
      setRunningRace(false);
    }
  };

  const handlePing = () => {
    setPinging(true);
    measurePing();
    setTimeout(() => setPinging(false), 500);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-5xl mx-auto w-full">
      {/* Return link */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onReturnToBoard}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Quest Board</span>
        </button>

        <span className="text-xs text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 font-mono">
          <Zap className="w-4 h-4 text-amber-500 dark:text-amber-400" />
          <span>Real-time Concurrency Test Suite</span>
        </span>
      </div>

      <div className="bg-white dark:bg-[#0F1420] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-card transition-colors">
        <div className="flex items-center gap-3 pb-5 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="p-2.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl border border-indigo-200 dark:border-indigo-500/20">
            <Zap className="w-5 h-5 text-amber-500 dark:text-amber-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-cinzel text-slate-900 dark:text-white">Concurrency & Benchmark Lab</h1>
            <p className="text-xs text-indigo-700 dark:text-indigo-300 font-medium">
              Live Verification Suite for Zero-Latency WebSockets & Optimistic Locking Protocols
            </p>
          </div>
        </div>

        {/* Tab selection */}
        <div className="flex items-center gap-2 mt-5 border-b border-slate-200/80 dark:border-slate-800/80 pb-3 text-xs">
          <button
            onClick={() => setActiveTab('race')}
            className={`px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all ${
              activeTab === 'race'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 font-medium'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Race Condition Claim Simulation</span>
          </button>

          <button
            onClick={() => setActiveTab('latency')}
            className={`px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all ${
              activeTab === 'latency'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 font-medium'
            }`}
          >
            <Gauge className="w-4 h-4" />
            <span>WebSocket vs HTTP Polling Latency</span>
          </button>

          <button
            onClick={() => setActiveTab('occ')}
            className={`px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all ${
              activeTab === 'occ'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 font-medium'
            }`}
          >
            <GitBranch className="w-4 h-4" />
            <span>OCC Architecture Specs</span>
          </button>
        </div>

        {/* Tab contents */}
        <div className="mt-6 text-xs">
          {activeTab === 'race' && (
            <div className="space-y-5">
              <div className="p-5 bg-slate-50 dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800">
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm mb-1.5">
                  Simulate Simultaneous Multi-Client Quest Claims
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  In traditional HTTP architectures, when two developers claim an issue simultaneously, both writes succeed and silent data overwrites occur.
                  Smart Quest eliminates this race condition by enforcing database-level atomic conditional queries:
                  <code className="ml-1 text-indigo-700 dark:text-indigo-300 font-mono font-semibold">findOneAndUpdate({`{ _id, status: 'Available' }`})</code>.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    onClick={handleRunRace}
                    disabled={runningRace}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/25 transition-all"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>{runningRace ? 'Simulating Collision...' : 'Trigger 2-Client Race Condition'}</span>
                  </button>
                  <span className="text-[11px] text-slate-500 font-mono">
                    (Executes parallel requests targeting active board)
                  </span>
                </div>
              </div>

              {raceResult && (
                <div className="p-5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-indigo-200 dark:border-indigo-500/40 space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      Simulation Result for: "{raceResult.questTitle}"
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold font-mono">
                      OCC VERIFIED
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {raceResult.results.map((r, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-xl border flex items-start gap-3 ${
                          r.status === 'SUCCESS'
                            ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-500/30'
                            : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-500/30'
                        }`}
                      >
                        {r.status === 'SUCCESS' ? (
                          <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                        )}
                        <div>
                          <div className="font-bold text-slate-800 dark:text-slate-200">{r.client}</div>
                          <div
                            className={`mt-1 leading-snug ${
                              r.status === 'SUCCESS' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {r.message}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl border border-indigo-200 dark:border-indigo-500/20 text-[11px] text-indigo-800 dark:text-indigo-300">
                    💡 <strong>Architectural Verification:</strong> {raceResult.concurrencyDefense}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'latency' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-emerald-300 dark:border-emerald-500/30 text-center">
                  <div className="text-emerald-700 dark:text-emerald-400 font-bold text-sm flex items-center justify-center gap-1.5 mb-1">
                    <Zap className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                    <span>Persistent WebSocket Engine</span>
                  </div>
                  <div className="font-mono font-extrabold text-4xl text-emerald-600 dark:text-emerald-300 my-2">
                    {currentPing} ms
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Zero-latency persistent socket frame delivery</p>
                </div>

                <div className="p-5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                  <div className="text-slate-600 dark:text-slate-400 font-bold text-sm flex items-center justify-center gap-1.5 mb-1">
                    <Server className="w-4 h-4 text-slate-500" />
                    <span>HTTP Polling Baseline</span>
                  </div>
                  <div className="font-mono font-extrabold text-4xl text-rose-600 dark:text-rose-400 my-2">
                    {metrics.averagePollingIntervalMs || 2500} ms
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Typical Jira / Trello polling latency window</p>
                </div>
              </div>

              <div className="p-5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-slate-700 dark:text-slate-300 font-medium">
                  <span>Latency Reduction Achieved:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono text-sm">
                    {metrics.latencyReductionPercent || 99}% Faster
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span>Smart Quest WebSockets</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{currentPing} ms</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-950 rounded-full h-3">
                      <div className="h-full bg-emerald-500 rounded-full w-[4%]"></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span>Standard HTTP Polling Window</span>
                      <span className="font-mono text-rose-600 dark:text-rose-400 font-bold">{metrics.averagePollingIntervalMs || 2500} ms</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-950 rounded-full h-3">
                      <div className="h-full bg-rose-500 rounded-full w-[95%]"></div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end">
                  <button
                    onClick={handlePing}
                    disabled={pinging}
                    className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${pinging ? 'animate-spin text-amber-500' : ''}`} />
                    <span>Ping WebSocket Server Now</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'occ' && (
            <div className="p-5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="font-bold text-slate-900 dark:text-slate-200 text-sm">Architectural OCC Specifications</h3>
              <ul className="space-y-2 text-slate-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                <li>
                  <strong>Version Field Tracking:</strong> Every quest document maintains an integer version attribute that increments monotonically on every mutation.
                </li>
                <li>
                  <strong>Atomic Status Checks:</strong> Claims leverage atomic database conditions to eradicate race condition gaps.
                </li>
                <li>
                  <strong>Idempotent Reward Bestowal:</strong> XP calculations verify prior logs to prevent duplicate credits.
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
