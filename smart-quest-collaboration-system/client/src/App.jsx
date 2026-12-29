import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { QuestProvider, useQuest } from './context/QuestContext';

// Navigation & Layout
import { Navbar } from './components/Navbar';
import { AppSidebar } from './components/AppSidebar';
import { PresenceBar } from './components/PresenceBar';
import { CollisionBanner } from './components/CollisionBanner';
import { CollaborationSidebar } from './components/CollaborationSidebar';

// Dedicated Views
import { LoginPage } from './views/LoginPage';
import { RegisterPage } from './views/RegisterPage';
import { QuestBoard } from './components/QuestBoard';
import { QuestCreatorView } from './views/QuestCreatorView';
import { ReviewQueueView } from './views/ReviewQueueView';
import { LeaderboardProfileView } from './views/LeaderboardProfileView';
import { AdventurerProfileView } from './views/AdventurerProfileView';
import { ConcurrencyLabView } from './views/ConcurrencyLabView';
import { WarRoomView } from './views/WarRoomView';
import { AnalyticsView } from './views/AnalyticsView';
import { DesignSystemView } from './views/DesignSystemView';
import { DashboardView } from './views/DashboardView';
import { AchievementsView } from './views/AchievementsView';
import { AchievementUnlockBanner } from './components/AchievementUnlockBanner';

// Interactive Action Modals & Drawers
import { QuestDetailsDrawer } from './components/modals/QuestDetailsDrawer';
import { QuestSubmitModal } from './components/modals/QuestSubmitModal';
import { QuestReviewModal } from './components/modals/QuestReviewModal';
import { EditQuestModal } from './components/modals/EditQuestModal';
import { ConflictModal } from './components/modals/ConflictModal';
import { LevelUpModal } from './components/modals/LevelUpModal';

function MainApp() {
  const { user, token, authPage, loading } = useAuth();
  const { quests } = useQuest();

  // Active View Navigation State:
  // 'dashboard' | 'board' | 'profile' | 'leaderboard-profile' | 'quest-creator' | 'review-queue' | 'concurrency-lab' | 'war-room' | 'analytics' | 'design-system'
  const [activeView, setActiveView] = useState('dashboard');
  const [profileTargetUserId, setProfileTargetUserId] = useState(null);

  const handleOpenProfile = (userId = null) => {
    setProfileTargetUserId(userId);
    setActiveView('profile');
  };
  
  // Left AppSidebar State (collapsible rail on desktop, drawer on mobile)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() =>
    typeof window !== 'undefined'
      ? localStorage.getItem('smartquest_left_sidebar_collapsed') === 'true'
      : false
  );
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('ALL');

  const handleToggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('smartquest_left_sidebar_collapsed', String(next));
      } catch (e) {}
      return next;
    });
  };

  // Docked Collaboration Sidebar State (Activity Feed & Team Chat on right)
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1280 : false
  );
  const [sidebarTab, setSidebarTab] = useState('both'); // 'both' | 'feed' | 'chat'

  const handleToggleFeed = () => {
    if (sidebarOpen && sidebarTab === 'feed') {
      setSidebarOpen(false);
    } else {
      setSidebarTab('feed');
      setSidebarOpen(true);
    }
  };

  const handleToggleChat = () => {
    if (sidebarOpen && sidebarTab === 'chat') {
      setSidebarOpen(false);
    } else {
      setSidebarTab('chat');
      setSidebarOpen(true);
    }
  };

  // Modal Targets for direct board card interactions
  const [detailsQuestTarget, setDetailsQuestTarget] = useState(null);
  const [submitQuestTarget, setSubmitQuestTarget] = useState(null);
  const [reviewQuestTarget, setReviewQuestTarget] = useState(null);
  const [editQuestTarget, setEditQuestTarget] = useState(null);

  // Helper to open quest drawer from notification or list
  const handleSelectQuest = (questId) => {
    const q = quests.find((item) => item._id === questId);
    if (q) {
      setDetailsQuestTarget(q);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] flex flex-col items-center justify-center text-slate-600 dark:text-slate-400 font-cinzel text-sm">
        <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <span>Initializing Zero-Latency Socket Engine...</span>
      </div>
    );
  }

  // Authentication Screens (Login Page & Registration Page)
  if (!token || !user) {
    return authPage === 'register' ? <RegisterPage /> : <LoginPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#080C14] text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Real-time Collision Alert Floating Banner */}
      <CollisionBanner />

      {/* Main Project Navigation Bar with Breadcrumb and Action Controls */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={handleToggleSidebarCollapse}
        onOpenMobileSidebar={() => setSidebarMobileOpen(true)}
        activityFeedOpen={sidebarOpen && (sidebarTab === 'feed' || sidebarTab === 'both')}
        onToggleFeed={handleToggleFeed}
        chatOpen={sidebarOpen && (sidebarTab === 'chat' || sidebarTab === 'both')}
        onToggleChat={handleToggleChat}
        onSelectQuest={handleSelectQuest}
        onOpenProfile={handleOpenProfile}
      />

      {/* Real-time Presence and Latency Indicator Bar (hidden in War Room) */}
      {activeView !== 'war-room' && <PresenceBar onOpenProfile={handleOpenProfile} />}

      {/* Main Workspace with Modern Left Sidebar, Center Dynamic View, and Right Collaboration Sidebar */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Modern Collapsible Left AppSidebar Menu */}
        <AppSidebar
          activeView={activeView}
          setActiveView={setActiveView}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={handleToggleSidebarCollapse}
          mobileOpen={sidebarMobileOpen}
          onCloseMobile={() => setSidebarMobileOpen(false)}
          activeFilter={activeFilter}
          onSelectFilter={(filter) => {
            setActiveFilter(filter);
            setActiveView('board');
          }}
          onOpenProfile={handleOpenProfile}
        />

        {/* Center Dynamic Workspace Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50/50 dark:bg-[#080C14]/50">
          {/* VIEW 0: Redesigned Executive Guild Dashboard */}
          {activeView === 'dashboard' && (
            <DashboardView
              onNavigate={(view, filter = null) => {
                setActiveView(view);
                if (filter) setActiveFilter(filter);
              }}
              onOpenDetails={(quest) => setDetailsQuestTarget(quest)}
              onSubmitQuest={(quest) => setSubmitQuestTarget(quest)}
              onOpenCreateModal={() => setActiveView('quest-creator')}
            />
          )}

          {/* VIEW 1: Quest Board View (Primary Kanban Workspace) */}
          {activeView === 'board' && (
            <QuestBoard
              activeFilter={activeFilter}
              onSelectFilter={(f) => setActiveFilter(f)}
              onOpenCreateModal={() => setActiveView('quest-creator')}
              onOpenDetails={(quest) => setDetailsQuestTarget(quest)}
              onEditQuest={(quest) => setEditQuestTarget(quest)}
              onSubmitModal={(quest) => setSubmitQuestTarget(quest)}
              onReviewModal={(quest) => setReviewQuestTarget(quest)}
              onOpenDashboard={() => setActiveView('dashboard')}
            />
          )}

          {/* VIEW 2: Personal Adventurer Profile (Dribbble Modern UI Dashboard) */}
          {activeView === 'profile' && (
            <AdventurerProfileView
              targetUserId={profileTargetUserId}
              onReturnToBoard={() => setActiveView('board')}
              onSelectQuest={handleSelectQuest}
              onNavigate={(view) => setActiveView(view)}
            />
          )}

          {/* VIEW 3: War Room / Guild Meeting (Live WebRTC Video Conference) */}
          {activeView === 'war-room' && (
            <WarRoomView onLeave={() => setActiveView('board')} />
          )}

          {/* VIEW 4: Leaderboard & Guild Roster Screen */}
          {activeView === 'leaderboard-profile' && (
            <LeaderboardProfileView
              onReturnToBoard={() => setActiveView('board')}
              onSelectUser={handleOpenProfile}
            />
          )}

          {/* VIEW 5: Guild Master Quest Creator Panel (Role-Restricted) */}
          {activeView === 'quest-creator' && (
            <QuestCreatorView onReturnToBoard={() => setActiveView('board')} />
          )}

          {/* VIEW 5: Guild Master Review Queue (Role-Restricted) */}
          {activeView === 'review-queue' && (
            <ReviewQueueView onReturnToBoard={() => setActiveView('board')} />
          )}

          {/* VIEW 6: Concurrency Lab View */}
          {activeView === 'concurrency-lab' && (
            <ConcurrencyLabView onReturnToBoard={() => setActiveView('board')} />
          )}

          {/* VIEW 7: Team Velocity & Quest Analytics View */}
          {activeView === 'analytics' && (
            <AnalyticsView
              onReturnToBoard={() => setActiveView('board')}
              onSelectQuest={handleSelectQuest}
              onOpenProfile={handleOpenProfile}
            />
          )}

          {/* VIEW 8: Design System Showcase & Component Library */}
          {activeView === 'design-system' && (
            <DesignSystemView onReturnToBoard={() => setActiveView('board')} />
          )}

          {/* VIEW 9: Hall of Achievements & Honors Codex */}
          {activeView === 'achievements' && (
            <AchievementsView
              onReturnToBoard={() => setActiveView('board')}
              onSelectUser={handleOpenProfile}
              onNavigate={(view) => setActiveView(view)}
            />
          )}
        </div>

        {/* Docked Collaboration Sidebar (Activity Feed + Team Chat docked side-by-side, never overlapping cards) */}
        {activeView !== 'war-room' && (
          <CollaborationSidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            initialTab={sidebarTab}
          />
        )}

        {/* Collapsed Collaboration Sidebar Edge Pill for Quick Re-Opening */}
        {!sidebarOpen && activeView !== 'war-room' && (
          <button
            onClick={() => {
              setSidebarTab('both');
              setSidebarOpen(true);
            }}
            className="hidden xl:flex fixed right-0 top-1/2 -translate-y-1/2 z-20 bg-white dark:bg-[#101726] border border-r-0 border-slate-200 dark:border-slate-800 rounded-l-xl py-3 px-1.5 shadow-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all flex-col items-center gap-1.5 group cursor-pointer"
            title="Expand Collaboration Sidebar (Activity Feed & Team Chat)"
          >
            <div className="relative">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse absolute -top-1 -right-1"></span>
              <span className="text-xs">💬</span>
            </div>
            <span
              className="text-[10px] font-bold font-mono text-slate-500 dark:text-slate-400 group-hover:text-indigo-500 select-none"
              style={{ writingMode: 'vertical-rl' }}
            >
              Feed & Chat
            </span>
          </button>
        )}
      </div>

      {/* Responsive Slide-In Quest Details Drawer */}
      <QuestDetailsDrawer
        quest={detailsQuestTarget}
        isOpen={!!detailsQuestTarget}
        onClose={() => setDetailsQuestTarget(null)}
        onEdit={(quest) => setEditQuestTarget(quest)}
        onSubmitModal={(quest) => setSubmitQuestTarget(quest)}
        onReviewModal={(quest) => setReviewQuestTarget(quest)}
      />

      {/* Action Modals */}
      <QuestSubmitModal
        quest={submitQuestTarget}
        isOpen={!!submitQuestTarget}
        onClose={() => setSubmitQuestTarget(null)}
      />

      <QuestReviewModal
        quest={reviewQuestTarget}
        isOpen={!!reviewQuestTarget}
        onClose={() => setReviewQuestTarget(null)}
      />

      <EditQuestModal
        quest={editQuestTarget}
        isOpen={!!editQuestTarget}
        onClose={() => setEditQuestTarget(null)}
      />

      <ConflictModal />
      <LevelUpModal />
      <AchievementUnlockBanner onOpenAchievements={() => setActiveView('achievements')} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <QuestProvider>
          <MainApp />
        </QuestProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
