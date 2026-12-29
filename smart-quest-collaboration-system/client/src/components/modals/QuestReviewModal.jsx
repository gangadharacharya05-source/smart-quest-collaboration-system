import React, { useState } from 'react';
import { Crown, Sparkles, CheckCircle2, RotateCcw, X, Zap } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';

export function QuestReviewModal({ quest, isOpen, onClose }) {
  const { reviewQuest } = useQuest();
  const [feedback, setFeedback] = useState('');
  const [speedBonus, setSpeedBonus] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !quest) return null;

  const handleDecision = async (decision) => {
    try {
      setSubmitting(true);
      setError('');
      await reviewQuest(quest._id, decision, feedback, speedBonus);
      onClose();
      setFeedback('');
    } catch (err) {
      setError(err.message || 'Review failed');
    } finally {
      setSubmitting(false);
    }
  };

  const calculatedXP = speedBonus ? Math.round(quest.xpReward * 1.2) : quest.xpReward;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#101726] border border-amber-300 dark:border-amber-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl glow-gold transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl border border-amber-200 dark:border-amber-500/20">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 font-cinzel">Inspect & Review Quest</h3>
              <p className="text-xs text-amber-700 dark:text-amber-400/90 font-medium">Assignee: {quest.assigneeName || 'Adventurer'}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs">
            {error}
          </div>
        )}

        <div className="mt-4 space-y-4 text-xs">
          {/* Quest details */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="text-slate-900 dark:text-slate-200 font-semibold text-sm">{quest.title}</div>
            <p className="text-slate-600 dark:text-slate-400">{quest.description}</p>
          </div>

          {/* Adventurer's submission notes */}
          <div className="p-3 bg-indigo-50/70 dark:bg-slate-900/90 rounded-xl border border-indigo-200 dark:border-indigo-500/30">
            <span className="text-indigo-700 dark:text-indigo-400 font-semibold block mb-1">Adventurer's Submission Proof:</span>
            <p className="text-slate-800 dark:text-slate-200 italic font-mono text-[11px] whitespace-pre-wrap">
              {quest.submissionNotes || 'No additional submission notes provided.'}
            </p>
          </div>

          {/* Speed bonus check */}
          <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500 dark:text-amber-400" />
              <div>
                <span className="text-slate-800 dark:text-slate-200 font-medium">Grant Speed Bonus (+20% XP)</span>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Awarded for high delivery velocity and zero revision cycles</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={speedBonus}
              onChange={(e) => setSpeedBonus(e.target.checked)}
              className="w-4 h-4 rounded text-amber-500 focus:ring-0 cursor-pointer"
            />
          </div>

          {/* XP Preview */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-300">
            <span className="font-medium">Total XP Payout to {quest.assigneeName}:</span>
            <span className="font-mono font-bold text-base flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />
              +{calculatedXP} XP
            </span>
          </div>

          {/* Feedback textarea */}
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Guild Master Feedback & Evaluation</label>
            <textarea
              rows={3}
              placeholder="e.g. Code meets all architectural guidelines. Zero race conditions detected. Approved!"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          {/* Action Decision buttons */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDecision('reject')}
              className="px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-600/20 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-600/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Return for Revision</span>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDecision('approve')}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
            >
              <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
              <span>{submitting ? 'Bestowing XP...' : 'Approve & Bestow XP'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
