import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutGrid,
  LayoutDashboard,
  BarChart3,
  Video,
  Trophy,
  PlusCircle,
  Clock,
  Zap,
  Sword,
  Scroll,
  CheckCircle2,
  Layers,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Crown,
  Shield,
  Sparkles,
  LogOut,
  X,
  Users,
  Compass,
  Check,
  Palette,
  Award,
} from 'lucide-react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';

export function AppSidebar({
  activeView,
  setActiveView,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onSelectFilter,
  activeFilter = 'ALL',
  onOpenProfile,
}) {
  const { user, logout, quickSwitch, isDevMode, toggleDevMode } = useAuth();
  const { quests, onlineUsers, soundEnabled, toggleSound, projectId } = useQuest();

  const [personaModalOpen, setPersonaModalOpen] = useState(false);
  const personaRef = useRef(null);

  const isGM = user?.role === 'Guild Master';

  // Real data calculations for badge counts
  const totalQuests = quests.length;
  const availableQuests = quests.filter((q) => q.status === 'Available').length;
  const inProgressQuests = quests.filter((q) => q.status === 'In Progress').length;
  const underReviewQuests = quests.filter((q) => q.status === 'Under Review').length;
  const completedQuests = quests.filter((q) => q.status === 'Completed').length;

  // Keyboard shortcut: '[' to toggle sidebar collapse
  useEffect(() => {
    function handleKeyDown(e) {
      const isInput = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
      if (e.key === '[' && !isInput && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        onToggleCollapse();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onToggleCollapse]);

  // Click outside to close persona switcher in sidebar
  useEffect(() => {
    function handleClickOutside(e) {
      if (personaRef.current && !personaRef.current.contains(e.target)) {
        setPersonaModalOpen(false);
      }
    }
    if (personaModalOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [personaModalOpen]);

  const handleNav = (view, filter = null) => {
    setActiveView(view);
    if (filter && onSelectFilter) {
      onSelectFilter(filter);
    }
    if (mobileOpen && onCloseMobile) {
      onCloseMobile();
    }
  };

  // Nav Item Component
  const NavItem = ({
    icon: Icon,
    label,
    badge,
    badgeColor = 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
    isActive,
    onClick,
    specialPulse = false,
    tooltip,
  }) => {
    return (
      <button
        onClick={onClick}
        title={isCollapsed ? tooltip || label : undefined}
        className={`w-full group relative flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium text-xs transition-all duration-150 ${
          isActive
            ? 'bg-slate-100 text-slate-900 dark:bg-[#151B28] dark:text-white font-semibold shadow-xs border border-slate-200/90 dark:border-slate-700/80'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
        } ${isCollapsed ? 'justify-center px-0' : ''}`}
      >
        <div className="relative shrink-0 flex items-center justify-center">
          <Icon className={`w-4 h-4 transition-transform group-hover:scale-105 ${isActive ? 'text-indigo-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'}`} />
          {specialPulse && (
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500 animate-ping" />
          )}
        </div>

        {!isCollapsed && (
          <div className="flex-1 flex items-center justify-between min-w-0">
            <span className="truncate">{label}</span>
            {badge !== undefined && badge !== null && (
              <span
                className={`ml-2 px-1.5 py-0.2 rounded font-mono text-[9px] font-semibold transition-colors ${
                  isActive ? 'bg-indigo-100 dark:bg-white/15 text-indigo-700 dark:text-white' : badgeColor
                }`}
              >
                {badge}
              </span>
            )}
          </div>
        )}

        {/* Hover Tooltip when collapsed */}
        {isCollapsed && (
          <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white text-[11px] rounded-lg shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 border border-slate-800 font-semibold flex items-center gap-1.5">
            <span>{label}</span>
            {badge !== undefined && (
              <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300 font-mono text-[9px]">
                {badge}
              </span>
            )}
          </div>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0A0D14] text-slate-800 dark:text-slate-200 select-none">
      {/* 1. Header: Workspace / Project Selector */}
      <div className="p-3 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
        <div
          onClick={() => handleNav('board')}
          className={`flex items-center gap-2.5 cursor-pointer min-w-0 ${isCollapsed ? 'justify-center w-full' : ''}`}
          title="Return to Quest Board"
        >
          <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-[#121826] border border-slate-700/80 dark:border-slate-700/90 flex items-center justify-center shadow-xs shrink-0 group-hover:border-amber-500/50 transition-colors">
            <Sword className="w-3.5 h-3.5 text-amber-400 rotate-45" />
          </div>

          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-cinzel font-bold text-sm tracking-wide text-slate-900 dark:text-slate-100 truncate">
                  SMART QUEST
                </span>
                <span className="px-1.5 py-0.2 text-[8px] font-semibold font-mono rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                  v2.0
                </span>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate flex items-center gap-1">
                <Compass className="w-2.5 h-2.5 text-indigo-500" />
                <span>Mythic Sprint</span>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Collapse / Expand Toggle Button */}
        {!mobileOpen && (
          <button
            onClick={onToggleCollapse}
            className={`hidden lg:flex p-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-500 dark:text-slate-400 transition-colors ${
              isCollapsed ? 'hidden' : ''
            }`}
            title="Collapse sidebar ([)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        {/* Mobile Close Button */}
        {mobileOpen && (
          <button
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800 text-slate-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 2. Scrollable Body: Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
        {/* Quick Action: Forge Quest (Guild Master) */}
        {isGM && !isCollapsed && (
          <button
            onClick={() => handleNav('quest-creator')}
            className="w-full px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            <span>Forge New Quest</span>
          </button>
        )}

        {/* Group: Core Views */}
        <div className="space-y-1">
          {!isCollapsed && (
            <div className="px-2.5 pb-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Workspaces
            </div>
          )}

          <NavItem
            icon={LayoutDashboard}
            label="Guild Dashboard"
            badge="v2.0"
            badgeColor="bg-amber-500/15 text-amber-700 dark:text-amber-400 font-bold"
            isActive={activeView === 'dashboard'}
            onClick={() => handleNav('dashboard')}
            tooltip="Guild Executive Dashboard"
          />

          <NavItem
            icon={LayoutGrid}
            label="Quest Board"
            badge={totalQuests}
            badgeColor="bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300"
            isActive={activeView === 'board' && activeFilter === 'ALL'}
            onClick={() => handleNav('board', 'ALL')}
            tooltip="Kanban Quest Board"
          />

          <NavItem
            icon={Shield}
            label="Adventurer Profile"
            isActive={activeView === 'profile'}
            onClick={() => (onOpenProfile ? onOpenProfile() : handleNav('profile'))}
            tooltip="Personal Adventurer Profile"
          />

          <NavItem
            icon={BarChart3}
            label="Velocity Analytics"
            badge="LIVE"
            badgeColor="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-mono"
            isActive={activeView === 'analytics'}
            onClick={() => handleNav('analytics')}
            tooltip="Telemetry & Velocity Analytics"
          />

          <NavItem
            icon={Video}
            label="War Room Call"
            specialPulse={true}
            isActive={activeView === 'war-room'}
            onClick={() => handleNav('war-room')}
            tooltip="Live WebRTC Video Meeting"
          />

          <NavItem
            icon={Trophy}
            label="Leaderboard & XP"
            isActive={activeView === 'leaderboard-profile'}
            onClick={() => handleNav('leaderboard-profile')}
            tooltip="Leaderboard & Character Records"
          />

          <NavItem
            icon={Award}
            label="Hall of Honors"
            badge="Codex"
            badgeColor="bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-bold"
            isActive={activeView === 'achievements'}
            onClick={() => handleNav('achievements')}
            tooltip="Guild Honors & Achievement Codex"
          />
        </div>

        {/* Group: Guild Master Hub (Role-Restricted) */}
        {isGM && (
          <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800/80">
            {!isCollapsed && (
              <div className="px-2.5 pb-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center justify-between">
                <span>GM Control Hub</span>
                <Crown className="w-3 h-3 text-amber-500" />
              </div>
            )}

            <NavItem
              icon={PlusCircle}
              label="Quest Creator"
              isActive={activeView === 'quest-creator'}
              onClick={() => handleNav('quest-creator')}
              tooltip="Forge Assignments"
            />

            <NavItem
              icon={Clock}
              label="Review Queue"
              badge={underReviewQuests > 0 ? `${underReviewQuests} pending` : null}
              badgeColor="bg-rose-500 text-white animate-pulse"
              isActive={activeView === 'review-queue'}
              onClick={() => handleNav('review-queue')}
              tooltip="Inspect Deliverables"
            />
          </div>
        )}

        {/* Group: Quick Bounty Filters (Syncs with Quest Board) */}
        <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          {!isCollapsed && (
            <div className="px-2.5 pb-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Bounty Filters</span>
              <Layers className="w-3 h-3" />
            </div>
          )}

          <NavItem
            icon={Scroll}
            label="Available Bounties"
            badge={availableQuests}
            badgeColor="bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300"
            isActive={activeView === 'board' && activeFilter === 'Available'}
            onClick={() => handleNav('board', 'Available')}
            tooltip="Filter: Available Bounties"
          />

          <NavItem
            icon={Sword}
            label="In Progress"
            badge={inProgressQuests}
            badgeColor="bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"
            isActive={activeView === 'board' && activeFilter === 'In Progress'}
            onClick={() => handleNav('board', 'In Progress')}
            tooltip="Filter: Active Coding Tasks"
          />

          <NavItem
            icon={Clock}
            label="Under Review"
            badge={underReviewQuests}
            badgeColor="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400"
            isActive={activeView === 'board' && activeFilter === 'Under Review'}
            onClick={() => handleNav('board', 'Under Review')}
            tooltip="Filter: Awaiting GM Approval"
          />

          <NavItem
            icon={CheckCircle2}
            label="Completed Quests"
            badge={completedQuests}
            badgeColor="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"
            isActive={activeView === 'board' && activeFilter === 'Completed'}
            onClick={() => handleNav('board', 'Completed')}
            tooltip="Filter: Honoured & Bestowed"
          />
        </div>

        {/* Group: Developer & Diagnostics */}
        <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          {!isCollapsed && (
            <div className="px-2.5 pb-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Diagnostics
            </div>
          )}

          <NavItem
            icon={Zap}
            label="Concurrency Lab"
            isActive={activeView === 'concurrency-lab'}
            onClick={() => handleNav('concurrency-lab')}
            tooltip="OCC Race Condition Benchmark"
          />

          <NavItem
            icon={Palette}
            label="Design System"
            badge="v2.0"
            badgeColor="bg-amber-500/15 text-amber-700 dark:text-amber-400 font-bold"
            isActive={activeView === 'design-system'}
            onClick={() => handleNav('design-system')}
            tooltip="Design System & UI Library"
          />

          {/* Procedural Audio SFX Toggle */}
          <button
            onClick={toggleSound}
            title={soundEnabled ? 'Mute Procedural Web Audio SFX' : 'Enable Procedural Audio SFX'}
            className={`w-full group flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-all ${
              isCollapsed ? 'justify-center px-0' : 'justify-between'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="shrink-0">
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
              </div>
              {!isCollapsed && <span className="truncate">Procedural SFX</span>}
            </div>

            {!isCollapsed && (
              <span
                className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${
                  soundEnabled
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {soundEnabled ? 'ON' : 'OFF'}
              </span>
            )}
          </button>
        </div>

        {/* Group: Live Party Presence */}
        {!isCollapsed && onlineUsers && onlineUsers.length > 0 && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
            <div className="px-2.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Guild Party Online</span>
              <span className="flex items-center gap-1 font-mono text-[9px] text-emerald-500">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {onlineUsers.length}
              </span>
            </div>

            <div className="space-y-1.5 px-1 max-h-28 overflow-y-auto">
              {onlineUsers.slice(0, 4).map((u) => (
                <div
                  key={u.id || u.name}
                  onClick={() => onOpenProfile && onOpenProfile(u.id || u.userId)}
                  className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60 text-xs cursor-pointer hover:border-indigo-400/50 transition-colors"
                  title={`View ${u.name}'s Adventurer Profile`}
                >
                  <div className="relative">
                    <img
                      src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.name}`}
                      alt={u.name}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-1 ring-white dark:ring-slate-900" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {u.name}
                    </div>
                    <div className="text-[9px] text-slate-400 truncate">{u.rpgClass || u.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. Footer: User Character Profile Card */}
      <div className="p-2.5 border-t border-slate-200 dark:border-slate-800/80 shrink-0 bg-slate-50/70 dark:bg-[#0B0F19]">
        {user ? (
          <div ref={personaRef} className="relative">
            <div
              onClick={() => (onOpenProfile ? onOpenProfile() : handleNav('profile'))}
              className={`p-2 rounded-xl border border-slate-200 dark:border-slate-800/80 hover:border-indigo-400 dark:hover:border-indigo-500/50 bg-white dark:bg-[#101726] transition-all cursor-pointer group shadow-xs ${
                isCollapsed ? 'flex justify-center p-1.5' : ''
              }`}
              title="Click to view your Adventurer Profile"
            >
              <div className="flex items-center gap-2.5">
                <div className="relative shrink-0">
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.name}`}
                    alt={user.name}
                    className={`w-8 h-8 rounded-xl object-cover border-2 shadow-xs ${
                      isGM ? 'border-amber-400' : 'border-indigo-500'
                    }`}
                  />
                  <span className="absolute -bottom-1 -right-1 text-[8px] font-bold px-1 rounded bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-amber-600 dark:text-amber-300 font-mono">
                    {user.level || 1}
                  </span>
                </div>

                {!isCollapsed && (
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                        {user.name}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className={`px-1.5 py-0.2 rounded text-[8px] font-bold shrink-0 ${
                            isGM
                              ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300'
                              : 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                          }`}
                        >
                          {isGM ? 'GM' : 'ADV'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPersonaModalOpen(!personaModalOpen);
                          }}
                          className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-purple-500 transition-colors"
                          title="Switch Demo Persona"
                        >
                          <Sparkles className="w-3 h-3 text-purple-400" />
                        </button>
                      </div>
                    </div>

                    {/* XP mini-bar */}
                    <div className="mt-1 flex items-center gap-1.5">
                      <div className="flex-1 bg-slate-200 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-500 h-full rounded-full"
                          style={{ width: `${Math.min(((user.xp || 0) % 500) / 5, 100)}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                        {user.xp || 0} XP
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Persona Quick-Switch Popover */}
            {personaModalOpen && (
              <div
                className={`absolute bottom-full mb-2 bg-white dark:bg-[#101726] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 ${
                  isCollapsed ? 'left-full ml-2 w-64' : 'left-0 right-0'
                }`}
              >
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                      Persona Sandbox
                    </span>
                  </div>
                  <button
                    onClick={() => setPersonaModalOpen(false)}
                    className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Direct Link to Adventurer Profile */}
                <button
                  onClick={() => {
                    setPersonaModalOpen(false);
                    if (onOpenProfile) onOpenProfile();
                    else handleNav('profile');
                  }}
                  className="w-full py-1.5 px-2 mb-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-indigo-200 dark:border-indigo-500/20"
                >
                  <Shield className="w-3.5 h-3.5 text-indigo-500" />
                  <span>View Adventurer Profile</span>
                </button>

                <div className="space-y-1 mb-2 max-h-40 overflow-y-auto">
                  {DEMO_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.email}
                      onClick={async () => {
                        await quickSwitch(acc.email);
                        setPersonaModalOpen(false);
                      }}
                      className={`w-full flex items-center gap-2 p-1.5 rounded-xl text-left text-xs transition-colors ${
                        user?.email === acc.email
                          ? 'bg-indigo-50 dark:bg-indigo-600/20 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-500/30'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <img src={acc.avatar} alt={acc.name} className="w-5 h-5 rounded-full object-cover" />
                      <div className="flex-1 truncate">
                        <div className="truncate font-medium text-[11px]">{acc.name}</div>
                        <div className="text-[9px] text-slate-400 truncate">{acc.role}</div>
                      </div>
                      {acc.role === 'Guild Master' ? (
                        <Crown className="w-3 h-3 text-amber-500 shrink-0" />
                      ) : (
                        <Sword className="w-3 h-3 text-indigo-500 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setPersonaModalOpen(false);
                      logout();
                    }}
                    className="w-full py-1.5 px-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}

        {/* Expand button at bottom when collapsed */}
        {isCollapsed && (
          <button
            onClick={onToggleCollapse}
            className="w-full mt-2 p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 flex items-center justify-center transition-colors"
            title="Expand sidebar ([)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ease-in-out shrink-0 relative z-30 ${
          isCollapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* 2. Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={onCloseMobile}
          />
          {/* Off-canvas sidebar */}
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl animate-in slide-in-from-left duration-250 z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
