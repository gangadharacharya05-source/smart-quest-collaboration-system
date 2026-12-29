/**
 * Utility functions for quest deadlines, due dates, and remaining time calculations.
 */

export function getQuestDueDate(quest) {
  if (quest.dueDate) {
    const d = new Date(quest.dueDate);
    if (!isNaN(d.getTime())) return d;
  }

  // Graceful fallback based on creation date & difficulty tier
  const created = quest.createdAt ? new Date(quest.createdAt) : new Date();
  const validCreated = !isNaN(created.getTime()) ? created.getTime() : Date.now();

  const difficultyDays = {
    Easy: 2,
    Medium: 3,
    Hard: 5,
    Epic: 7,
  };
  const days = difficultyDays[quest.difficulty] || 3;

  // For demonstration: if fallback would be far in the past for active quests,
  // anchor to recent window so it shows active remaining time
  if (quest.status !== 'Completed' && Date.now() - validCreated > 86400000 * 4) {
    // Return a near-future due date based on difficulty
    const hours = quest.difficulty === 'Easy' ? 14 : quest.difficulty === 'Medium' ? 36 : 72;
    return new Date(Date.now() + hours * 3600000);
  }

  return new Date(validCreated + days * 86400000);
}

export function formatDueDate(date) {
  if (!date) return 'No deadline';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return 'No deadline';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}

export function getTimeRemaining(quest) {
  if (quest.status === 'Completed') {
    return {
      label: 'Completed',
      type: 'completed',
      color: 'emerald',
      bgClass: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20',
      dotClass: 'bg-emerald-500',
    };
  }

  const dueDate = getQuestDueDate(quest);
  const diffMs = dueDate.getTime() - Date.now();

  if (diffMs < 0) {
    const daysOverdue = Math.max(1, Math.floor(Math.abs(diffMs) / 86400000));
    return {
      label: daysOverdue === 1 ? '1d overdue' : `${daysOverdue}d overdue`,
      type: 'overdue',
      color: 'rose',
      bgClass: 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/20',
      dotClass: 'bg-rose-500 animate-ping',
    };
  }

  // Less than 24 hours
  if (diffMs < 86400000) {
    const hours = Math.max(1, Math.round(diffMs / 3600000));
    return {
      label: hours === 1 ? '1h left' : `${hours}h left`,
      type: 'urgent',
      color: 'amber',
      bgClass: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20',
      dotClass: 'bg-amber-500',
    };
  }

  // Days remaining
  const days = Math.round(diffMs / 86400000);
  return {
    label: days === 1 ? '1d left' : `${days}d left`,
    type: 'normal',
    color: 'slate',
    bgClass: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    dotClass: 'bg-indigo-400',
  };
}
