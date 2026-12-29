import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  X,
  Minimize2,
  Maximize2,
  Crown,
  Sword,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useQuest } from '../../context/QuestContext';
import { getSocket } from '../../socket';
import { soundFX } from '../../utils/audio';

const QUICK_EMOJIS = ['⚔️', '🛡️', '🏆', '🚀', '🔥', '⚡', '💻'];

export function LiveChatDrawer({ isOpen, onClose }) {
  const { user, token } = useAuth();
  const { projectId } = useQuest();

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [minimized, setMinimized] = useState(false);
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Fetch initial chat history
  useEffect(() => {
    async function loadHistory() {
      if (!token) return;
      try {
        setLoading(true);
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
        setLoading(false);
      }
    }
    loadHistory();
  }, [token, projectId]);

  // Socket.IO real-time chat listeners
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.emit('chat:join_room', { projectId });

    // Incoming message
    socket.on('chat:receive_message', (newMsg) => {
      setMessages((prev) => {
        if (prev.some((m) => m._id === newMsg._id)) return prev;
        return [...prev, newMsg];
      });

      if (user && newMsg.userId !== user._id) {
        soundFX.playClaimSound();
      }
    });

    // Typing status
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

  // Auto-scroll to latest message
  useEffect(() => {
    if (!minimized && isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, minimized, isOpen]);

  // Handle typing indicator
  const handleInputChange = (e) => {
    setInputText(e.target.value);

    const socket = getSocket();
    if (!socket) return;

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
    }, 1500);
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

  const handleAddEmoji = (emoji) => {
    setInputText((prev) => prev + emoji);
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 bg-white dark:bg-[#101726] border border-slate-200 dark:border-slate-700/80 rounded-3xl shadow-2xl backdrop-blur-xl flex flex-col transition-all duration-300 overflow-hidden ${
        minimized ? 'w-80 h-14' : 'w-96 sm:w-[420px] h-[560px]'
      }`}
    >
      {/* Header */}
      <div className="h-14 px-4 bg-slate-50 dark:bg-[#0B0F19] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-600/20 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xs text-slate-900 dark:text-white font-cinzel">Guild Tactical Chat</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse"></span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">Zero-Latency Socket Stream</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setMinimized(!minimized)}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            title={minimized ? 'Expand Chat' : 'Minimize Chat'}
          >
            {minimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
            title="Close Chat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!minimized && (
        <>
          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs bg-slate-50/40 dark:bg-transparent">
            {loading ? (
              <div className="py-20 text-center text-slate-400 dark:text-slate-500 text-xs">
                Connecting to project chat stream...
              </div>
            ) : messages.length > 0 ? (
              messages.map((msg) => {
                const isMe = user && msg.userId === user._id;
                const isGM = msg.userRole === 'Guild Master';

                return (
                  <div
                    key={msg._id}
                    className={`flex items-start gap-2.5 ${isMe ? 'flex-row-reverse' : ''}`}
                  >
                    {/* User Avatar */}
                    <img
                      src={msg.userAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${msg.userName}`}
                      alt={msg.userName}
                      className={`w-7 h-7 rounded-xl object-cover shrink-0 border ${
                        isGM ? 'border-amber-400' : 'border-indigo-400'
                      }`}
                    />

                    {/* Chat Bubble */}
                    <div className={`max-w-[78%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      {/* Name & Role Header */}
                      <div className="flex items-center gap-1.5 mb-1 px-1">
                        <span className="font-semibold text-[11px] text-slate-700 dark:text-slate-300">
                          {isMe ? 'You' : msg.userName}
                        </span>
                        {isGM ? (
                          <span className="px-1 rounded text-[9px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center gap-0.5">
                            <Crown className="w-2 h-2 text-amber-500 dark:text-amber-400" /> GM
                          </span>
                        ) : (
                          <span className="px-1 rounded text-[9px] font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 flex items-center gap-0.5">
                            <Sword className="w-2 h-2 text-indigo-500 dark:text-indigo-400" /> ADV
                          </span>
                        )}
                        <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Message Content */}
                      <div
                        className={`p-3 rounded-2xl text-xs leading-relaxed shadow-sm ${
                          isMe
                            ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-tr-sm shadow-md'
                            : isGM
                            ? 'bg-amber-50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-500/30 text-slate-800 dark:text-slate-200 rounded-tl-sm'
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-sm'
                        }`}
                      >
                        <p className="break-words">{msg.text}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-20 text-center text-slate-400 dark:text-slate-500 text-xs">
                No chat messages yet. Start the tactical discussion!
              </div>
            )}

            {/* Live Typing Status */}
            {typingUsers.size > 0 && (
              <div className="flex items-center gap-2 text-[11px] text-indigo-600 dark:text-indigo-300 italic animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400"></span>
                <span>{Array.from(typingUsers).join(', ')} is typing...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Emoji Bar */}
          <div className="px-3 py-1.5 bg-slate-50 dark:bg-[#0B0F19] border-t border-slate-200 dark:border-slate-800/80 flex items-center gap-1.5 overflow-x-auto shrink-0">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleAddEmoji(emoji)}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg text-sm transition-transform hover:scale-125"
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Message Input Box */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 bg-slate-50 dark:bg-[#0B0F19] border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              placeholder="Broadcast message to team..."
              value={inputText}
              onChange={handleInputChange}
              className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 shadow-sm dark:shadow-none transition-colors"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
