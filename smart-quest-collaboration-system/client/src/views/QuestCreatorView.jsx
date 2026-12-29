import React, { useState, useEffect } from 'react';
import { Crown, Sparkles, Plus, Shield, User, ArrowLeft, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';

const DIFFICULTY_MAP = {
  Easy: 50,
  Medium: 120,
  Hard: 250,
  Epic: 500,
};

export function QuestCreatorView({ onReturnToBoard }) {
  const { user, token } = useAuth();
  const { createQuest } = useQuest();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [xpReward, setXpReward] = useState(DIFFICULTY_MAP.Medium);
  const [tagsInput, setTagsInput] = useState('Backend, WebSocket');
  const [dueDate, setDueDate] = useState('');
  const [assignedUserId, setAssignedUserId] = useState('');
  const [teamMembers, setTeamMembers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  const isGM = user?.role === 'Guild Master';

  // Fetch team members for assignment
  useEffect(() => {
    async function loadMembers() {
      if (!token) return;
      try {
        const res = await fetch('/api/auth/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          // Filter to Adventurers
          setTeamMembers(data.filter((u) => u.role === 'Adventurer'));
        }
      } catch (e) {
        console.error('Failed to load team members:', e);
      }
    }
    loadMembers();
  }, [token]);

  const handleDifficultyChange = (val) => {
    setDifficulty(val);
    setXpReward(DIFFICULTY_MAP[val]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Please provide a quest title and description.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setSuccessMessage('');

      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const assignedUser = teamMembers.find((m) => m._id === assignedUserId);

      await createQuest({
        title,
        description,
        difficulty,
        xpReward: parseInt(xpReward, 10),
        tags,
        dueDate: dueDate ? new Date(dueDate).toISOString() : new Date(Date.now() + 86400000 * 3).toISOString(),
        assigneeId: assignedUser ? assignedUser._id : null,
        assigneeName: assignedUser ? assignedUser.name : null,
        status: assignedUser ? 'In Progress' : 'Available',
      });

      setSuccessMessage(`Quest "${title}" decree successfully broadcast to the project room!`);
      setTitle('');
      setDescription('');
      setDueDate('');
      setAssignedUserId('');
    } catch (err) {
      setError(err.message || 'Failed to create quest.');
    } finally {
      setSubmitting(false);
    }
  };

  // If user is not Guild Master, enforce RBAC
  if (!isGM) {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
        <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 max-w-md w-full">
          <Shield className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h2 className="text-base font-bold font-cinzel text-slate-900 dark:text-white">Guild Master Restricted Area</h2>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            The Quest Creator Panel is reserved exclusively for project managers (Guild Masters) to decree software bounties and calibrate XP curves.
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
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-4xl mx-auto w-full">
      {/* Breadcrumb / Return */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onReturnToBoard}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Quest Board</span>
        </button>

        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 flex items-center gap-1">
          <Crown className="w-3 h-3 text-amber-500 dark:text-amber-400" />
          Guild Master Portal
        </span>
      </div>

      <div className="bg-white dark:bg-[#0F1420] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-card transition-colors">
        <div className="flex items-center gap-3 pb-5 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="p-2.5 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl border border-amber-200 dark:border-amber-500/20">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-cinzel text-slate-900 dark:text-white">Quest Creator Panel</h1>
            <p className="text-xs text-amber-700 dark:text-amber-400/90 font-medium">
              Forge and broadcast software engineering assignments to the real-time board
            </p>
          </div>
        </div>

        {successMessage && (
          <div className="mt-5 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {error && (
          <div className="mt-5 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-500/30 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500 dark:text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5 text-xs">
          <div>
            <label className="block text-slate-700 dark:text-slate-200 font-semibold mb-1.5">Quest Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Implement Optimistic Locking on Task Mutex"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-200 font-semibold mb-1.5">
              Task Objectives & Technical Acceptance Criteria
            </label>
            <textarea
              rows={4}
              required
              placeholder="Detail the technical specifications, architectural requirements, and expected test deliverables..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-200 font-semibold mb-1.5">Difficulty Rating</label>
              <select
                value={difficulty}
                onChange={(e) => handleDifficultyChange(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
              >
                <option value="Easy" className="bg-white dark:bg-slate-900">Easy (50 XP)</option>
                <option value="Medium" className="bg-white dark:bg-slate-900">Medium (120 XP)</option>
                <option value="Hard" className="bg-white dark:bg-slate-900">Hard (250 XP)</option>
                <option value="Epic" className="bg-white dark:bg-slate-900">Epic (500 XP)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-200 font-semibold mb-1.5">Experience Points (XP) Bounty</label>
              <div className="relative">
                <input
                  type="number"
                  value={xpReward}
                  onChange={(e) => setXpReward(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-amber-700 dark:text-amber-300 font-mono font-bold focus:outline-none focus:border-amber-500"
                />
                <Sparkles className="absolute left-3 top-3 w-4 h-4 text-amber-500 dark:text-amber-400" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-200 font-semibold mb-1.5">Tags (Comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. Backend, OCC, Bug"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-200 font-semibold mb-1.5">Due Date Deadline</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-200 font-semibold mb-1.5">
                Assign Adventurer (Optional)
              </label>
              <select
                value={assignedUserId}
                onChange={(e) => setAssignedUserId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
              >
                <option value="" className="bg-white dark:bg-slate-900">⚔️ Open Bounty</option>
                {teamMembers.map((m) => (
                  <option key={m._id} value={m._id} className="bg-white dark:bg-slate-900">
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onReturnToBoard}
              className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{submitting ? 'Forging Quest...' : 'Broadcast Quest Decree'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
