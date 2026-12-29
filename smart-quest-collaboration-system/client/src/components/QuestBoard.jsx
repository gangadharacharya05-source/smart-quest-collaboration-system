import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Sword,
  Scroll,
  Layers,
  Sparkles,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  SlidersHorizontal,
  ArrowUpDown,
  Tag,
  User as UserIcon,
  LayoutGrid,
  LayoutDashboard,
  List,
  AlertCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';
import { QuestCard } from './QuestCard';
import { ProjectOverview } from './ProjectOverview';

const COLUMNS = [
  {
    id: 'Available',
    title: 'Available Bounties',
    icon: Scroll,
    dotColor: 'bg-slate-400 dark:bg-slate-500',
    description: 'Open software bounties ready to be accepted by Adventurers.',
    emptyTitle: 'No Available Bounties',
    emptyDesc: 'All tavern assignments have been claimed. Guild Masters can forge new quests at any time.',
  },
  {
    id: 'In Progress',
    title: 'In Progress',
    icon: Sword,
    dotColor: 'bg-indigo-500',
    description: 'Active coding tasks currently locked to assigned heroes.',
    emptyTitle: 'No Active Development',
    emptyDesc: 'No heroes are currently locked into active quests. Accept an available bounty to start coding.',
  },
  {
    id: 'Under Review',
    title: 'Under Review',
    icon: Clock,
    dotColor: 'bg-amber-500',
    description: 'Submitted tasks pending Guild Master inspection & XP grant.',
    emptyTitle: 'Review Queue Clear',
    emptyDesc: 'Tasks appear here once Adventurers submit deliverables from "In Progress".',
  },
  {
    id: 'Completed',
    title: 'Completed & Honoured',
    icon: CheckCircle2,
    dotColor: 'bg-emerald-500',
    description: 'Approved tasks with Experience Points awarded.',
    emptyTitle: 'No Completed Quests',
    emptyDesc: 'Finished and approved quests will be memorialized here along with bestowed XP.',
  },
];

const DIFFICULTY_PRIORITY = {
  Epic: 4,
  Hard: 3,
  Medium: 2,
  Easy: 1,
};

export function QuestBoard({
  onOpenCreateModal,
  onEditQuest,
  onSubmitModal,
  onReviewModal,
  onOpenDetails,
  activeFilter = 'ALL',
  onSelectFilter,
  onOpenDashboard,
}) {
  const { user } = useAuth();
  const { quests, loading, refreshData, claimQuest } = useQuest();

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(activeFilter || 'ALL');
  const [filterDifficulty, setFilterDifficulty] = useState('ALL');
  const [filterAssignee, setFilterAssignee] = useState('ALL');
  const [filterTag, setFilterTag] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'deadline' | 'xp_desc' | 'priority'

  useEffect(() => {
    if (activeFilter) {
      setStatusFilter(activeFilter);
    }
  }, [activeFilter]);

  const handleStatusFilterChange = (val) => {
    setStatusFilter(val);
    if (onSelectFilter) {
      onSelectFilter(val);
    }
  };

  // Density Toggle State (persisted in localStorage)
  const [density, setDensity] = useState(() => {
    return (typeof window !== 'undefined' && localStorage.getItem('smartquest_density')) || 'comfortable';
  });

  // Drag and drop state
  const [dragOverCol, setDragOverCol] = useState(null);
  const [workflowFeedback, setWorkflowFeedback] = useState(null);

  const searchInputRef = useRef(null);
  const isGM = user?.role === 'Guild Master';

  // Persist density preference
  const handleToggleDensity = () => {
    const nextDensity = density === 'comfortable' ? 'compact' : 'comfortable';
    setDensity(nextDensity);
    try {
      localStorage.setItem('smartquest_density', nextDensity);
    } catch (e) {}
  };

  // Keyboard shortcut listener: '/' or 'Ctrl+K' focuses search
  useEffect(() => {
    function handleKeyDown(e) {
      const isInput = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
      if ((e.key === '/' && !isInput) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape' && document.activeElement === searchInputRef.current) {
        searchInputRef.current?.blur();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Collect unique assignees and tags for dropdowns
  const uniqueAssignees = Array.from(
    new Set(quests.map((q) => q.assigneeName).filter(Boolean))
  );
  const uniqueTags = Array.from(
    new Set(quests.flatMap((q) => q.tags || []).filter(Boolean))
  );

  // Sorting and Filtering logic
  const filteredAndSortedQuests = quests
    .filter((q) => {
      // 1. Text Search
      const search = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        q.title.toLowerCase().includes(search) ||
        q.description.toLowerCase().includes(search) ||
        (q.tags && q.tags.some((t) => t.toLowerCase().includes(search)));

      // 2. Status Filter
      const matchesStatus = statusFilter === 'ALL' || q.status === statusFilter;

      // 3. Difficulty
      const matchesDiff = filterDifficulty === 'ALL' || q.difficulty === filterDifficulty;

      // 4. Assignee
      let matchesAssignee = true;
      if (filterAssignee === 'UNASSIGNED') {
        matchesAssignee = !q.assigneeName;
      } else if (filterAssignee === 'MINE') {
        matchesAssignee = user && q.assigneeId === user._id;
      } else if (filterAssignee !== 'ALL') {
        matchesAssignee = q.assigneeName === filterAssignee;
      }

      // 5. Tag
      const matchesTag = filterTag === 'ALL' || (q.tags && q.tags.includes(filterTag));

      return matchesSearch && matchesStatus && matchesDiff && matchesAssignee && matchesTag;
    })
    .sort((a, b) => {
      if (sortBy === 'deadline') {
        const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
        const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
        return dateA - dateB;
      }
      if (sortBy === 'xp_desc') {
        return (b.xpReward || 0) - (a.xpReward || 0);
      }
      if (sortBy === 'priority') {
        const pA = DIFFICULTY_PRIORITY[a.difficulty] || 0;
        const pB = DIFFICULTY_PRIORITY[b.difficulty] || 0;
        return pB - pA;
      }
      // Default: newest first
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  // HTML5 Drag and Drop Handler with RBAC & Concurrency Validation
  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    setDragOverCol(null);

    const questId = e.dataTransfer.getData('text/plain');
    const sourceStatus = e.dataTransfer.getData('sourceStatus');

    if (!questId || !sourceStatus || sourceStatus === targetStatus) return;

    const quest = quests.find((q) => q._id === questId);
    if (!quest) return;

    // Validate Valid Workflow Transitions
    // 1. Available -> In Progress
    if (sourceStatus === 'Available' && targetStatus === 'In Progress') {
      try {
        await claimQuest(questId);
        showWorkflowMessage('Quest claimed! You have accepted the assignment.', 'success');
      } catch (err) {
        showWorkflowMessage(err.message, 'error');
      }
      return;
    }

    // 2. In Progress -> Under Review
    if (sourceStatus === 'In Progress' && targetStatus === 'Under Review') {
      const isAssignee = user && quest.assigneeId === user._id;
      if (isAssignee || isGM) {
        onSubmitModal(quest);
      } else {
        showWorkflowMessage('Only the assigned hero or a Guild Master can submit deliverables for review.', 'error');
      }
      return;
    }

    // 3. Under Review -> Completed
    if (sourceStatus === 'Under Review' && targetStatus === 'Completed') {
      if (isGM) {
        onReviewModal(quest);
      } else {
        showWorkflowMessage('Only a Guild Master has authority to approve deliverables and bestow XP.', 'error');
      }
      return;
    }

    // Any invalid leap
    showWorkflowMessage(
      `Invalid workflow transition from "${sourceStatus}" to "${targetStatus}". Quests must progress: Available → In Progress → Under Review → Completed.`,
      'error'
    );
  };

  const showWorkflowMessage = (text, type = 'info') => {
    setWorkflowFeedback({ text, type });
    setTimeout(() => {
      setWorkflowFeedback((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    handleStatusFilterChange('ALL');
    setFilterDifficulty('ALL');
    setFilterAssignee('ALL');
    setFilterTag('ALL');
  };

  const hasActiveFilters =
    searchTerm ||
    statusFilter !== 'ALL' ||
    filterDifficulty !== 'ALL' ||
    filterAssignee !== 'ALL' ||
    filterTag !== 'ALL';

  return (
    <div className="flex-1 flex flex-col min-h-0 p-4 sm:p-6 lg:p-7 overflow-hidden max-w-[1920px] mx-auto w-full">
      {/* Dynamic Project Overview with Click-to-Filter */}
      <ProjectOverview
        activeFilter={statusFilter}
        onSelectFilter={(filter) => {
          const next = statusFilter === filter ? 'ALL' : filter;
          handleStatusFilterChange(next);
        }}
      />

      {/* Floating Workflow Feedback Banner */}
      {workflowFeedback && (
        <div
          className={`mb-4 px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-xs font-medium animate-in fade-in slide-in-from-top-1 ${
            workflowFeedback.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300'
              : 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{workflowFeedback.text}</span>
          </div>
          <button
            onClick={() => setWorkflowFeedback(null)}
            className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Filter and Action Bar (Linear / Notion aesthetic) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
        {/* Left: Search & Filter Controls */}
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          {/* Search Input with Keyboard Shortcut */}
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search quests, descriptions, or tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 rounded-lg pl-8 pr-10 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/30 shadow-card transition-colors"
            />
            <div className="absolute right-2.5 top-1.5 hidden sm:flex items-center">
              <kbd className="text-[10px] font-mono px-1.5 py-0.2 bg-slate-100 dark:bg-slate-800 rounded border border-slate-200/70 dark:border-slate-700/60 text-slate-400">
                /
              </kbd>
            </div>
          </div>

          {/* Difficulty Filter */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 rounded-lg px-2.5 py-1.5 shadow-card">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value)}
              className="bg-transparent text-xs text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">All Difficulties</option>
              <option value="Easy" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Easy (50 XP)</option>
              <option value="Medium" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Medium (120 XP)</option>
              <option value="Hard" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Hard (250 XP)</option>
              <option value="Epic" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Epic (500 XP)</option>
            </select>
          </div>

          {/* Assignee Filter */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 rounded-lg px-2.5 py-1.5 shadow-card">
            <UserIcon className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterAssignee}
              onChange={(e) => setFilterAssignee(e.target.value)}
              className="bg-transparent text-xs text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer max-w-[120px] truncate"
            >
              <option value="ALL" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">All Assignees</option>
              <option value="MINE" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Assigned to Me</option>
              <option value="UNASSIGNED" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Unclaimed Only</option>
              {uniqueAssignees.map((name) => (
                <option key={name} value={name} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
                  {name}
                </option>
              ))}
            </select>
          </div>

          {/* Tag Filter */}
          {uniqueTags.length > 0 && (
            <div className="hidden md:flex items-center gap-1.5 bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 rounded-lg px-2.5 py-1.5 shadow-card">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={filterTag}
                onChange={(e) => setFilterTag(e.target.value)}
                className="bg-transparent text-xs text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer max-w-[100px] truncate"
              >
                <option value="ALL" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">All Tags</option>
                {uniqueTags.map((tag) => (
                  <option key={tag} value={tag} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
                    #{tag}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Reset Filters Pill */}
          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="px-2 py-1 rounded-md text-[11px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Right: Sort, Density Toggle & Forge Quest */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Dashboard Switcher */}
          {onOpenDashboard && (
            <button
              onClick={onOpenDashboard}
              title="Open Guild Executive Dashboard"
              className="p-1.5 rounded-lg bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 shadow-card transition-colors flex items-center gap-1.5 text-xs font-semibold"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-indigo-500" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
          )}

          {/* Sorting Dropdown */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 rounded-lg px-2.5 py-1.5 shadow-card">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-xs text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="newest" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Newest</option>
              <option value="deadline" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Deadline</option>
              <option value="xp_desc" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">XP Reward</option>
              <option value="priority" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">Tier</option>
            </select>
          </div>

          {/* Density Mode Toggle (Comfortable vs Compact) */}
          <button
            onClick={handleToggleDensity}
            title={`Switch to ${density === 'comfortable' ? 'Compact' : 'Comfortable'} view`}
            className="p-1.5 rounded-lg bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 shadow-card transition-colors flex items-center gap-1 text-xs font-medium"
          >
            {density === 'comfortable' ? (
              <>
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Compact</span>
              </>
            ) : (
              <>
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Comfortable</span>
              </>
            )}
          </button>

          {/* Force Refresh */}
          <button
            onClick={refreshData}
            title="Refresh quest board"
            className="p-1.5 rounded-lg bg-white dark:bg-[#0F1420] border border-slate-200/80 dark:border-slate-800/80 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 shadow-card transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-500' : ''}`} />
          </button>

          {/* Forge Quest (Guild Master) */}
          {isGM && (
            <button
              onClick={onOpenCreateModal}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">Forge Quest</span>
              <span className="sm:hidden">Forge</span>
            </button>
          )}
        </div>
      </div>

      {/* Kanban 4 Columns */}
      <div className="flex-1 overflow-x-auto pb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 min-w-[1000px] xl:min-w-0 h-full">
          {COLUMNS.map((col) => {
            const Icon = col.icon;
            const columnQuests = filteredAndSortedQuests.filter((q) => q.status === col.id);
            const isDragTarget = dragOverCol === col.id;

            return (
              <div
                key={col.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                }}
                onDragEnter={() => setDragOverCol(col.id)}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    setDragOverCol(null);
                  }
                }}
                onDrop={(e) => handleDrop(e, col.id)}
                className={`flex flex-col rounded-xl border p-3 shadow-card transition-all duration-150 max-h-[calc(100vh-285px)] min-h-[350px] ${
                  isDragTarget
                    ? 'border-indigo-500/80 ring-2 ring-indigo-500/30 bg-indigo-50/20 dark:bg-indigo-950/20'
                    : 'bg-slate-100/75 dark:bg-[#0B0F19] border-slate-200/80 dark:border-slate-800/80'
                }`}
              >
                {/* Clean Linear-style Column Header */}
                <div className="px-3 py-2 rounded-lg border border-slate-200/70 dark:border-slate-800/80 bg-white/80 dark:bg-[#0F1420]/80 mb-3 flex items-center justify-between shadow-card">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${col.dotColor}`} />
                    <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 tracking-tight">
                      {col.title}
                    </span>
                  </div>
                  <span className="px-2 py-0.2 rounded-full text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 font-medium">
                    {columnQuests.length}
                  </span>
                </div>

                {/* Quests Container */}
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                  {columnQuests.length > 0 ? (
                    columnQuests.map((quest) => (
                      <QuestCard
                        key={quest._id}
                        quest={quest}
                        density={density}
                        onOpenDetails={onOpenDetails}
                        onEdit={onEditQuest}
                        onSubmitModal={onSubmitModal}
                        onReviewModal={onReviewModal}
                      />
                    ))
                  ) : col.id === 'Under Review' ? (
                    /* Refined Empty State for Under Review */
                    <div className="h-56 border border-dashed border-amber-300/60 dark:border-amber-500/20 bg-amber-500/5 rounded-xl flex flex-col items-center justify-center p-5 text-center">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center mb-2.5">
                        <Clock className="w-4 h-4" />
                      </div>
                      <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Review Queue Clear
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-[200px] leading-relaxed">
                        Tasks appear here when Adventurers submit deliverables from "In Progress".
                      </p>
                      {isGM && (
                        <button
                          onClick={onOpenCreateModal}
                          className="mt-3 px-3 py-1 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                        >
                          <Plus className="w-3 h-3 stroke-[2.5]" />
                          <span>Forge Quest</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    /* Default Clean Empty State */
                    <div className="h-44 border border-dashed border-slate-200 dark:border-slate-800/80 rounded-xl flex flex-col items-center justify-center p-4 text-center">
                      <Icon className="w-5 h-5 text-slate-300 dark:text-slate-600 mb-1.5 stroke-[1.5]" />
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                        {col.emptyTitle || 'No quests'}
                      </p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 max-w-[180px] leading-tight">
                        {col.emptyDesc || col.description}
                      </p>
                      {col.id === 'Available' && isGM && (
                        <button
                          onClick={onOpenCreateModal}
                          className="mt-2 text-[11px] text-indigo-600 dark:text-indigo-400 font-medium hover:underline flex items-center gap-1"
                        >
                          <span>Forge a quest</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
