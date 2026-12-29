import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  Clock,
  Sparkles,
  Trophy,
  Sword,
  Scroll,
  AlertTriangle,
  X,
  ExternalLink,
  Layers,
  Award,
  Crown,
  Trash2,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';
import { getSocket } from '../socket';
import { soundFX } from '../utils/audio';

const NOTIF_CONFIG = {
  QUEST_CREATED: {
    icon: Scroll,
    badge: 'NEW BOUNTY',
    category: 'QUEST',
    color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-800/40',
    borderColor: 'border-l-indigo-500',
  },
  QUEST_ASSIGNED: {
    icon: Sword,
    badge: 'ASSIGNMENT',
    category: 'ASSIGNMENT',
    color: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 border-sky-200 dark:border-sky-800/40',
    borderColor: 'border-l-sky-500',
  },
  QUEST_CLAIMED: {
    icon: Sword,
    badge: 'ASSIGNMENT',
    category: 'ASSIGNMENT',
    color: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 border-sky-200 dark:border-sky-800/40',
    borderColor: 'border-l-sky-500',
  },
  QUEST_SUBMITTED: {
    icon: Clock,
    badge: 'UNDER REVIEW',
    category: 'REVIEW',
    color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-800/40',
    borderColor: 'border-l-amber-500',
  },
  QUEST_APPROVED: {
    icon: Check,
    badge: 'APPROVED',
    category: 'REVIEW',
    color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-800/40',
    borderColor: 'border-l-emerald-500',
  },
  QUEST_REJECTED: {
    icon: AlertTriangle,
    badge: 'REVISIONS NEEDED',
    category: 'REVIEW',
    color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-800/40',
    borderColor: 'border-l-rose-500',
  },
  XP_AWARDED: {
    icon: Sparkles,
    badge: 'XP BESTOWED',
    category: 'REWARD',
    color: 'text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/20 border-amber-200 dark:border-amber-800/40',
    borderColor: 'border-l-amber-400',
  },
  LEVEL_UP: {
    icon: Crown,
    badge: 'LEVEL UP',
    category: 'REWARD',
    color: 'text-purple-600 dark:text-purple-300 bg-purple-50 dark:bg-purple-500/20 border-purple-200 dark:border-purple-800/40',
    borderColor: 'border-l-purple-500',
  },
  ACHIEVEMENT_UNLOCKED: {
    icon: Trophy,
    badge: 'HONOR UNLOCKED',
    category: 'ACHIEVEMENT',
    color: 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-500/20 border-yellow-200 dark:border-yellow-800/40',
    borderColor: 'border-l-yellow-400',
  },
};

function formatRelativeTime(dateString) {
  if (!dateString) return '';
  const now = Date.now();
  const date = new Date(dateString).getTime();
  const diffSec = Math.floor((now - date) / 1000);

  if (diffSec < 45) return 'Just now';
  if (diffSec < 90) return '1m ago';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDays = Math.floor(diffHour / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(dateString).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function NotificationCenter({ onSelectQuest }) {
  const { token, user } = useAuth();
  const { soundEnabled } = useQuest();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('ALL'); // 'ALL' | 'UNREAD' | 'ASSIGNMENT' | 'REVIEW' | 'REWARD' | 'ACHIEVEMENT'
  const dropdownRef = useRef(null);

  // Fetch initial notifications
  const fetchNotifications = async (silent = false) => {
    if (!token) return;
    try {
      if (!silent) setLoading(true);
      const res = await fetch('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.warn('Failed to load notifications:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [token, user]);

  // Real-time socket listener for live notifications
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleNewNotif = (notif) => {
      if (
        notif.userId === 'all' ||
        notif.userId === user?._id ||
        notif.recipientRole === user?.role
      ) {
        setNotifications((prev) => {
          if (prev.some((n) => n._id === notif._id)) return prev;
          return [notif, ...prev];
        });
        if (soundEnabled) {
          soundFX.playClaimSound();
        }
      }
    };

    const handleFeedEvent = () => {
      fetchNotifications(true);
    };

    socket.on('notification:new', handleNewNotif);
    socket.on('feed:event', handleFeedEvent);

    return () => {
      socket.off('notification:new', handleNewNotif);
      socket.off('feed:event', handleFeedEvent);
    };
  }, [user, soundEnabled, token]);

  // Click outside and Escape key to close dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Mark single notification as read
  const markAsRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, read: true } : n))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      const res = await fetch('/api/notifications/mark-all-read', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Clear all read notifications
  const clearReadNotifications = async () => {
    try {
      const res = await fetch('/api/notifications/clear-read', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setNotifications((prev) => prev.filter((n) => !n.read));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Dismiss / Delete single notification
  const deleteNotification = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      const res = await fetch(`/api/notifications/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setNotifications((prev) => prev.filter((n) => n._id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Category Counts
  const categoryCounts = useMemo(() => {
    const counts = {
      ALL: notifications.length,
      UNREAD: unreadCount,
      ASSIGNMENT: 0,
      REVIEW: 0,
      REWARD: 0,
      ACHIEVEMENT: 0,
    };
    notifications.forEach((n) => {
      const cat = n.category || NOTIF_CONFIG[n.type]?.category || 'QUEST';
      if (counts[cat] !== undefined) counts[cat] += 1;
    });
    return counts;
  }, [notifications, unreadCount]);

  // Filtered Notifications based on selected tab
  const filteredNotifications = useMemo(() => {
    if (activeCategory === 'ALL') return notifications;
    if (activeCategory === 'UNREAD') return notifications.filter((n) => !n.read);
    return notifications.filter((n) => {
      const cat = n.category || NOTIF_CONFIG[n.type]?.category || 'QUEST';
      return cat === activeCategory;
    });
  }, [notifications, activeCategory]);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded-xl transition-all shadow-xs border ${
          isOpen
            ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-300 dark:border-indigo-700'
            : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border-slate-200 dark:border-slate-700/60 hover:scale-105'
        }`}
        title={`Notification Center (${unreadCount} unread)`}
        aria-label="Open notifications dropdown"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold font-mono flex items-center justify-center animate-pulse shadow-md ring-2 ring-white dark:ring-[#0A0D14]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Professional Dropdown Panel */}
      {isOpen && (
        <div className="fixed inset-x-3 top-16 sm:inset-x-auto sm:top-auto sm:absolute sm:right-0 sm:mt-2.5 sm:w-[420px] bg-white dark:bg-[#101726] border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xl shadow-indigo-500/10 z-50 overflow-hidden transition-all animate-in fade-in slide-in-from-top-2 duration-150 flex flex-col max-h-[80vh] sm:max-h-[85vh]">
          {/* Header */}
          <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-[#0E1424] shrink-0">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 font-mono">
                      {unreadCount} unread
                    </span>
                  )}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="px-2 py-1 rounded-lg text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors flex items-center gap-1"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Mark all read</span>
                </button>
              )}

              {notifications.some((n) => n.read) && (
                <button
                  onClick={clearReadNotifications}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Clear all read notifications"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Category Filter Pills Bar */}
          <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/40 flex items-center gap-1.5 overflow-x-auto text-[11px] shrink-0 no-scrollbar">
            <button
              onClick={() => setActiveCategory('ALL')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeCategory === 'ALL'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              All ({categoryCounts.ALL})
            </button>
            <button
              onClick={() => setActiveCategory('UNREAD')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap flex items-center gap-1 ${
                activeCategory === 'UNREAD'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              Unread ({categoryCounts.UNREAD})
            </button>
            <button
              onClick={() => setActiveCategory('ASSIGNMENT')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeCategory === 'ASSIGNMENT'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              Assignments ({categoryCounts.ASSIGNMENT})
            </button>
            <button
              onClick={() => setActiveCategory('REVIEW')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeCategory === 'REVIEW'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              Reviews ({categoryCounts.REVIEW})
            </button>
            <button
              onClick={() => setActiveCategory('REWARD')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeCategory === 'REWARD'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              Rewards & XP ({categoryCounts.REWARD})
            </button>
            <button
              onClick={() => setActiveCategory('ACHIEVEMENT')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeCategory === 'ACHIEVEMENT'
                  ? 'bg-yellow-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              Achievements ({categoryCounts.ACHIEVEMENT})
            </button>
          </div>

          {/* Notifications Scroll Area */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
            {/* Loading State */}
            {loading && notifications.length === 0 ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start gap-3 animate-pulse">
                    <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                      <div className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                      <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredNotifications.length > 0 ? (
              filteredNotifications.map((notif) => {
                const conf = NOTIF_CONFIG[notif.type] || NOTIF_CONFIG.QUEST_CREATED;
                const Icon = conf.icon;
                const isUnread = !notif.read;

                return (
                  <div
                    key={notif._id}
                    onClick={() => {
                      if (isUnread) markAsRead(notif._id);
                      if (notif.questId && onSelectQuest) {
                        onSelectQuest(notif.questId);
                        setIsOpen(false);
                      }
                    }}
                    className={`p-3.5 transition-all cursor-pointer flex items-start gap-3 relative group border-l-4 ${
                      isUnread
                        ? `${conf.borderColor} bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/30`
                        : 'border-l-transparent bg-white dark:bg-[#101726] hover:bg-slate-50 dark:hover:bg-slate-900/60'
                    }`}
                  >
                    {/* Category Icon */}
                    <div
                      className={`p-2.5 rounded-xl shrink-0 mt-0.5 border shadow-xs ${conf.color}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    {/* Content Details */}
                    <div className="flex-1 min-w-0 space-y-1">
                      {/* Top Meta Line: Badge, Timestamp, Unread Indicator */}
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                              isUnread
                                ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                            }`}
                          >
                            {conf.badge}
                          </span>
                          <span
                            className="text-[10px] text-slate-400 font-mono"
                            title={new Date(notif.createdAt).toLocaleString()}
                          >
                            {formatRelativeTime(notif.createdAt)}
                          </span>
                        </div>

                        {/* Actions on hover / Unread indicator */}
                        <div className="flex items-center gap-1">
                          {isUnread ? (
                            <button
                              onClick={(e) => markAsRead(notif._id, e)}
                              className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors"
                              title="Mark as read"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={(e) => deleteNotification(notif._id, e)}
                              className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                              title="Dismiss notification"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                          {isUnread && (
                            <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50 shrink-0" />
                          )}
                        </div>
                      </div>

                      {/* Notification Title */}
                      <h4
                        className={`text-xs leading-snug truncate ${
                          isUnread
                            ? 'text-slate-900 dark:text-white font-bold'
                            : 'text-slate-700 dark:text-slate-300 font-semibold'
                        }`}
                      >
                        {notif.title}
                      </h4>

                      {/* Notification Body Message */}
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                        {notif.message}
                      </p>

                      {/* Bottom Quest Link If Available */}
                      {notif.questId && (
                        <div className="pt-1 flex items-center justify-between text-[10px]">
                          <span className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                            <span>Inspect Quest Deliverable</span>
                            <ChevronRight className="w-3 h-3" />
                          </span>

                          {notif.xpAwarded && (
                            <span className="font-mono font-bold text-amber-500">
                              +{notif.xpAwarded} XP
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              /* Clean Themed Empty State */
              <div className="py-12 px-6 text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/80 text-slate-400 mx-auto flex items-center justify-center">
                  <Bell className="w-6 h-6 opacity-40" />
                </div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {activeCategory === 'UNREAD'
                    ? "You're all caught up!"
                    : activeCategory === 'ASSIGNMENT'
                    ? 'No quest assignments yet'
                    : activeCategory === 'REVIEW'
                    ? 'No pending reviews'
                    : activeCategory === 'REWARD'
                    ? 'No rewards recorded yet'
                    : activeCategory === 'ACHIEVEMENT'
                    ? 'No achievement notifications yet'
                    : 'No notifications recorded'}
                </h4>
                <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                  {activeCategory === 'UNREAD'
                    ? 'All notifications have been reviewed. New quest updates and honor bestows will appear here.'
                    : 'Activity in this category will stream in real time via live WebSockets.'}
                </p>
                {activeCategory !== 'ALL' && (
                  <button
                    onClick={() => setActiveCategory('ALL')}
                    className="mt-2 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    View all notifications
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Footer Status Bar */}
          <div className="p-2.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#0E1424] flex items-center justify-between text-[10px] text-slate-400 font-mono shrink-0">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Socket.IO Stream Active
            </span>
            <span>{notifications.length} total recorded</span>
          </div>
        </div>
      )}
    </div>
  );
}
