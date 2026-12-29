import React, { useState, useEffect } from 'react';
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
  MessageSquare,
  ListChecks,
  History,
  Send,
  Plus,
  Check,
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

export function QuestDetailsDrawer({
  quest,
  isOpen,
  onClose,
  onEdit,
  onSubmitModal,
  onReviewModal,
}) {
  const { user, token } = useAuth();
  const { claimQuest, quests } = useQuest();

  // Active Tab: 'details' | 'comments' | 'activity'
  const [activeTab, setActiveTab] = useState('details');

  // Subtasks Checklist state
  const [checklist, setChecklist] = useState([]);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  // Comments state
  const [comments, setComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Activity log state
  const [activities, setActivities] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(false);

  // Synchronize local quest state if updated globally
  const currentQuest = (quests && quest ? quests.find((q) => q._id === quest._id) : null) || quest;

  useEffect(() => {
    if (currentQuest) {
      setChecklist(currentQuest.checklist || []);
      setComments(currentQuest.comments || []);
    }
  }, [currentQuest]);

  // Fetch activity log when opening activity tab
  useEffect(() => {
    if (!isOpen || !currentQuest || activeTab !== 'activity') return;

    let isMounted = true;
    const fetchActivity = async () => {
      try {
        setLoadingActivity(true);
        const res = await fetch(`/api/quests/${currentQuest._id}/activity`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok && isMounted) {
          const data = await res.json();
          setActivities(data);
        }
      } catch (err) {
        console.error('Failed to load quest activity history:', err);
      } finally {
        if (isMounted) setLoadingActivity(false);
      }
    };

    fetchActivity();
    return () => {
      isMounted = false;
    };
  }, [isOpen, currentQuest, activeTab, token]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !currentQuest) return null;

  const isGM = user?.role === 'Guild Master';
  const isAssignee = user && currentQuest.assigneeId === user._id;

  const statusStyle = STATUS_CONFIG[currentQuest.status] || STATUS_CONFIG.Available;
  const diffStyle = DIFFICULTY_CONFIG[currentQuest.difficulty] || DIFFICULTY_CONFIG.Medium;

  const dueDate = getQuestDueDate(currentQuest);
  const timeRemaining = getTimeRemaining(currentQuest);

  // Toggle Subtask
  const handleToggleSubtask = async (subtaskId) => {
    const updated = checklist.map((item) =>
      item._id === subtaskId ? { ...item, completed: !item.completed } : item
    );
    setChecklist(updated);

    try {
      await fetch(`/api/quests/${currentQuest._id}/checklist`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ checklist: updated }),
      });
    } catch (err) {
      console.error('Failed to update checklist item:', err);
    }
  };

  // Add Subtask
  const handleAddSubtask = async (e) => {
    e.preventDefault();
    if (!newSubtaskText.trim()) return;

    const newItem = {
      _id: `task-${Date.now()}`,
      text: newSubtaskText.trim(),
      completed: false,
    };
    const updated = [...checklist, newItem];
    setChecklist(updated);
    setNewSubtaskText('');

    try {
      await fetch(`/api/quests/${currentQuest._id}/checklist`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ checklist: updated }),
      });
    } catch (err) {
      console.error('Failed to add checklist item:', err);
    }
  };

  // Submit Comment
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim() || submittingComment) return;

    try {
      setSubmittingComment(true);
      const res = await fetch(`/api/quests/${currentQuest._id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: newCommentText.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments || []);
        setNewCommentText('');
      }
    } catch (err) {
      console.error('Failed to submit comment:', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleClaim = async () => {
    try {
      await claimQuest(currentQuest._id);
    } catch (err) {
      // Toast / conflict modal handled by context
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Click outside backdrop */}
      <div className="flex-1 cursor-pointer" onClick={onClose} aria-label="Close drawer" />

      {/* Slide-in Right Drawer (Full height on desktop, bottom-sheet on mobile) */}
      <div className="w-full sm:w-[540px] xl:w-[620px] 2xl:w-[680px] h-full bg-white dark:bg-[#0F1420] border-l border-slate-200/80 dark:border-slate-800/80 flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#0A0D14]/60 flex items-start justify-between gap-4">
          <div className="space-y-2 flex-1 min-w-0">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${statusStyle.bg}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}></span>
                {statusStyle.label}
              </span>

              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${diffStyle.bg}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${diffStyle.dot}`}></span>
                {currentQuest.difficulty} Tier
              </span>

              <span
                title="Optimistic Concurrency Control database version"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300"
              >
                <GitBranch className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
                v{currentQuest.version || 1}
              </span>
            </div>

            {/* Title */}
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug tracking-tight">
              {currentQuest.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* XP Bounty */}
            <div className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-mono font-semibold flex items-center gap-1.5 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>+{currentQuest.xpReward} XP</span>
            </div>

            <button
              onClick={onClose}
              title="Close drawer (Esc)"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Linear Underline Style) */}
        <div className="flex items-center border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/40 dark:bg-[#0A0D14]/40 px-5 gap-4 text-xs">
          <button
            onClick={() => setActiveTab('details')}
            className={`flex items-center gap-2 py-2.5 font-medium border-b-2 transition-all ${
              activeTab === 'details'
                ? 'border-slate-900 text-slate-900 dark:border-white dark:text-white font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-indigo-500" />
            <span>Details & Tasks</span>
            {checklist.length > 0 && (
              <span className="px-1.5 py-0.2 rounded font-mono text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {checklist.filter((i) => i.completed).length}/{checklist.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('comments')}
            className={`flex items-center gap-2 py-2.5 font-medium border-b-2 transition-all ${
              activeTab === 'comments'
                ? 'border-slate-900 text-slate-900 dark:border-white dark:text-white font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-indigo-500" />
            <span>Discussion</span>
            {comments.length > 0 && (
              <span className="px-1.5 py-0.2 rounded font-mono text-[10px] bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-500/20">
                {comments.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('activity')}
            className={`flex items-center gap-2 py-2.5 font-medium border-b-2 transition-all ${
              activeTab === 'activity'
                ? 'border-slate-900 text-slate-900 dark:border-white dark:text-white font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5 text-indigo-500" />
            <span>Activity History</span>
          </button>
        </div>

        {/* Drawer Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* TAB 1: DETAILS & CHECKLIST */}
          {activeTab === 'details' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Due Date Schedule Banner */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                      Target Schedule
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Due: {formatDueDate(dueDate)}
                    </span>
                  </div>
                </div>

                <div className={`px-3 py-1 rounded-xl text-xs font-semibold border flex items-center gap-1.5 ${timeRemaining.bgClass}`}>
                  <Clock className="w-3.5 h-3.5" />
                  <span>{timeRemaining.label}</span>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-indigo-500" />
                  Quest Description & Acceptance Criteria
                </h4>
                <div className="p-4 rounded-2xl bg-white dark:bg-[#121929] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap shadow-xs">
                  {currentQuest.description}
                </div>
              </div>

              {/* Interactive Checklist / Subtasks */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <ListChecks className="w-3.5 h-3.5 text-indigo-500" />
                    Subtasks Checklist
                  </h4>
                  <span className="text-[11px] font-mono text-slate-500">
                    {checklist.filter((i) => i.completed).length} of {checklist.length} done
                  </span>
                </div>

                <div className="space-y-2 p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800">
                  {checklist.length > 0 ? (
                    checklist.map((item) => (
                      <label
                        key={item._id}
                        className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-white dark:hover:bg-slate-800/60 cursor-pointer transition-colors group"
                      >
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => handleToggleSubtask(item._id)}
                          className="mt-0.5 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span
                          className={`text-xs transition-colors flex-1 ${
                            item.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400'
                          }`}
                        >
                          {item.text}
                        </span>
                      </label>
                    ))
                  ) : (
                    <div className="text-xs text-slate-500 dark:text-slate-400 italic py-1 px-2">
                      No subtasks added yet. Break this quest into manageable deliverables below.
                    </div>
                  )}

                  {/* Add Subtask Input Form */}
                  {(isAssignee || isGM) && (
                    <form onSubmit={handleAddSubtask} className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <input
                        type="text"
                        placeholder="Add subtask or acceptance check..."
                        value={newSubtaskText}
                        onChange={(e) => setNewSubtaskText(e.target.value)}
                        className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        type="submit"
                        disabled={!newSubtaskText.trim()}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1 shadow-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* Tags */}
              {currentQuest.tags && currentQuest.tags.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-indigo-500" />
                    Technical Domain Tags
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {currentQuest.tags.map((tag, idx) => (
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

              {/* Assignee & Origin */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                    Assigned Adventurer
                  </span>
                  {currentQuest.assigneeName ? (
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                        {currentQuest.assigneeName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-slate-900 dark:text-white flex items-center gap-1">
                          <span>{currentQuest.assigneeName}</span>
                          {isAssignee && (
                            <span className="px-1.5 py-0.2 rounded text-[10px] bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-semibold">
                              You
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500">Active Bounty Holder</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500 italic">Unclaimed</span>
                      {!isGM && currentQuest.status === 'Available' && (
                        <button
                          onClick={handleClaim}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 shadow-xs"
                        >
                          <span>Claim</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                    Quest Origin
                  </span>
                  <div className="text-xs space-y-1">
                    <div className="text-slate-900 dark:text-white font-semibold">
                      Forged by: <span className="text-amber-700 dark:text-amber-400">{currentQuest.createdByName || 'Arthur Vance'}</span>
                    </div>
                    <div className="text-slate-500 text-[11px] font-mono">
                      Created: {new Date(currentQuest.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Submission Deliverables */}
              {currentQuest.submissionNotes && (
                <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-slate-900/90 border border-amber-200 dark:border-slate-800 text-xs">
                  <span className="font-semibold text-amber-800 dark:text-amber-400 flex items-center gap-1.5 mb-1.5">
                    <Clock className="w-4 h-4" />
                    Adventurer's Submission Deliverables:
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 font-mono text-[11px] whitespace-pre-wrap leading-relaxed">
                    {currentQuest.submissionNotes}
                  </p>
                </div>
              )}

              {/* GM Review Feedback */}
              {currentQuest.reviewFeedback && (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/25 text-xs">
                  <span className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 mb-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Guild Master Review Decision & Feedback:
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 italic leading-relaxed">
                    {currentQuest.reviewFeedback}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: COMMENTS & DISCUSSION */}
          {activeTab === 'comments' && (
            <div className="space-y-4 animate-in fade-in duration-150 flex flex-col h-full">
              <div className="flex-1 space-y-3">
                {comments.length > 0 ? (
                  comments.map((c) => (
                    <div
                      key={c._id}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold flex items-center justify-center text-[10px]">
                            {c.userName ? c.userName.charAt(0) : 'U'}
                          </div>
                          <span className="font-semibold text-xs text-slate-900 dark:text-slate-200">
                            {c.userName}
                          </span>
                          {c.userRole === 'Guild Master' && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/30">
                              GM
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap pl-8">
                        {c.content}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-slate-400">
                    <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-xs font-semibold">No discussions yet</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Start a thread about requirements, blockers, or code architecture.
                    </p>
                  </div>
                )}
              </div>

              {/* Comment submission form */}
              <form onSubmit={handleAddComment} className="pt-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Type a team message or question..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 shadow-xs"
                  />
                  <button
                    type="submit"
                    disabled={!newCommentText.trim() || submittingComment}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: ACTIVITY HISTORY */}
          {activeTab === 'activity' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {loadingActivity ? (
                <div className="flex items-center justify-center py-12 text-slate-500 text-xs">
                  <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mr-2"></div>
                  <span>Fetching quest timeline from database...</span>
                </div>
              ) : activities.length > 0 ? (
                <div className="relative pl-6 space-y-4 border-l-2 border-slate-200 dark:border-slate-800 ml-3">
                  {activities.map((act) => (
                    <div key={act._id} className="relative group">
                      {/* Timeline dot */}
                      <span className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-[#0E1524] bg-indigo-500 shadow-xs"></span>

                      <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-slate-900 dark:text-white capitalize">
                            {act.action ? act.action.replace(/_/g, ' ') : 'Event'}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(act.timestamp || act.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          Actor: <span className="font-medium text-slate-800 dark:text-slate-200">{act.actorName}</span>
                        </div>
                        {act.details && (
                          <div className="mt-1 text-[11px] font-mono text-slate-500 bg-white dark:bg-slate-950/40 p-1.5 rounded border border-slate-200 dark:border-slate-800/80">
                            {typeof act.details === 'object' ? JSON.stringify(act.details) : act.details}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <History className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-xs font-semibold">No recorded activity yet</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Status transitions and edits will be immutably recorded here.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Drawer Bottom Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              onClose();
              if (onEdit) onEdit(currentQuest);
            }}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Parameters (OCC)</span>
          </button>

          <div className="flex items-center gap-2">
            {currentQuest.status === 'Available' && !isGM && (
              <button
                onClick={handleClaim}
                className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <span>Accept Bounty</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {currentQuest.status === 'In Progress' && (isAssignee || isGM) && (
              <button
                onClick={() => {
                  onClose();
                  if (onSubmitModal) onSubmitModal(currentQuest);
                }}
                className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Submit Deliverables</span>
              </button>
            )}

            {currentQuest.status === 'Under Review' && isGM && (
              <button
                onClick={() => {
                  onClose();
                  if (onReviewModal) onReviewModal(currentQuest);
                }}
                className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Inspect & Review</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
