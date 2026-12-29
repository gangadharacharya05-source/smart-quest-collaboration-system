import React, { useState } from 'react';
import { Crown, Sword, Mail, Lock, User, ArrowRight, ShieldCheck, Check, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const CLASS_OPTIONS = [
  'Shadow Rogue (Full-Stack Developer)',
  'Iron Knight (High-Concurrency Backend)',
  'Arcane Mage (Frontend UI/UX Sorcerer)',
  'Grand Paladin (System Architect & Lead)',
  'Ranger Scout (DevOps & CI/CD Pipeline)',
];

export function RegisterPage() {
  const { register, setAuthPage } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Adventurer');
  const [rpgClass, setRpgClass] = useState(CLASS_OPTIONS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await register(name, email, password, role, rpgClass);
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] bg-grid-pattern flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-500/10 dark:bg-purple-600/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>

      {/* Top right theme toggle */}
      <div className="absolute top-6 right-6 z-20">
        <button
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2.5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-md transition-all"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-amber-400 animate-pulse" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600" />
          )}
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center relative z-10">
        <h1 className="text-3xl font-extrabold font-cinzel tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-indigo-600 to-purple-700 dark:from-amber-200 dark:via-indigo-200 dark:to-purple-300">
          Enlist In The Guild
        </h1>
        <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          Create Your Hero Persona & Role-Based Permissions
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl relative z-10">
        <div className="bg-white/95 dark:bg-[#101726]/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl transition-colors">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Champion Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Roland of Eld"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="roland@smartquest.io"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Secret Passphrase</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* Role-Based Access Control Selection */}
            <div className="pt-2">
              <label className="block text-slate-700 dark:text-slate-300 font-medium mb-2">Select Role-Based Permissions (RBAC)</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Adventurer Card */}
                <div
                  onClick={() => setRole('Adventurer')}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    role === 'Adventurer'
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-700 dark:text-indigo-300 shadow-md shadow-indigo-600/20'
                      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <Sword className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span className="font-bold text-xs text-slate-900 dark:text-white">Adventurer</span>
                    </div>
                    {role === 'Adventurer' && <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
                  </div>
                  <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold mb-1">Role: Developer / Contributor</div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight">
                    Claims bounties on Quest Board, submits deliverables, earns XP, and climbs rankings.
                  </p>
                </div>

                {/* Guild Master Card */}
                <div
                  onClick={() => setRole('Guild Master')}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    role === 'Guild Master'
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-800 dark:text-amber-300 shadow-md shadow-amber-500/20'
                      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span className="font-bold text-xs text-slate-900 dark:text-white">Guild Master</span>
                    </div>
                    {role === 'Guild Master' && <Check className="w-4 h-4 text-amber-600 dark:text-amber-400" />}
                  </div>
                  <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold mb-1">Role: Project Manager / Lead</div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight">
                    Forges new quests, tunes difficulty & XP, reviews deliverables, and approves or rejects submissions.
                  </p>
                </div>
              </div>
            </div>

            {/* RPG Class Specialization */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">RPG Class Specialization</label>
              <select
                value={rpgClass}
                onChange={(e) => setRpgClass(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                {CLASS_OPTIONS.map((c) => (
                  <option key={c} value={c} className="bg-white dark:bg-slate-900">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-xs shadow-xl shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 mt-4"
            >
              <span>{loading ? 'Forging Character...' : 'Enlist & Enter Realm'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400">
            <span>Already have a character? </span>
            <button
              onClick={() => setAuthPage('login')}
              className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 font-bold hover:underline"
            >
              Return to Login Page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
