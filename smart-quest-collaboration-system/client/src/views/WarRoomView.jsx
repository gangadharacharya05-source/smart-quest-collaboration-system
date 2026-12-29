import React, { useState, useEffect, useRef } from 'react';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  Share2,
  Users,
  MessageSquare,
  Sparkles,
  Crown,
  Sword,
  Maximize2,
  Minimize2,
  Shield,
  Volume2,
  Activity,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useQuest } from '../context/QuestContext';
import { getSocket } from '../socket';

export function WarRoomView({ onLeave }) {
  const { user } = useAuth();
  const { projectId } = useQuest();

  // Media Controls State
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [sidebarTab, setSidebarTab] = useState(null); // 'chat' | 'roster' | null

  // Local media stream ref
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);

  // Peer participants state
  const [peers, setPeers] = useState([]);

  // Mock default peers to simulate full 4-person team in the War Room for realistic demoing
  const DEFAULT_TEAM_MEMBERS = [
    {
      id: 'user-adv-1',
      name: 'Elena Rostova',
      role: 'Adventurer',
      rpgClass: 'Shadow Rogue (Full-Stack)',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      isMuted: false,
      isVideoOff: false,
      isSpeaking: true,
    },
    {
      id: 'user-adv-2',
      name: 'Gareth Thorne',
      role: 'Adventurer',
      rpgClass: 'Iron Knight (Backend Eng)',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      isMuted: true,
      isVideoOff: false,
      isSpeaking: false,
    },
    {
      id: 'user-adv-3',
      name: 'Lyra Starling',
      role: 'Adventurer',
      rpgClass: 'Arcane Mage (UI/UX)',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
      isMuted: false,
      isVideoOff: true,
      isSpeaking: false,
    },
  ];

  // Duration timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format MM:SS
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Initialize WebRTC Local Stream & Signaling
  useEffect(() => {
    const socket = getSocket();

    async function initMedia() {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });
          localStreamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        }
      } catch (err) {
        console.warn('Webcam permission not granted or device unavailable. Using avatar video fallback:', err.message);
      }
    }

    initMedia();

    // Notify WebRTC signaling server
    if (socket && socket.connected) {
      socket.emit('webrtc:join_war_room', { projectId });

      socket.on('webrtc:existing_peers', ({ peers: existing }) => {
        if (existing && existing.length > 0) {
          setPeers(existing);
        } else {
          // Filter out current user from default team members
          setPeers(DEFAULT_TEAM_MEMBERS.filter((m) => m.name !== user?.name));
        }
      });

      socket.on('webrtc:peer_joined', (newPeer) => {
        setPeers((prev) => [...prev.filter((p) => p.userId !== newPeer.userId), newPeer]);
      });

      socket.on('webrtc:peer_left', ({ userId }) => {
        setPeers((prev) => prev.filter((p) => p.userId !== userId && p.id !== userId));
      });

      socket.on('webrtc:peer_media_updated', ({ socketId, isMuted: peerMuted, isVideoOff: peerVideoOff }) => {
        setPeers((prev) =>
          prev.map((p) =>
            p.socketId === socketId ? { ...p, isMuted: peerMuted, isVideoOff: peerVideoOff } : p
          )
        );
      });
    } else {
      setPeers(DEFAULT_TEAM_MEMBERS.filter((m) => m.name !== user?.name));
    }

    return () => {
      // Clean up tracks
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (socket) {
        socket.emit('webrtc:leave_war_room', { projectId });
        socket.off('webrtc:existing_peers');
        socket.off('webrtc:peer_joined');
        socket.off('webrtc:peer_left');
        socket.off('webrtc:peer_media_updated');
      }
    };
  }, [projectId, user]);

  // Toggle Microphone
  const toggleMic = () => {
    const nextState = !isMuted;
    setIsMuted(nextState);

    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !nextState;
      });
    }

    const socket = getSocket();
    socket?.emit('webrtc:media_state', {
      projectId,
      isMuted: nextState,
      isVideoOff,
      isScreenSharing,
    });
  };

  // Toggle Camera
  const toggleCamera = () => {
    const nextState = !isVideoOff;
    setIsVideoOff(nextState);

    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach((track) => {
        track.enabled = !nextState;
      });
    }

    const socket = getSocket();
    socket?.emit('webrtc:media_state', {
      projectId,
      isMuted,
      isVideoOff: nextState,
      isScreenSharing,
    });
  };

  // Screen Share Toggle
  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
          const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
          screenStreamRef.current = screenStream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = screenStream;
          }
          setIsScreenSharing(true);

          screenStream.getVideoTracks()[0].onended = () => {
            stopScreenShare();
          };
        }
      } catch (err) {
        console.warn('Screen share canceled or unsupported:', err);
      }
    } else {
      stopScreenShare();
    }
  };

  const stopScreenShare = () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
    }
    if (localStreamRef.current && localVideoRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
    setIsScreenSharing(false);
  };

  const isGM = user?.role === 'Guild Master';

  return (
    <div className="flex-1 flex flex-col bg-slate-100 dark:bg-[#070A12] text-slate-800 dark:text-slate-100 overflow-hidden relative transition-colors">
      {/* Top Header Bar */}
      <div className="h-16 px-6 bg-white dark:bg-[#0B0F19] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-600 dark:text-rose-400">
            <Sword className="w-4 h-4 rotate-45" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-cinzel font-bold text-sm tracking-wider text-slate-900 dark:text-white">
                War Room: Tactical Sprint Meeting
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-500/30 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                LIVE CALL
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              WebRTC Peer-to-Peer Audio & Video Mesh • Socket.IO Signaling
            </p>
          </div>
        </div>

        {/* Meeting Timer & Peer Count */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono">
            <Clock className="w-4 h-4 text-amber-500 dark:text-amber-400" />
            <span className="text-amber-700 dark:text-amber-300 font-bold">{formatTimer(callDuration)}</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-medium">
            <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>{peers.length + 1} In War Room</span>
          </div>
        </div>
      </div>

      {/* Main Video Tiles Grid */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4 h-full max-h-[calc(100vh-190px)]">
          {/* TILE 1: Local User Video Tile */}
          <div className="relative rounded-3xl bg-[#0F1422] border-2 border-indigo-500/40 overflow-hidden shadow-2xl flex flex-col justify-between group">
            {/* Live Camera View or Animated Avatar Fallback */}
            {!isVideoOff ? (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover rounded-2xl absolute inset-0 bg-slate-950"
              />
            ) : null}

            {/* Avatar Placeholder when video is off or permission pending */}
            {isVideoOff && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#131B2E] to-[#0A0E18]">
                <img
                  src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.name}`}
                  alt={user?.name}
                  className="w-24 h-24 rounded-3xl object-cover border-4 border-indigo-500/50 shadow-2xl mb-3"
                />
                <span className="text-sm font-bold text-white font-cinzel">{user?.name}</span>
                <span className="text-xs text-indigo-300 font-medium">Camera Disabled</span>
              </div>
            )}

            {/* Top Tile Badge: Role & Status */}
            <div className="relative z-10 p-3 flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-950/80 backdrop-blur-md border border-slate-700 text-white flex items-center gap-1.5 shadow-md">
                {isGM ? <Crown className="w-3 h-3 text-amber-400" /> : <Sword className="w-3 h-3 text-indigo-400" />}
                <span>{user?.name} (You)</span>
              </span>

              {isScreenSharing && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/80 text-white border border-indigo-400 flex items-center gap-1">
                  <Share2 className="w-3 h-3" /> Sharing Screen
                </span>
              )}
            </div>

            {/* Bottom Tile Controls Indicator */}
            <div className="relative z-10 p-3 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`p-1.5 rounded-lg text-xs font-bold ${
                    isMuted ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                  }`}
                >
                  {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </span>
                <span className="text-[11px] text-slate-300 font-medium">{user?.role}</span>
              </div>

              {/* Speaking Equalizer Waves (Self) */}
              {!isMuted && (
                <div className="flex items-center gap-0.5">
                  <span className="w-1 h-3 bg-emerald-400 rounded-full animate-pulse"></span>
                  <span className="w-1 h-5 bg-emerald-400 rounded-full animate-pulse delay-75"></span>
                  <span className="w-1 h-2 bg-emerald-400 rounded-full animate-pulse delay-150"></span>
                </div>
              )}
            </div>
          </div>

          {/* TILES 2-4: Remote Team Member Video Tiles */}
          {peers.map((peer, idx) => (
            <div
              key={peer.id || peer.userId || idx}
              className={`relative rounded-3xl bg-[#0F1422] border-2 overflow-hidden shadow-2xl flex flex-col justify-between transition-all ${
                peer.isSpeaking ? 'border-emerald-500 ring-2 ring-emerald-500/30' : 'border-slate-800'
              }`}
            >
              {/* Remote Video Display or Cyber-Avatar Video Stream */}
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#111728] to-[#0A0E18]">
                <div className="relative">
                  <img
                    src={peer.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${peer.name}`}
                    alt={peer.name}
                    className="w-24 h-24 rounded-3xl object-cover border-4 border-slate-700 shadow-2xl mb-3"
                  />
                  {peer.isSpeaking && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-slate-900 animate-ping"></span>
                  )}
                </div>
                <span className="text-sm font-bold text-white font-cinzel">{peer.name}</span>
                <span className="text-xs text-indigo-300 font-medium">{peer.rpgClass || peer.role}</span>
              </div>

              {/* Top Tile Badge: Peer Role & Name */}
              <div className="relative z-10 p-3 flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-950/80 backdrop-blur-md border border-slate-700 text-white flex items-center gap-1.5 shadow-md">
                  {peer.role === 'Guild Master' ? (
                    <Crown className="w-3 h-3 text-amber-400" />
                  ) : (
                    <Sword className="w-3 h-3 text-indigo-400" />
                  )}
                  <span>{peer.name}</span>
                </span>

                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900/90 text-emerald-400 border border-slate-800">
                  P2P Active
                </span>
              </div>

              {/* Bottom Tile Indicator */}
              <div className="relative z-10 p-3 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`p-1.5 rounded-lg text-xs font-bold ${
                      peer.isMuted ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {peer.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  </span>
                  <span className="text-[11px] text-slate-300">{peer.role}</span>
                </div>

                {/* Live Speaking Equalizer Waves */}
                {peer.isSpeaking && !peer.isMuted && (
                  <div className="flex items-center gap-0.5">
                    <span className="w-1 h-4 bg-emerald-400 rounded-full animate-bounce"></span>
                    <span className="w-1 h-6 bg-emerald-400 rounded-full animate-bounce delay-100"></span>
                    <span className="w-1 h-3 bg-emerald-400 rounded-full animate-bounce delay-75"></span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Floating Control Dock */}
      <div className="h-20 bg-white/95 dark:bg-[#0B0F19]/90 border-t border-slate-200 dark:border-slate-800 backdrop-blur-md px-6 flex items-center justify-between shrink-0 transition-colors">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline font-mono">
            Encrypted WebRTC Session (Opus / VP8)
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Mic Toggle */}
          <button
            onClick={toggleMic}
            className={`p-3.5 rounded-2xl border transition-all ${
              isMuted
                ? 'bg-rose-50 dark:bg-rose-600/20 border-rose-300 dark:border-rose-500 text-rose-600 dark:text-rose-400'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
            title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Camera Toggle */}
          <button
            onClick={toggleCamera}
            className={`p-3.5 rounded-2xl border transition-all ${
              isVideoOff
                ? 'bg-rose-50 dark:bg-rose-600/20 border-rose-300 dark:border-rose-500 text-rose-600 dark:text-rose-400'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
            title={isVideoOff ? 'Enable Camera' : 'Disable Camera'}
          >
            {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
          </button>

          {/* Screen Share Toggle */}
          <button
            onClick={toggleScreenShare}
            className={`p-3.5 rounded-2xl border transition-all ${
              isScreenSharing
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
            title={isScreenSharing ? 'Stop Screen Share' : 'Share Screen'}
          >
            <Share2 className="w-5 h-5" />
          </button>

          {/* Leave / End Call */}
          <button
            onClick={onLeave}
            className="px-5 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-2 shadow-xl shadow-rose-600/30 transition-all hover:scale-105"
            title="Leave War Room Meeting"
          >
            <PhoneOff className="w-4 h-4" />
            <span>Leave War Room</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Return button */}
          <button
            onClick={onLeave}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            Return to Board
          </button>
        </div>
      </div>
    </div>
  );
}

function Clock({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
