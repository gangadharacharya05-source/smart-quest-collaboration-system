import React, { useState } from 'react';
import {
  Sword,
  Lock,
  Mail,
  ArrowRight,
  Shield,
  Zap,
  Sparkles,
  UserCheck,
  Sun,
  Moon,
  Activity,
  CheckCircle2,
  Video,
  MessageSquare,
  Trophy,
  GitBranch,
  Layers,
  GraduationCap,
  Users,
  Crown,
  ChevronRight,
  Info,
  Terminal,
} from 'lucide-react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function LoginPage() {
  const { login, quickSwitch, setAuthPage } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeInfoTab, setActiveInfoTab] = useState('occ'); // 'occ' | 'websockets' | 'gamification' | 'warroom'

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const INFO_TABS = {
    occ: {
      title: 'Optimistic Concurrency Control',
      badge: 'Zero Data Loss',
      icon: GitBranch,
      color: 'text-rose-500 dark:text-rose-400 bg-rose-500/10 border-rose-500/20',
      description:
        'Prevents silent overwrites during simultaneous quest claims using atomic database queries and monotonic document versioning.',
      code: "findOneAndUpdate({ _id, version: req.version }, { $inc: { version: 1 } })",
      stats: '409 Conflict Interception • 100% Race Condition Defense',
    },
    websockets: {
      title: 'Zero-Latency Event Fabric',
      badge: '<10ms Persistence',
      icon: Zap,
      color: 'text-amber-500 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
      description:
        'Bi-directional Socket.IO persistent connection stream. State broadcasts push immediately to all peers without HTTP polling overhead.',
      code: "socket.to(`project:${id}`).emit('quest:created', newQuest)",
      stats: '99% Latency Reduction vs 2500ms REST Polling',
    },
    gamification: {
      title: 'RPG Progression Engine',
      badge: 'XP & Level Curves',
      icon: Trophy,
      color: 'text-purple-500 dark:text-purple-400 bg-purple-500/10 border-purple-500/20',
      description:
        'Turns agile sprints into RPG bounties. Earn XP by difficulty tier (Easy 50XP to Epic 500XP), qualify for +20% speed bonuses, and unlock honor badges.',
      code: "awardXP(user, quest.xpReward * (speedBonus ? 1.2 : 1.0))",
      stats: '4 Rank Tiers • 12 Honor Badges • Live Leaderboard',
    },
    warroom: {
      title: 'WebRTC P2P War Room',
      badge: 'Audio/Video Mesh',
      icon: Video,
      color: 'text-indigo-500 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      description:
        'Peer-to-peer real-time video conference grid for tactical guild meetings and sprint reviews, coupled with a live tactical chat drawer.',
      code: "pc.createOffer().then(offer => socket.emit('webrtc:signal', offer))",
      stats: 'Opus/VP8 Mesh • Screen Sharing • Live Presence',
    },
  };

  const activeTabDetails = INFO_TABS[activeInfoTab];
  const ActiveIcon = activeTabDetails.icon;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] bg-grid-pattern flex flex-col justify-between relative overflow-hidden text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Background ambient glowing spheres */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-indigo-500/15 dark:bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/2 -right-40 w-[600px] h-[600px] bg-purple-500/10 dark:bg-purple-600/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 left-1/3 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Top Global Navigation Bar */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between relative z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-amber-500 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
              <Sword className="w-5 h-5 text-amber-400 rotate-45" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-cinzel font-bold text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-indigo-600 to-purple-700 dark:from-amber-200 dark:via-indigo-200 dark:to-purple-300">
                SMART QUEST
              </span>
              <span className="px-1.5 py-0.5 text-[10px] uppercase font-bold tracking-widest rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
                v2.0
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              Zero-Latency Agile Collaboration Platform
            </p>
          </div>
        </div>

        {/* Top Right Actions */}
        <div className="flex items-center gap-3">
          {/* Telemetry pill */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs font-mono shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-slate-600 dark:text-slate-400">Socket Engine:</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">&lt;10ms Live</span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm transition-all text-xs font-semibold"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400 animate-pulse" />
                <span className="hidden md:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span className="hidden md:inline">Dark</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Two-Column Showcase Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
        {/* LEFT COLUMN (Cols 1-7): Project Identity, Architectural Pillars & Live Overview */}
        <div className="lg:col-span-7 space-y-6">
          {/* Academic Origin Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-medium shadow-sm">
            <GraduationCap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Dept. of CS & E, ICEAS</span>
          </div>

          {/* Hero Title */}
          <div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-cinzel tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Gamified Agile Sprints With{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-500 dark:from-indigo-400 dark:via-purple-300 dark:to-amber-300">
                Zero-Latency Concurrency
              </span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl font-normal">
              Smart Quest transforms engineering workflows into collaborative RPG bounties. Eliminate stale data overwrites with database-level
              Optimistic Concurrency Control (OCC) and coordinate with your squad over instant WebSockets and peer-to-peer WebRTC video.
            </p>
          </div>

          {/* Interactive Architectural Pillars Tabs */}
          <div className="bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xl backdrop-blur-md transition-all">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                <Terminal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Core System Architecture (30 Diary Milestones)</span>
              </span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">Interactive Specs</span>
            </div>

            {/* Tab Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
              {Object.keys(INFO_TABS).map((key) => {
                const tab = INFO_TABS[key];
                const TabIcon = tab.icon;
                const isSelected = activeInfoTab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveInfoTab(key)}
                    className={`p-2 rounded-xl text-left transition-all flex flex-col gap-1 border ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-300 dark:border-indigo-500/50 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <TabIcon className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`} />
                      <span className={`text-[11px] font-bold truncate ${isSelected ? 'text-indigo-900 dark:text-white' : ''}`}>
                        {key === 'occ' ? 'OCC Guard' : key === 'websockets' ? 'WebSockets' : key === 'gamification' ? 'RPG Engine' : 'War Room'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Tab Details Box */}
            <div className="mt-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 text-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ActiveIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  {activeTabDetails.title}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${activeTabDetails.color}`}>
                  {activeTabDetails.badge}
                </span>
              </div>

              <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                {activeTabDetails.description}
              </p>

              <div className="p-2.5 rounded-xl bg-slate-900 dark:bg-black/80 text-emerald-400 font-mono text-[11px] overflow-x-auto border border-slate-800">
                <code>{activeTabDetails.code}</code>
              </div>

              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1.5 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>{activeTabDetails.stats}</span>
              </div>
            </div>
          </div>

          {/* Quick Pillars Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
              <Shield className="w-4 h-4 text-rose-500 mb-1" />
              <div className="font-bold text-slate-800 dark:text-slate-200 text-[11px]">OCC Protocol</div>
              <div className="text-[10px] text-slate-500">Atomic Claims</div>
            </div>

            <div className="p-3 bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
              <Zap className="w-4 h-4 text-amber-500 mb-1" />
              <div className="font-bold text-slate-800 dark:text-slate-200 text-[11px]">WebSockets</div>
              <div className="text-[10px] text-slate-500">&lt;10ms Persistence</div>
            </div>

            <div className="p-3 bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
              <Trophy className="w-4 h-4 text-purple-500 mb-1" />
              <div className="font-bold text-slate-800 dark:text-slate-200 text-[11px]">XP Gamification</div>
              <div className="text-[10px] text-slate-500">4 Tier Progression</div>
            </div>

            <div className="p-3 bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
              <Video className="w-4 h-4 text-indigo-500 mb-1" />
              <div className="font-bold text-slate-800 dark:text-slate-200 text-[11px]">War Room</div>
              <div className="text-[10px] text-slate-500">WebRTC Mesh Calls</div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (Cols 8-12): Sign In Form & One-Click Demo Personas */}
        <div className="lg:col-span-5">
          <div className="bg-white/95 dark:bg-[#101726]/95 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative transition-all">
            {/* Header */}
            <div className="mb-6 pb-4 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white font-cinzel">Enter the Realm</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Sign in with credentials or choose a test hero</p>
              </div>
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                <Crown className="w-4 h-4" />
              </div>
            </div>

            {error && (
              <div className="mb-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2 animate-in fade-in">
                <Shield className="w-4 h-4 shrink-0 text-rose-500 dark:text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="e.g. guildmaster@smartquest.io"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-xs shadow-xl shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 mt-2"
              >
                <span>{loading ? 'Authenticating Character...' : 'Sign In to Workspace'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick One-Click Demo Personas */}
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800/80">
              <div className="flex items-center justify-between mb-3 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>One-Click Demo Personas:</span>
                </span>
                <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-bold">
                  Instant Test Sign-In
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {DEMO_ACCOUNTS.map((acc) => {
                  const isGM = acc.role === 'Guild Master';
                  return (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={async () => {
                        await quickSwitch(acc.email);
                      }}
                      className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-700 text-left transition-all hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 group"
                    >
                      <img
                        src={acc.avatar}
                        alt={acc.name}
                        className="w-8 h-8 rounded-xl object-cover border border-slate-300 dark:border-slate-700 group-hover:scale-105 transition-transform"
                      />
                      <div className="truncate flex-1">
                        <div className="font-bold text-slate-900 dark:text-slate-200 truncate text-[11px] flex items-center gap-1">
                          <span>{acc.name}</span>
                          {isGM ? (
                            <Crown className="w-3 h-3 text-amber-500 shrink-0" />
                          ) : (
                            <Sword className="w-3 h-3 text-indigo-500 shrink-0" />
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate">
                          {acc.class.split('(')[0]}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Switch to Registration Page */}
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400">
              <span>New adventurer seeking to join? </span>
              <button
                onClick={() => setAuthPage('register')}
                className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 font-bold hover:underline"
              >
                Enlist on Registration Page
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Academic & Engineering Footer */}
      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400 relative z-10">
        <div className="flex items-center gap-2">
          <span>Smart Quest Collaboration System</span>
          <span>•</span>
          <span>Dept. of CS & E, ICEAS</span>
        </div>
        <div className="flex items-center gap-3 font-mono">
          <span>Optimistic Concurrency Control</span>
          <span>•</span>
          <span>WebSocket Event Mesh</span>
          <span>•</span>
          <span>WebRTC War Room</span>
        </div>
      </footer>
    </div>
  );
}
