import React from 'react';
import {
  Sparkles,
  Shield,
  Clock,
  CheckCircle2,
  AlertCircle,
  Edit3,
  Trash2,
  User,
  ArrowRight,
  GitBranch,
  Calendar,
  GripVertical,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';
import { getQuestDueDate, formatDueDate, getTimeRemaining } from '../utils/dateUtils';

// Subtle jewel-tone tier markers (Linear / Notion inspired)
const DIFFICULTY_CONFIG = {
  Easy: {
    label: 'Easy',
    dot: 'bg-emerald-500',
    badge: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/60 dark:border-emerald-500/20',
  },
  Medium: {
    label: 'Medium',
    dot: 'bg-amber-500',
    badge: 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border-amber-200/60 dark:border-amber-500/20',
  },
  Hard: {
    label: 'Hard',
    dot: 'bg-rose-500',
    badge: 'text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border-rose-200/60 dark:border-rose-500/20',
  },
  Epic: {
    label: 'Epic',
    dot: 'bg-purple-500',
    badge: 'text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-500/15 border-purple-200/60 dark:border-purple-500/30',
  },
};

const STATUS_CONFIG = {
  Available: {
    label: 'Available',
    dot: 'bg-slate-400 dark:bg-slate-500',
    badge: 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700/60',
  },
  'In Progress': {
    label: 'In Progress',
    dot: 'bg-indigo-500',
    badge: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200/80 dark:border-indigo-500/25',
  },
  'Under Review': {
    label: 'Under Review',
    dot: 'bg-amber-500 animate-pulse',
    badge: 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-500/25',
  },
  Completed: {
    label: 'Completed',
    dot: 'bg-emerald-500',
    badge: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/80 dark:border-emerald-500/25',
  },
};

export function QuestCard({
  quest,
  density = 'comfortable',
  onOpenDetails,
  onEdit,
  onSubmitModal,
  onReviewModal,
}) {
  const { user } = useAuth();
  const { claimQuest, deleteQuest } = useQuest();

  const isGM = user?.role === 'Guild Master';
  const isAssignee = user && quest.assigneeId === user._id;
  const diff = DIFFICULTY_CONFIG[quest.difficulty] || DIFFICULTY_CONFIG.Medium;
  const status = STATUS_CONFIG[quest.status] || STATUS_CONFIG.Available;

  const dueDate = getQuestDueDate(quest);
  const timeRemaining = getTimeRemaining(quest);
  const isCompact = density === 'compact';

  // Permission check for dragging this card
  const canDrag =
    quest.status === 'Available' ||
    (quest.status === 'In Progress' && (isAssignee || isGM)) ||
    (quest.status === 'Under Review' && isGM);

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', quest._id);
    e.dataTransfer.setData('sourceStatus', quest.status);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleClaim = async (e) => {
    e.stopPropagation();
    try {
      await claimQuest(quest._id);
    } catch (err) {}
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm(`Delete quest "${quest.title}" permanently?`)) {
      try {
        await deleteQuest(quest._id);
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleCardClick = () => {
    if (onOpenDetails) onOpenDetails(quest);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCardClick();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      draggable={canDrag}
      onDragStart={handleDragStart}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      title={canDrag ? 'Click to inspect or drag card to advance workflow' : 'Click to inspect quest details'}
      className={`group relative bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700/90 rounded-xl transition-all duration-150 ease-out shadow-card hover:shadow-card-hover hover:-translate-y-0.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/40 flex flex-col justify-between ${
        canDrag ? 'cursor-grab active:cursor-grabbing' : ''
      } ${isCompact ? 'p-3 min-h-[190px]' : 'p-3.5 sm:p-4 min-h-[270px]'}`}
    >
      <div className="flex flex-col flex-1">
        {/* Top Header: Drag Handle, Status Badge, Difficulty, OCC Version, and XP Bounty */}
        <div className={`flex items-center justify-between gap-1.5 ${isCompact ? 'mb-1.5' : 'mb-2.5'}`}>
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Subtle Drag Handle Indicator */}
            {canDrag && (
              <GripVertical className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 opacity-60 group-hover:opacity-100 transition-opacity shrink-0 -ml-0.5" />
            )}

            {/* Status Badge */}
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-medium border ${status.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
              <span>{status.label}</span>
            </span>

            {/* Difficulty Badge */}
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium border ${diff.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${diff.dot}`} />
              <span>{diff.label}</span>
            </span>

            {/* OCC Version Tag (Clean Monospace) */}
            <span
              title={`Optimistic Concurrency Control: Version ${quest.version || 1}`}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 text-slate-400 dark:text-slate-500"
            >
              <GitBranch className="w-2.5 h-2.5 text-indigo-500 dark:text-indigo-400" />
              v{quest.version || 1}
            </span>
          </div>

          {/* XP Bounty Pill (Clean Fantasy RPG Reward) */}
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-[11px] font-mono font-semibold shrink-0">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>+{quest.xpReward} XP</span>
          </div>
        </div>

        {/* Quest Title - Clean Sans-serif */}
        <div className={isCompact ? 'min-h-[34px] flex items-center' : 'min-h-[42px] flex items-center'}>
          <h3
            className={`font-semibold text-slate-900 dark:text-slate-100 leading-snug tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 ${
              isCompact ? 'text-[13px]' : 'text-[14px]'
            }`}
          >
            {quest.title}
          </h3>
        </div>

        {/* Due Date & Remaining Time Indicator */}
        <div className={`flex items-center justify-between gap-2 text-xs ${isCompact ? 'mt-1 h-5' : 'mt-2 h-5'}`}>
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px]">
            <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <span>Due {formatDueDate(dueDate)}</span>
          </div>

          <span
            className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-mono font-medium border ${timeRemaining.bgClass}`}
          >
            <Clock className="w-2.5 h-2.5" />
            <span>{timeRemaining.label}</span>
          </span>
        </div>

        {/* Quest Description - Readable Secondary Text */}
        <p
          className={`text-slate-600 dark:text-slate-400 leading-relaxed ${
            isCompact
              ? 'mt-1.5 min-h-[18px] text-[11px] line-clamp-1'
              : 'mt-2 min-h-[32px] text-xs line-clamp-2'
          }`}
        >
          {quest.description}
        </p>

        {/* Tags Row - Clean Notion Style Chips */}
        <div className={`flex flex-wrap gap-1 items-center ${isCompact ? 'mt-1.5 min-h-[20px]' : 'mt-2 min-h-[22px]'}`}>
          {quest.tags && quest.tags.length > 0 ? (
            quest.tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800/80 text-slate-600 dark:text-slate-400 font-medium"
              >
                #{tag}
              </span>
            ))
          ) : (
            <span className="text-[10px] text-transparent select-none">#general</span>
          )}
        </div>

        {/* Refined Deliverable Notes / Review Feedback Snippet */}
        {!isCompact && quest.status === 'Under Review' && quest.submissionNotes && (
          <div className="mt-2.5 pl-2.5 border-l-2 border-amber-400/80 text-[11px] text-slate-600 dark:text-slate-300 bg-amber-500/5 py-1 pr-2 rounded-r">
            <span className="font-medium text-amber-700 dark:text-amber-400 text-[10px] uppercase tracking-wider block">
              Deliverable Preview
            </span>
            <p className="italic line-clamp-1 text-slate-600 dark:text-slate-400">{quest.submissionNotes}</p>
          </div>
        )}

        {!isCompact && quest.status === 'Completed' && quest.reviewFeedback && (
          <div className="mt-2.5 pl-2.5 border-l-2 border-emerald-400/80 text-[11px] text-slate-600 dark:text-slate-300 bg-emerald-500/5 py-1 pr-2 rounded-r">
            <span className="font-medium text-emerald-700 dark:text-emerald-400 text-[10px] uppercase tracking-wider block">
              GM Review Note
            </span>
            <p className="italic line-clamp-1 text-slate-600 dark:text-slate-400">{quest.reviewFeedback}</p>
          </div>
        )}
      </div>

      {/* Card Footer: Assignee Avatar & Contextual Actions */}
      <div
        className={`border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-2 ${
          isCompact ? 'mt-2 pt-2' : 'mt-3.5 pt-2.5'
        }`}
      >
        {/* Assignee Information */}
        <div className="flex items-center gap-1.5 truncate text-xs min-w-0">
          {quest.assigneeName ? (
            <div className="flex items-center gap-1.5 truncate">
              <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-200 shrink-0">
                {quest.assigneeName.charAt(0)}
              </div>
              <span className="text-slate-700 dark:text-slate-300 truncate max-w-[100px] font-medium text-[11px]">
                {isAssignee ? 'You' : quest.assigneeName}
              </span>
            </div>
          ) : (
            <span className="text-[11px] text-slate-400 dark:text-slate-500 italic flex items-center gap-1 font-normal">
              <User className="w-3 h-3 opacity-60" /> Unclaimed
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          {/* AVAILABLE COLUMN ACTION */}
          {quest.status === 'Available' && !isGM && (
            <button
              onClick={handleClaim}
              className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-medium flex items-center gap-1 transition-colors shadow-xs"
            >
              <span>Accept</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}

          {/* IN PROGRESS ACTION */}
          {quest.status === 'In Progress' && (isAssignee || isGM) && (
            <button
              onClick={() => onSubmitModal(quest)}
              className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-medium flex items-center gap-1 transition-colors shadow-xs"
            >
              <Shield className="w-3 h-3" />
              <span>Submit</span>
            </button>
          )}

          {/* UNDER REVIEW ACTION (GM only) */}
          {quest.status === 'Under Review' && (
            <>
              {isGM ? (
                <button
                  onClick={() => onReviewModal(quest)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-semibold flex items-center gap-1 shadow-xs transition-colors"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Review</span>
                </button>
              ) : (
                <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">
                  Pending Review
                </span>
              )}
            </>
          )}

          {/* COMPLETED STATUS */}
          {quest.status === 'Completed' && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Honoured</span>
            </span>
          )}

          {/* Quick Edit */}
          <button
            onClick={() => onEdit(quest)}
            title="Edit quest parameters"
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>

          {/* Delete (GM Only) */}
          {isGM && (
            <button
              onClick={handleDelete}
              title="Delete quest"
              className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
