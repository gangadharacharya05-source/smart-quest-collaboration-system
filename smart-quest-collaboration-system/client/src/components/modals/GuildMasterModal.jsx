import React, { useState } from 'react';
import { Crown, Sparkles, X, Plus, Shield } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';

const DIFFICULTY_MAP = {
  Easy: 50,
  Medium: 120,
  Hard: 250,
  Epic: 500,
};

export function GuildMasterModal({ isOpen, onClose }) {
  const { createQuest } = useQuest();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [xpReward, setXpReward] = useState(DIFFICULTY_MAP.Medium);
  const [tagsInput, setTagsInput] = useState('Backend, Realtime');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleDifficultyChange = (val) => {
    setDifficulty(val);
    setXpReward(DIFFICULTY_MAP[val]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Please provide both quest title and description');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await createQuest({
        title,
        description,
        difficulty,
        xpReward: parseInt(xpReward, 10),
        tags,
      });

      onClose();
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err.message || 'Failed to create quest');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#101726] border border-amber-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl glow-gold">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-100 font-cinzel">Forge New Quest</h3>
              <p className="text-xs text-amber-400/90 font-medium">Guild Master Quest Decree</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-950/50 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-medium mb-1">Quest Title</label>
            <input
              type="text"
              placeholder="e.g. Implement Optimistic Concurrency Control in WebSocket layer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Quest Objectives / Description</label>
            <textarea
              rows={3}
              placeholder="Detail the technical requirements and acceptance criteria for Adventurers..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Difficulty Tier</label>
              <select
                value={difficulty}
                onChange={(e) => handleDifficultyChange(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-500"
              >
                <option value="Easy">Easy (50 XP)</option>
                <option value="Medium">Medium (120 XP)</option>
                <option value="Hard">Hard (250 XP)</option>
                <option value="Epic">Epic (500 XP)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Experience Points (XP)</label>
              <div className="relative">
                <input
                  type="number"
                  value={xpReward}
                  onChange={(e) => setXpReward(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-3 py-2 text-amber-300 font-mono font-bold focus:outline-none focus:border-amber-500"
                />
                <Sparkles className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-amber-400" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Tags (Comma-separated)</label>
            <input
              type="text"
              placeholder="e.g. Backend, OCC, Sockets, Bug"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{submitting ? 'Forging Quest...' : 'Broadcast Quest Decree'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
