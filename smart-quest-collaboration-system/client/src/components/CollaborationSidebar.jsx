import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  MessageSquare,
  Send,
  X,
  ChevronRight,
  Sparkles,
  Trophy,
  Sword,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Scroll,
  Crown,
  Users,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';
import { getSocket } from '../socket';
import { soundFX } from '../utils/audio';

const EVENT_ICONS = {
  QUEST_CREATED: { icon: Scroll, color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10' },
  QUEST_CLAIMED: { icon: Sword, color: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10' },
  QUEST_SUBMITTED: { icon: Clock, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10' },
  QUEST_APPROVED: { icon: Trophy, color: 'text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/20' },
  QUEST_REJECTED: { icon: AlertTriangle, color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10' },
  LEVEL_UP: { icon: Sparkles, color: 'text-purple-600 dark:text-purple-300 bg-purple-50 dark:bg-purple-500/20' },
  CONCURRENCY_TEST: { icon: ShieldCheck, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' },
};

export function CollaborationSidebar({
  isOpen,
  onClose,
  initialTab = 'both', // 'both' | 'feed' | 'chat'
}) {
  const { user, token } = useAuth();
  const { feed, projectId, onlineUsers } = useQuest();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [loadingChat, setLoadingChat] = useState(true);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Sync activeTab when initialTab prop changes
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Fetch initial chat history
  useEffect(() => {
    async function loadHistory() {
      if (!token) return;
      try {
        setLoadingChat(true);
        const res = await fetch(`/api/chat?projectId=${projectId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setMessages(data);
        }
      } catch (err) {
        console.error('Failed to load chat history:', err);
      } finally {
        setLoadingChat(false);
      }
    }
    loadHistory();
  }, [token, projectId]);

  // Socket.IO real-time chat listeners
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.emit('chat:join_room', { projectId });

    socket.on('chat:receive_message', (newMsg) => {
      setMessages((prev) => {
        if (prev.some((m) => m._id === newMsg._id)) return prev;
        return [...prev, newMsg];
      });

      if (user && newMsg.userId !== user._id) {
        soundFX.playClaimSound();
      }
    });

    socket.on('chat:user_typing', ({ userId, userName, isTyping: typingStatus }) => {
      setTypingUsers((prev) => {
        const updated = new Set(prev);
        if (typingStatus) {
          updated.add(userName);
        } else {
          updated.delete(userName);
        }
        return updated;
      });
    });

    return () => {
      socket.off('chat:receive_message');
      socket.off('chat:user_typing');
    };
  }, [projectId, user]);

  // Auto-scroll chat
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, activeTab]);

  const handleInputChange = (e) => {
    setInputText(e.target.value);

    const socket = getSocket();
    if (!socket || !socket.connected) return;

    if (!isTyping) {
      setIsTyping(true);
      socket.emit('chat:typing', { projectId, isTyping: true });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socket.emit('chat:typing', { projectId, isTyping: false });
    }, 2000);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const socket = getSocket();
    if (socket && socket.connected) {
      socket.emit('chat:send_message', {
        projectId,
        text: inputText.trim(),
      });
    }

    if (isTyping) {
      setIsTyping(false);
      socket?.emit('chat:typing', { projectId, isTyping: false });
    }

    setInputText('');
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile Backdrop (Screens < lg) to prevent overlay trap */}
      <div
        onClick={onClose}
        className="lg:hidden fixed inset-0 z-30 bg-black/40 backdrop-blur-xs"
      />

      {/* Docked Sidebar (Desktop) or Slide-in Drawer (Mobile) */}
      <aside className="fixed lg:static top-0 right-0 z-30 lg:z-10 h-full w-80 sm:w-96 lg:w-[350px] xl:w-[380px] shrink-0 bg-white dark:bg-[#0B0F19] border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl lg:shadow-none transition-all duration-300">
        {/* Top Control Bar with Segmented Tabs and Minimize */}
        <div className="h-14 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-[#0E1424] shrink-0">
          <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-slate-900 p-0.5 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] font-semibold">
            <button
              onClick={() => setActiveTab('both')}
              title="Split View: Activity Feed on top, Team Chat on bottom"
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeTab === 'both'
                  ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Split View
            </button>
            <button
              onClick={() => setActiveTab('feed')}
              title="Feed Only: Full height activity stream"
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeTab === 'feed'
                  ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Feed
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              title="Chat Only: Full height team chat"
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeTab === 'chat'
                  ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Chat
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex items-center gap-1"
            title="Minimize Collaboration Sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Minimized Feed Top Banner (when in 'chat' only mode) */}
        {activeTab === 'chat' && (
          <div
            onClick={() => setActiveTab('both')}
            className="px-4 py-2 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors shrink-0"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Activity className="w-3.5 h-3.5 text-indigo-500" />
              <span>Activity Feed (Minimized)</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveTab('feed');
              }}
              className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
            >
              Open Feed
            </button>
          </div>
        )}

        {/* ============================================================ */}
        {/* PANEL 1: ACTIVITY FEED (Separate Scrollable Panel) */}
        {/* ============================================================ */}
        {(activeTab === 'both' || activeTab === 'feed') && (
          <div
            className={`flex flex-col border-b border-slate-200 dark:border-slate-800 ${
              activeTab === 'both' ? 'h-[45%] min-h-[190px]' : 'flex-1'
            } overflow-hidden`}
          >
            {/* Feed Header */}
            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between bg-white dark:bg-[#0B0F19] shrink-0">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">Activity Feed</h4>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  Live Stream
                </span>
                {activeTab === 'both' ? (
                  <button
                    onClick={() => setActiveTab('feed')}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                    title="Maximize Feed"
                  >
                    <Maximize2 className="w-3 h-3" />
                  </button>
                ) : (
                  <button
                    onClick={() => setActiveTab('both')}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                    title="Restore Split View"
                  >
                    <Minimize2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Feed Items List (Independently Scrollable) */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {feed.length > 0 ? (
                feed.map((item) => {
                  const IconConfig = EVENT_ICONS[item.type] || EVENT_ICONS.QUEST_CREATED;
                  const Icon = IconConfig.icon;

                  return (
                    <div
                      key={item._id}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/70 flex items-start gap-2.5 transition-colors hover:border-slate-200 dark:hover:border-slate-700"
                    >
                      <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${IconConfig.color}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug break-words">
                          {item.message}
                        </p>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-1 block">
                          {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-6 text-center text-xs text-slate-400">
                  No activity events recorded yet.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Minimized Chat Bottom Banner (when in 'feed' only mode) */}
        {activeTab === 'feed' && (
          <div
            onClick={() => setActiveTab('both')}
            className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors shrink-0"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <MessageSquare className="w-3.5 h-3.5 text-indigo-500" />
              <span>Team Chat (Minimized)</span>
              <span className="text-[10px] text-emerald-500 font-mono font-normal">
                · {onlineUsers.length || 1} online
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveTab('chat');
              }}
              className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
            >
              Open Chat
            </button>
          </div>
        )}

        {/* ============================================================ */}
        {/* PANEL 2: TEAM CHAT (Separate Scrollable Panel) */}
        {/* ============================================================ */}
        {(activeTab === 'both' || activeTab === 'chat') && (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-white dark:bg-[#0B0F19]">
            {/* Chat Header */}
            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">Team Chat</h4>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium font-mono">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Online · {onlineUsers.length || 1}</span>
                </div>
                {activeTab === 'both' ? (
                  <button
                    onClick={() => setActiveTab('chat')}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                    title="Maximize Chat"
                  >
                    <Maximize2 className="w-3 h-3" />
                  </button>
                ) : (
                  <button
                    onClick={() => setActiveTab('both')}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                    title="Restore Split View"
                  >
                    <Minimize2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Messages Scroll Area (Independently Scrollable) */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {loadingChat ? (
                <div className="text-center py-6 text-xs text-slate-400">Loading chat history...</div>
              ) : messages.length > 0 ? (
                messages.map((msg) => {
                  const isMe = user && msg.userId === user._id;
                  const isGM = msg.userRole === 'Guild Master';

                  return (
                    <div
                      key={msg._id}
                      className={`flex items-start gap-2 ${isMe ? 'flex-row-reverse' : ''}`}
                    >
                      <img
                        src={msg.userAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${msg.userName}`}
                        alt={msg.userName}
                        className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5 border border-slate-200 dark:border-slate-700"
                      />

                      <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                            {msg.userName}
                          </span>
                          {isGM && <Crown className="w-2.5 h-2.5 text-amber-500" />}
                          <span className="text-[9px] text-slate-400 font-mono">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        <div
                          className={`p-2.5 rounded-2xl text-xs leading-relaxed ${
                            isMe
                              ? 'bg-indigo-600 text-white rounded-tr-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-xs'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-6 text-xs text-slate-400">
                  No chat messages yet. Send a greeting to the guild!
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Typing Indicator */}
            {typingUsers.size > 0 && (
              <div className="px-4 py-1 text-[10px] text-slate-500 dark:text-slate-400 italic">
                {Array.from(typingUsers).join(', ')} typing...
              </div>
            )}

            {/* Chat Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={inputText}
                  onChange={handleInputChange}
                  className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition-all shadow-md shadow-indigo-600/20"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        )}
      </aside>
    </>
  );
}
