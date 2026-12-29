import React, { useState, useEffect } from 'react';
import { Edit3, X, Save, AlertTriangle, GitBranch } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';

export function EditQuestModal({ quest, isOpen, onClose }) {
  const { updateQuest } = useQuest();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [xpReward, setXpReward] = useState(120);
  const [tags, setTags] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [simulateStaleVersion, setSimulateStaleVersion] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (quest) {
      setTitle(quest.title || '');
      setDescription(quest.description || '');
      setDifficulty(quest.difficulty || 'Medium');
      setXpReward(quest.xpReward || 120);
      setTags((quest.tags || []).join(', '));
      setDueDate(quest.dueDate ? quest.dueDate.slice(0, 10) : '');
      setSimulateStaleVersion(false);
      setError('');
    }
  }, [quest]);

  if (!isOpen || !quest) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');

      // If user toggles "Simulate Stale Version", send outdated version to trigger OCC collision
      const versionToSend = simulateStaleVersion ? (quest.version || 1) - 1 : (quest.version || 1);

      await updateQuest(
        quest._id,
        {
          title,
          description,
          difficulty,
          xpReward: parseInt(xpReward, 10),
          tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
          dueDate: dueDate ? new Date(dueDate).toISOString() : quest.dueDate,
        },
        versionToSend
      );

      onClose();
    } catch (err) {
      // Conflict will trigger ConflictModal via context
      setError(err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#101726] border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl transition-colors">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl border border-indigo-200 dark:border-indigo-500/20">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 font-cinzel">Modify Quest Parameters</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono">
                <GitBranch className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                Active Database Version: v{quest.version || 1}
              </p>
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="Easy" className="bg-white dark:bg-slate-900">Easy</option>
                <option value="Medium" className="bg-white dark:bg-slate-900">Medium</option>
                <option value="Hard" className="bg-white dark:bg-slate-900">Hard</option>
                <option value="Epic" className="bg-white dark:bg-slate-900">Epic</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">XP Reward</label>
              <input
                type="number"
                value={xpReward}
                onChange={(e) => setXpReward(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-amber-700 dark:text-amber-300 font-mono font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Tags</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g. Backend, OCC, High-Priority"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Due Date Deadline</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* OCC Test Feature: Simulate Outdated Version */}
          <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-200 dark:border-amber-500/30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
              <div>
                <span className="text-amber-800 dark:text-amber-200 font-semibold block">Simulate Stale Version Collision</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  Sends outdated version (v{(quest.version || 1) - 1}) to deliberately trigger OCC collision detection
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={simulateStaleVersion}
              onChange={(e) => setSimulateStaleVersion(e.target.checked)}
              className="w-4 h-4 rounded text-amber-500 focus:ring-0 cursor-pointer"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Commit Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
