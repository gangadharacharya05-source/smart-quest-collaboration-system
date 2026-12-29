import React from 'react';
import {
  X,
  Sparkles,
  Shield,
  Clock,
  CheckCircle2,
  Calendar,
  User,
  GitBranch,
  ArrowRight,
  Edit3,
  Award,
  Layers,
  FileText,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useQuest } from '../../context/QuestContext';
import { getQuestDueDate, formatDueDate, getTimeRemaining } from '../../utils/dateUtils';

const STATUS_CONFIG = {
  Available: {
    bg: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700',
    dot: 'bg-slate-400',
    label: 'Available Bounty',
  },
  'In Progress': {
    bg: 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30',
    dot: 'bg-indigo-500',
    label: 'In Progress',
  },
  'Under Review': {
    bg: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
    dot: 'bg-amber-500 animate-pulse',
    label: 'Under Review',
  },
  Completed: {
    bg: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
    dot: 'bg-emerald-500',
    label: 'Completed & Honoured',
  },
};

const DIFFICULTY_CONFIG = {
  Easy: {
    bg: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20',
    dot: 'bg-emerald-500',
  },
  Medium: {
    bg: 'bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-200 dark:border-amber-500/20',
    dot: 'bg-amber-500',
  },
  Hard: {
    bg: 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/20',
    dot: 'bg-rose-500',
  },
  Epic: {
    bg: 'bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/30',
    dot: 'bg-purple-500',
  },
};

export function QuestDetailsModal({
  quest,
  isOpen,
  onClose,
  onEdit,
  onSubmitModal,
  onReviewModal,
}) {
  const { user } = useAuth();
  const { claimQuest } = useQuest();

  if (!isOpen || !quest) return null;

  const isGM = user?.role === 'Guild Master';
  const isAssignee = user && quest.assigneeId === user._id;

  const statusStyle = STATUS_CONFIG[quest.status] || STATUS_CONFIG.Available;
  const diffStyle = DIFFICULTY_CONFIG[quest.difficulty] || DIFFICULTY_CONFIG.Medium;

  const dueDate = getQuestDueDate(quest);
  const timeRemaining = getTimeRemaining(quest);

  const handleClaim = async () => {
    try {
      await claimQuest(quest._id);
      onClose();
    } catch (err) {
      // Toast / conflict modal triggered by context
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#0F1626] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden transition-colors">
        {/* Top Header Bar */}
        <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800/80 flex items-start justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/30">
          <div className="space-y-2 flex-1 min-w-0">
            {/* Status, Difficulty, OCC Version Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusStyle.bg}`}>
                <span className={`w-2 h-2 rounded-full ${statusStyle.dot}`}></span>
                {statusStyle.label}
              </span>

              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${diffStyle.bg}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${diffStyle.dot}`}></span>
                {quest.difficulty} Tier
              </span>

              <span
                title="Optimistic Concurrency Control database version"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-mono bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              >
                <GitBranch className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
                OCC v{quest.version || 1}
              </span>
            </div>

            {/* Quest Title */}
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug tracking-tight">
              {quest.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* XP Bounty Pill */}
            <div className="px-3 py-1.5 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs sm:text-sm font-bold font-mono flex items-center gap-1.5 shadow-sm">
              <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />
              <span>+{quest.xpReward} XP</span>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Due Date & Urgency Banner */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                  Deadline Schedule
                </span>
                <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Target Due: {formatDueDate(dueDate)}
                </span>
              </div>
            </div>

            <div className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 ${timeRemaining.bgClass}`}>
              <Clock className="w-3.5 h-3.5" />
              <span>{timeRemaining.label}</span>
            </div>
          </div>

          {/* Description / Objectives */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-500" />
              Quest Objectives & Acceptance Criteria
            </h4>
            <div className="p-4 rounded-2xl bg-white dark:bg-[#121929] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap shadow-sm">
              {quest.description}
            </div>
          </div>

          {/* Tags */}
          {quest.tags && quest.tags.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-500" />
                Technical Domain Tags
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {quest.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Assignee & Origin Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Assignee Card */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                Assigned Adventurer
              </span>
              {quest.assigneeName ? (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-md shadow-indigo-600/30">
                    {quest.assigneeName.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>{quest.assigneeName}</span>
                      {isAssignee && (
                        <span className="px-1.5 py-0.2 rounded text-[10px] bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-semibold">
                          You
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Active Bounty Holder
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <User className="w-4 h-4 text-slate-400" />
                    <span className="italic">Unclaimed Bounty</span>
                  </div>
                  {!isGM && quest.status === 'Available' && (
                    <button
                      onClick={handleClaim}
                      className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 shadow-sm"
                    >
                      <span>Claim</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Creator / Provenance Card */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                Quest Origin & Concurrency
              </span>
              <div className="text-xs space-y-1">
                <div className="text-slate-900 dark:text-white font-semibold flex items-center gap-1">
                  <span>Forged by:</span>
                  <span className="text-amber-700 dark:text-amber-400">{quest.createdByName || 'Arthur Vance'}</span>
                </div>
                <div className="text-slate-500 dark:text-slate-400 text-[11px] font-mono">
                  Created: {new Date(quest.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>

          {/* Submission Deliverables (if submitted or completed) */}
          {quest.submissionNotes && (
            <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-slate-900/90 border border-amber-200 dark:border-slate-800 text-xs">
              <span className="font-semibold text-amber-800 dark:text-amber-400 flex items-center gap-1.5 mb-1.5">
                <Clock className="w-4 h-4" />
                Adventurer's Submission Deliverables:
              </span>
              <p className="text-slate-700 dark:text-slate-300 font-mono text-[11px] whitespace-pre-wrap leading-relaxed">
                {quest.submissionNotes}
              </p>
            </div>
          )}

          {/* Guild Master Review Feedback (if reviewed or completed) */}
          {quest.reviewFeedback && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/25 text-xs">
              <span className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 mb-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Guild Master Review Decision & Feedback:
              </span>
              <p className="text-slate-700 dark:text-slate-300 italic leading-relaxed">
                {quest.reviewFeedback}
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              onClose();
              if (onEdit) onEdit(quest);
            }}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Parameters (OCC)</span>
          </button>

          <div className="flex items-center gap-2">
            {/* Contextual Action Buttons */}
            {quest.status === 'Available' && !isGM && (
              <button
                onClick={handleClaim}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all"
              >
                <span>Accept Bounty</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {quest.status === 'In Progress' && (isAssignee || isGM) && (
              <button
                onClick={() => {
                  onClose();
                  if (onSubmitModal) onSubmitModal(quest);
                }}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-amber-600/30 transition-all"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Submit Deliverables</span>
              </button>
            )}

            {quest.status === 'Under Review' && isGM && (
              <button
                onClick={() => {
                  onClose();
                  if (onReviewModal) onReviewModal(quest);
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Inspect & Review</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
