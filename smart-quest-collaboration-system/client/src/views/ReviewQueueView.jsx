import React, { useState } from 'react';
import {
  Crown,
  Clock,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  Shield,
  ArrowLeft,
  Zap,
  CheckCircle,
  ExternalLink,
  MessageSquare,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';

export function ReviewQueueView({ onReturnToBoard }) {
  const { user } = useAuth();
  const { quests, reviewQuest } = useQuest();

  const [feedbackMap, setFeedbackMap] = useState({});
  const [speedBonusMap, setSpeedBonusMap] = useState({});
  const [processingId, setProcessingId] = useState(null);
  const [notification, setNotification] = useState('');

  const isGM = user?.role === 'Guild Master';

  // Quests awaiting review
  const pendingQuests = quests.filter((q) => q.status === 'Under Review');

  const handleDecision = async (quest, decision) => {
    try {
      setProcessingId(quest._id);
      setNotification('');
      const feedback = feedbackMap[quest._id] || '';
      const speedBonus = !!speedBonusMap[quest._id];

      await reviewQuest(quest._id, decision, feedback, speedBonus);

      setNotification(
        decision === 'approve'
          ? `🏆 Quest "${quest.title}" approved! XP awarded to ${quest.assigneeName}.`
          : `⚠️ Quest "${quest.title}" returned to ${quest.assigneeName} for revisions.`
      );
    } catch (err) {
      alert('Review action failed: ' + err.message);
    } finally {
      setProcessingId(null);
    }
  };

  // RBAC Guard
  if (!isGM) {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
        <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 max-w-md w-full">
          <Shield className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h2 className="text-base font-bold font-cinzel text-slate-900 dark:text-white">Guild Master Restricted Area</h2>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            The Review Queue is restricted to Guild Masters for code inspection, XP distribution, and level-up approvals.
          </p>
          <div className="mt-4">
            <button
              onClick={onReturnToBoard}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold shadow-xs"
            >
              Return to Quest Board
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-5xl mx-auto w-full">
      {/* Header and navigation breadcrumb */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onReturnToBoard}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Quest Board</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 flex items-center gap-1">
            <Crown className="w-3 h-3 text-amber-500 dark:text-amber-400" />
            Guild Master Review Interface
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
            {pendingQuests.length} Awaiting Inspection
          </span>
        </div>
      </div>

      {notification && (
        <div className="mb-6 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-500/40 text-indigo-800 dark:text-indigo-300 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Review Queue List */}
      <div className="space-y-6">
        {pendingQuests.length > 0 ? (
          pendingQuests.map((quest) => {
            const isProcessing = processingId === quest._id;
            const speedBonus = !!speedBonusMap[quest._id];
            const calculatedXP = speedBonus ? Math.round(quest.xpReward * 1.2) : quest.xpReward;

            return (
              <div
                key={quest._id}
                className="bg-white dark:bg-[#0F1420] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-card relative overflow-hidden transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/20">
                      {quest.difficulty}
                    </span>
                    <span className="text-xs font-mono text-slate-500">v{quest.version}</span>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">{quest.title}</h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-medium">
                      <span>Submitted by:</span>
                      <strong className="text-slate-900 dark:text-white font-bold">{quest.assigneeName || 'Adventurer'}</strong>
                    </div>

                    <div className="px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-bold font-mono flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                      <span>+{calculatedXP} XP</span>
                    </div>
                  </div>
                </div>

                {/* Quest description & Submission proof */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-xs">
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-400 font-semibold block mb-1.5">Original Quest Objectives:</span>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{quest.description}</p>
                    {quest.tags && quest.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {quest.tags.map((t, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-400">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="p-4 bg-indigo-50/70 dark:bg-indigo-950/20 rounded-2xl border border-indigo-200 dark:border-indigo-500/25">
                    <span className="text-indigo-700 dark:text-indigo-400 font-semibold block mb-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Adventurer's Task Deliverables & Proof:</span>
                    </span>
                    <p className="text-slate-800 dark:text-slate-200 font-mono text-[11px] whitespace-pre-wrap leading-relaxed">
                      {quest.submissionNotes || 'No specific commit hash or notes attached.'}
                    </p>
                  </div>
                </div>

                {/* Speed Bonus Toggle & Guild Master Feedback Form */}
                <div className="mt-5 p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                      <div>
                        <span className="text-slate-800 dark:text-slate-200 font-semibold">Award Speed & Quality Bonus (+20% XP)</span>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                          Increases reward from {quest.xpReward} XP to {Math.round(quest.xpReward * 1.2)} XP for zero-revision completion
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={speedBonus}
                      onChange={(e) =>
                        setSpeedBonusMap((prev) => ({ ...prev, [quest._id]: e.target.checked }))
                      }
                      className="w-4 h-4 rounded text-amber-500 focus:ring-0 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                      Guild Master Evaluation & Feedback
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Unit tests verify zero edit collisions. Implementation approved!"
                      value={feedbackMap[quest._id] || ''}
                      onChange={(e) =>
                        setFeedbackMap((prev) => ({ ...prev, [quest._id]: e.target.value }))
                      }
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Actions: Approve or Reject */}
                <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleDecision(quest, 'reject')}
                    className="px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-600/20 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-600/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Return for Revision</span>
                  </button>

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleDecision(quest, 'approve')}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-xl shadow-amber-500/20 transition-all hover:scale-[1.02]"
                  >
                    <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                    <span>{isProcessing ? 'Bestowing...' : 'Approve & Bestow XP'}</span>
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-12 text-center bg-white dark:bg-[#101726]/60 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
            <CheckCircle className="w-12 h-12 text-emerald-500 dark:text-emerald-400 mx-auto mb-3" />
            <h3 className="text-base font-bold font-cinzel text-slate-900 dark:text-white">Review Queue is Clear!</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              All submitted tasks have been inspected and honoured. When Adventurers submit work, it will appear here for evaluation.
            </p>
            <div className="mt-4">
              <button
                onClick={onReturnToBoard}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-white text-xs font-semibold"
              >
                Go to Quest Board
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
