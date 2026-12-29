import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Crown,
  Sword,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
  ChevronDown,
  LogOut,
  LayoutGrid,
  LayoutDashboard,
  PlusCircle,
  Clock,
  Activity,
  Video,
  MessageSquare,
  Sun,
  Moon,
  Menu,
  X,
  Check,
  BarChart3,
  Compass,
  Palette,
  Award,
} from 'lucide-react';
import { NotificationCenter } from './NotificationCenter';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';
import { useTheme } from '../context/ThemeContext';

export function Navbar({
  activeView,
  setActiveView,
  activityFeedOpen,
  onToggleFeed,
  chatOpen,
  onToggleChat,
  onSelectQuest,
  sidebarCollapsed,
  onToggleSidebar,
  onOpenMobileSidebar,
  onOpenProfile,
}) {
  const { user, logout, quickSwitch, isDevMode, toggleDevMode } = useAuth();
  const { soundEnabled, toggleSound, quests, feed } = useQuest();
  const { theme, toggleTheme, isDark } = useTheme();

  // Dropdown states
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [gmDropdownOpen, setGmDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isGM = user?.role === 'Guild Master';

  // Count quests in review for the Guild Master notification badge
  const pendingReviewsCount = quests.filter((q) => q.status === 'Under Review').length;

  // Distinct refs for closing dropdowns on outside click
  const gmDropdownRef = useRef(null);
  const moreDropdownRef = useRef(null);
  const personaRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (gmDropdownRef.current && !gmDropdownRef.current.contains(event.target)) {
        setGmDropdownOpen(false);
      }
      if (moreDropdownRef.current && !moreDropdownRef.current.contains(event.target)) {
        setMoreDropdownOpen(false);
      }
      if (personaRef.current && !personaRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setGmDropdownOpen(false);
        setMoreDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNavClick = (view) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    setGmDropdownOpen(false);
    setMoreDropdownOpen(false);
    setDropdownOpen(false);
  };

  const isMoreActive =
    activeView === 'concurrency-lab' ||
    activeView === 'design-system' ||
    activeView === 'achievements';
  const isGMActive = activeView === 'quest-creator' || activeView === 'review-queue';

  const VIEW_TITLES = {
    dashboard: 'Guild Dashboard',
    board: 'Quest Board',
    profile: 'Adventurer Profile',
    achievements: 'Hall of Achievements',
    analytics: 'Guild Analytics',
    'war-room': 'Live War Room',
    'leaderboard-profile': 'Leaderboard & Roster',
    'quest-creator': 'Forge Quest',
    'review-queue': 'Review Queue',
    'concurrency-lab': 'Concurrency Lab',
    'design-system': 'Design System',
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0A0D14]/95 border-b border-slate-200/80 dark:border-slate-800/80 backdrop-blur-md transition-colors duration-200 select-none">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 h-14 sm:h-16 flex items-center justify-between gap-3">
        {/* ============================================================ */}
        {/* BRAND & SIDEBAR TOGGLE */}
        {/* ============================================================ */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Mobile Menu Hamburger */}
          <button
            onClick={onOpenMobileSidebar || (() => setMobileMenuOpen(true))}
            className="lg:hidden p-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
            title="Open sidebar navigation menu"
          >
            <Menu className="w-4 h-4" />
          </button>

          {/* Desktop Sidebar Rail Collapse Toggle */}
          <button
            onClick={onToggleSidebar}
            className="hidden lg:flex p-2 rounded-lg bg-slate-100/70 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors shadow-xs"
            title={sidebarCollapsed ? 'Expand Sidebar ([)' : 'Collapse Sidebar ([)'}
          >
            <Menu className="w-4 h-4" />
          </button>

          {/* Brand Logo - Refined Guild Sigil */}
          <div
            onClick={() => handleNavClick('board')}
            className="flex items-center gap-2.5 cursor-pointer group shrink-0"
            title="Return to Quest Board"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-[#121826] border border-slate-700/80 dark:border-slate-700/90 flex items-center justify-center shadow-xs group-hover:border-amber-500/50 transition-colors">
              <Sword className="w-3.5 h-3.5 text-amber-400 rotate-45" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-cinzel font-bold text-sm sm:text-base tracking-wider text-slate-900 dark:text-slate-100">
                  SMART QUEST
                </span>
                <span className="font-mono text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-300">
                  v2.0
                </span>
              </div>
            </div>
          </div>

          {/* View Breadcrumb */}
          <div className="hidden sm:flex items-center gap-1.5 pl-2.5 border-l border-slate-200/80 dark:border-slate-800 text-xs">
            <span className="text-slate-400 font-medium">Workspace /</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {VIEW_TITLES[activeView] || 'Dashboard'}
            </span>
          </div>
        </div>

        {/* ============================================================ */}
        {/* DESKTOP PRIMARY NAVIGATION (Linear / Notion Style) */}
        {/* ============================================================ */}
        <nav className="hidden lg:flex items-center gap-0.5 bg-slate-100/70 dark:bg-[#0E131F]/80 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800/80 text-xs shadow-xs">
          {/* 0. Executive Dashboard */}
          <button
            onClick={() => handleNavClick('dashboard')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all duration-150 ${
              activeView === 'dashboard'
                ? 'bg-white dark:bg-[#151B28] text-slate-900 dark:text-white font-semibold shadow-xs border border-slate-200/90 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            <span>Dashboard</span>
          </button>

          {/* 1. Quest Board */}
          <button
            onClick={() => handleNavClick('board')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all duration-150 ${
              activeView === 'board'
                ? 'bg-white dark:bg-[#151B28] text-slate-900 dark:text-white font-semibold shadow-xs border border-slate-200/90 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            <span>Quest Board</span>
          </button>

          {/* 2. Adventurer Profile */}
          <button
            onClick={() => (onOpenProfile ? onOpenProfile() : handleNavClick('profile'))}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all duration-150 ${
              activeView === 'profile'
                ? 'bg-white dark:bg-[#151B28] text-slate-900 dark:text-white font-semibold shadow-xs border border-slate-200/90 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            <span>Profile</span>
          </button>

          {/* 3. Guild Analytics Dashboard */}
          <button
            onClick={() => handleNavClick('analytics')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all duration-150 ${
              activeView === 'analytics'
                ? 'bg-white dark:bg-[#151B28] text-slate-900 dark:text-white font-semibold shadow-xs border border-slate-200/90 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
            }`}
            title="Guild Velocity & Real Quest Analytics"
          >
            <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Guild Analytics</span>
          </button>

          {/* 4. War Room */}
          <button
            onClick={() => handleNavClick('war-room')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all duration-150 ${
              activeView === 'war-room'
                ? 'bg-rose-500/10 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 font-semibold shadow-xs'
                : 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30'
            }`}
            title="Join Live WebRTC Video War Room"
          >
            <Video className="w-3.5 h-3.5" />
            <span>War Room</span>
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
          </button>

          {/* 5. Leaderboard */}
          <button
            onClick={() => handleNavClick('leaderboard-profile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all duration-150 ${
              activeView === 'leaderboard-profile'
                ? 'bg-white dark:bg-[#151B28] text-slate-900 dark:text-white font-semibold shadow-xs border border-slate-200/90 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
            <span>Leaderboard</span>
          </button>

          {/* 5. Guild Master Portal Dropdown (Role-Restricted) */}
          {isGM && (
            <div ref={gmDropdownRef} className="relative">
              <button
                onClick={() => {
                  setGmDropdownOpen(!gmDropdownOpen);
                  setMoreDropdownOpen(false);
                  setDropdownOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all duration-150 ${
                  isGMActive
                    ? 'bg-amber-500/15 border border-amber-500/30 text-amber-900 dark:text-amber-300 font-semibold shadow-xs'
                    : 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                }`}
              >
                <Crown className={`w-3.5 h-3.5 ${isGMActive ? 'text-amber-600 dark:text-amber-300' : 'text-amber-500'}`} />
                <span>GM Portal</span>
                {pendingReviewsCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-rose-500 text-white font-mono text-[9px] flex items-center justify-center font-bold">
                    {pendingReviewsCount}
                  </span>
                )}
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {gmDropdownOpen && (
                <div className="absolute left-0 mt-2 w-56 bg-white dark:bg-[#0F1420] border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-1.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                    <span>Role-Restricted Hub</span>
                    <Crown className="w-3 h-3 text-amber-500" />
                  </div>

                  <button
                    onClick={() => handleNavClick('quest-creator')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors mt-1 ${
                      activeView === 'quest-creator'
                        ? 'bg-amber-500/10 text-amber-800 dark:text-amber-300 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <PlusCircle className="w-4 h-4 text-amber-500" />
                    <div>
                      <div className="font-medium">Quest Creator Panel</div>
                      <div className="text-[10px] text-slate-500">Forge new assignments</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleNavClick('review-queue')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                      activeView === 'review-queue'
                        ? 'bg-amber-500/10 text-amber-800 dark:text-amber-300 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-amber-500" />
                      <div>
                        <div className="font-medium">Review Queue</div>
                        <div className="text-[10px] text-slate-500">Inspect deliverables & award XP</div>
                      </div>
                    </div>
                    {pendingReviewsCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white font-mono text-[9px] font-bold">
                        {pendingReviewsCount}
                      </span>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 6. "More" Dropdown Menu */}
          <div ref={moreDropdownRef} className="relative">
            <button
              onClick={() => {
                setMoreDropdownOpen(!moreDropdownOpen);
                setGmDropdownOpen(false);
                setDropdownOpen(false);
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-medium transition-all duration-150 ${
                isMoreActive
                  ? 'bg-white dark:bg-[#151B28] text-slate-900 dark:text-white font-semibold shadow-xs border border-slate-200/90 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
              }`}
              title="More tools & test suites"
            >
              <span>More</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {moreDropdownOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#0F1420] border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800/80">
                  Developer & Audio Tools
                </div>

                {/* Hall of Achievements */}
                <button
                  onClick={() => handleNavClick('achievements')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors mt-1 ${
                    activeView === 'achievements'
                      ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="p-1 rounded bg-amber-500/10 text-amber-500">
                    <Award className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-medium">Achievements & Honors</div>
                    <div className="text-[10px] text-slate-500">Trophies, codex & XP bonuses</div>
                  </div>
                </button>

                {/* Concurrency Lab */}
                <button
                  onClick={() => handleNavClick('concurrency-lab')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                    activeView === 'concurrency-lab'
                      ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="p-1 rounded bg-amber-500/10 text-amber-500">
                    <Zap className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-medium">Concurrency Lab</div>
                    <div className="text-[10px] text-slate-500">Simulate OCC collisions & latency</div>
                  </div>
                </button>

                {/* Design System Spec & Components */}
                <button
                  onClick={() => handleNavClick('design-system')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                    activeView === 'design-system'
                      ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="p-1 rounded bg-indigo-500/10 text-indigo-500">
                    <Palette className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-medium flex items-center gap-1.5">
                      <span>Design System</span>
                      <span className="px-1.5 py-0.2 rounded text-[8px] font-mono font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300">
                        v2.0
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500">Tokens, components & UI guide</div>
                  </div>
                </button>

                {/* Procedural Sound FX Toggle */}
                <button
                  onClick={() => {
                    toggleSound();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1 rounded bg-emerald-500/10 text-emerald-500">
                      {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
                    </div>
                    <div>
                      <div className="font-medium">Procedural SFX</div>
                      <div className="text-[10px] text-slate-500">Web Audio synthesis</div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                      soundEnabled
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {soundEnabled ? 'ON' : 'MUTED'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* ============================================================ */}
        {/* RIGHT CONTROLS: Drawers, Persona & User Profile */}
        {/* ============================================================ */}
        <div className="flex items-center gap-2">
          {/* Collaboration Segment (Chat & Feed Toggles) */}
          <div className="flex items-center bg-slate-100/70 dark:bg-[#0E131F]/80 p-0.5 rounded-lg border border-slate-200/80 dark:border-slate-800/80">
            {/* Live Chat Drawer Toggle Button */}
            <button
              onClick={onToggleChat}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                chatOpen
                  ? 'bg-white dark:bg-[#151B28] text-slate-900 dark:text-white font-semibold shadow-xs border border-slate-200/90 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title="Toggle Live Team Chat Drawer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
              <span className="hidden sm:inline">Chat</span>
            </button>

            {/* Live Activity Feed Side Drawer Toggle */}
            <button
              onClick={onToggleFeed}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                activityFeedOpen
                  ? 'bg-white dark:bg-[#151B28] text-slate-900 dark:text-white font-semibold shadow-xs border border-slate-200/90 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title="Toggle Live Activity Feed Drawer"
            >
              <Activity className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span className="hidden sm:inline">Feed</span>
              <span
                className={`px-1.5 py-0.2 rounded font-mono text-[9px] font-semibold ${
                  activityFeedOpen
                    ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {feed.length}
              </span>
            </button>
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-lg border bg-slate-100/70 dark:bg-[#0E131F]/80 border-slate-200/80 dark:border-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-all shadow-xs"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          {/* Real-time Notification Center */}
          <NotificationCenter onSelectQuest={onSelectQuest} />

          {/* Verified Role Badge & Secure Dev Persona Switcher */}
          <div ref={personaRef} className="relative hidden sm:block">
            <button
              onClick={() => {
                setDropdownOpen(!dropdownOpen);
                setMoreDropdownOpen(false);
                setGmDropdownOpen(false);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all shadow-xs ${
                isGM
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                  : 'border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
              }`}
              title={isDevMode ? 'Role badge & Dev test personas' : 'Verified role status'}
            >
              {isGM ? (
                <Crown className="w-3.5 h-3.5 text-amber-500" />
              ) : (
                <Sword className="w-3.5 h-3.5 text-indigo-500" />
              )}
              <span>{isGM ? 'Guild Master' : 'Adventurer'}</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#0F1420] border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-xl p-3 z-50 animate-in fade-in zoom-in-95">
                {/* Active Role Status & Security Verification */}
                <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Current Privileges
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold font-mono ${
                        isGM
                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25'
                          : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25'
                      }`}
                    >
                      {isGM ? 'Guild Master' : 'Adventurer'}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {user?.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {user?.rpgClass || 'Adventurer'}
                  </div>

                  {/* Role security notice */}
                  {!isGM && (
                    <div className="mt-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-[10px] text-slate-600 dark:text-slate-400 leading-tight flex items-start gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                      <span>
                        Role Elevation Locked: Normal users cannot grant themselves Guild Master privileges from the UI.
                      </span>
                    </div>
                  )}
                </div>

                {/* Development & Demo Testing Personas Section */}
                {isDevMode ? (
                  <div className="mt-2.5">
                    <div className="flex items-center justify-between px-1 mb-1.5">
                      <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-1 font-mono">
                        <Sparkles className="w-3 h-3 text-purple-500" />
                        Demo Mode Personas
                      </span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-700 dark:text-purple-300 font-mono font-bold border border-purple-500/20">
                        DEV ONLY
                      </span>
                    </div>

                    <div className="space-y-1">
                      {DEMO_ACCOUNTS.map((acc) => (
                        <button
                          key={acc.email}
                          onClick={async () => {
                            await quickSwitch(acc.email);
                            setDropdownOpen(false);
                          }}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors ${
                            user?.email === acc.email
                              ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <img
                            src={acc.avatar}
                            alt={acc.name}
                            className="w-6 h-6 rounded-md object-cover border border-slate-200 dark:border-slate-700"
                          />
                          <div className="flex-1 truncate">
                            <div className="font-medium truncate text-xs">{acc.name}</div>
                            <div className="text-[10px] text-slate-500 truncate">{acc.class}</div>
                          </div>
                          {acc.role === 'Guild Master' ? (
                            <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          ) : (
                            <Sword className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Toggle Dev Mode Sandbox */}
                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] px-1 text-slate-500">
                      <span>Dev Sandbox Switcher</span>
                      <button
                        onClick={toggleDevMode}
                        className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                      >
                        Hide Dev Mode
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] px-1 text-slate-500">
                    <span className="text-[10px]">Standard Mode Active</span>
                    <button
                      onClick={toggleDevMode}
                      className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                    >
                      Enable Dev Sandbox
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Character Pill */}
          {user ? (
            <div
              onClick={() => (onOpenProfile ? onOpenProfile() : handleNavClick('profile'))}
              className="flex items-center gap-2 pl-1 cursor-pointer group"
              title="Click to view Adventurer Profile"
            >
              <div className="relative">
                <img
                  src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.name}`}
                  alt={user.name}
                  className={`w-8 h-8 rounded-lg object-cover border shadow-xs transition-colors ${
                    isGM ? 'border-amber-400/80 dark:border-amber-400/60' : 'border-indigo-500/80 dark:border-indigo-400/60'
                  }`}
                />
                <span className="absolute -bottom-1 -right-1 text-[8px] font-mono font-bold px-1 rounded bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-amber-700 dark:text-amber-300">
                  {user.level || 1}
                </span>
              </div>

              <div className="hidden 2xl:block text-left">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors truncate max-w-[90px]">
                    {user.name}
                  </span>
                  {isGM ? (
                    <span className="px-1.5 py-0.5 rounded font-mono text-[9px] font-semibold bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/25">
                      GM
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded font-mono text-[9px] font-semibold bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25">
                      ADV
                    </span>
                  )}
                </div>
                <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  {user.xp || 0} XP
                </div>
              </div>
            </div>
          ) : null}

          {/* Log Out */}
          {user && (
            <button
              onClick={logout}
              title="Sign Out"
              className="p-2 rounded-lg bg-slate-100/70 dark:bg-[#0E131F]/80 border border-slate-200/80 dark:border-slate-800 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors shadow-xs"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* ============================================================ */}
      {/* MOBILE COLLAPSIBLE NAVIGATION DRAWER (Screens < lg) */}
      {/* ============================================================ */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200/80 dark:border-slate-800 bg-white/98 dark:bg-[#0A0D14]/98 backdrop-blur-xl px-4 py-4 space-y-4 shadow-2xl animate-in slide-in-from-top-2 duration-200">
          <div className="space-y-1">
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 pb-1">
              Main Workspaces
            </div>

            <button
              onClick={() => handleNavClick('dashboard')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeView === 'dashboard'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4 text-indigo-500" />
                <span>Guild Dashboard</span>
              </div>
              {activeView === 'dashboard' && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold">
                  ACTIVE
                </span>
              )}
            </button>

            <button
              onClick={() => handleNavClick('board')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeView === 'board'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LayoutGrid className="w-4 h-4 text-indigo-500" />
                <span>Quest Board (Kanban)</span>
              </div>
              {activeView === 'board' && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-700 dark:text-indigo-300">
                  ACTIVE
                </span>
              )}
            </button>

            <button
              onClick={() => handleNavClick('war-room')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeView === 'war-room'
                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 font-semibold'
                  : 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Video className="w-4 h-4" />
                <span>War Room (Video Call)</span>
              </div>
              <span className="flex items-center gap-1 text-[10px] text-rose-500 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
                LIVE
              </span>
            </button>

            <button
              onClick={() => handleNavClick('leaderboard-profile')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeView === 'leaderboard-profile'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>Leaderboard & Roster</span>
              </div>
            </button>

            <button
              onClick={() => handleNavClick('analytics')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeView === 'analytics'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <BarChart3 className="w-4 h-4 text-indigo-400" />
                <span>Velocity Analytics</span>
              </div>
            </button>

            <button
              onClick={() => handleNavClick('achievements')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeView === 'achievements'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Achievements & Honors</span>
              </div>
            </button>

            <button
              onClick={() => handleNavClick('design-system')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeView === 'design-system'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Palette className="w-4 h-4 text-indigo-500" />
                <span>Design System Showcase</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 font-semibold">
                v2.0
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
