import { Server } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import { verifySocketToken } from './middleware/auth.js';
import { realtimeCache } from './cache.js';
import { db } from './db.js';

export function setupSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
  });

  // Track War Room / Guild Meeting participants: projectId -> Map(socketId -> { user, mediaState })
  const warRoomParticipants = new Map();

  // JWT Verification in Handshake (Diary Entry 11)
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      return next(new Error('Authentication token required'));
    }
    const user = verifySocketToken(token);
    if (!user) {
      return next(new Error('Invalid or expired socket credentials'));
    }
    socket.user = user;
    next();
  });

  io.on('connection', (socket) => {
    const user = socket.user;
    console.log(`[Socket.IO] User connected: ${user.name} (${user.role}) - Socket ID: ${socket.id}`);

    // Join Project Room
    socket.on('project:join', ({ projectId = 'proj-1' }) => {
      socket.join(`project:${projectId}`);
      socket.currentProjectId = projectId;

      realtimeCache.addUserToProject(projectId, socket.id, user);

      // Broadcast active presence list to the room
      const onlineUsers = realtimeCache.getOnlineUsers(projectId);
      io.to(`project:${projectId}`).emit('presence:sync', {
        projectId,
        onlineUsers,
      });

      console.log(`[Socket.IO] ${user.name} joined room project:${projectId}. Active count: ${onlineUsers.length}`);
    });

    // Leave Project Room
    socket.on('project:leave', ({ projectId }) => {
      if (projectId) {
        socket.leave(`project:${projectId}`);
        realtimeCache.removeUserFromProject(projectId, socket.id);
        const onlineUsers = realtimeCache.getOnlineUsers(projectId);
        io.to(`project:${projectId}`).emit('presence:sync', { projectId, onlineUsers });
      }
    });

    // ==========================================
    // 1. LIVE CHAT ENGINE (Event Channels)
    // ==========================================
    socket.on('chat:join_room', ({ projectId = 'proj-1' }) => {
      socket.join(`chat:${projectId}`);
    });

    socket.on('chat:send_message', ({ projectId = 'proj-1', text, questId = null }) => {
      if (!text || !text.trim()) return;

      const newMessage = db.insertOne('chat_messages', {
        _id: `chat-${uuidv4().slice(0, 8)}`,
        projectId,
        userId: user._id,
        userName: user.name,
        userRole: user.role,
        userClass: user.rpgClass || user.title || 'Adventurer',
        userAvatar: user.avatar,
        text: text.trim(),
        questId,
        timestamp: new Date().toISOString(),
      });

      // Broadcast to both project and chat rooms
      io.to(`project:${projectId}`).to(`chat:${projectId}`).emit('chat:receive_message', newMessage);
      console.log(`[Chat] [${projectId}] ${user.name}: ${text.slice(0, 30)}...`);
    });

    socket.on('chat:typing', ({ projectId = 'proj-1', isTyping }) => {
      socket.to(`project:${projectId}`).to(`chat:${projectId}`).emit('chat:user_typing', {
        userId: user._id,
        userName: user.name,
        isTyping,
      });
    });

    // ==========================================
    // 2. LIVE VIDEO WAR ROOM (WebRTC Signaling)
    // ==========================================
    socket.on('webrtc:join_war_room', ({ projectId = 'proj-1' }) => {
      const roomKey = `warroom:${projectId}`;
      socket.join(roomKey);

      if (!warRoomParticipants.has(projectId)) {
        warRoomParticipants.set(projectId, new Map());
      }
      const roomMap = warRoomParticipants.get(projectId);

      const participantInfo = {
        socketId: socket.id,
        userId: user._id,
        name: user.name,
        role: user.role,
        rpgClass: user.rpgClass || user.title || 'Adventurer',
        avatar: user.avatar,
        isMuted: false,
        isVideoOff: false,
        isScreenSharing: false,
        joinedAt: new Date().toISOString(),
      };

      // Send existing participants to the joining client
      const existingPeers = Array.from(roomMap.values()).filter(p => p.socketId !== socket.id);
      socket.emit('webrtc:existing_peers', { peers: existingPeers });

      roomMap.set(socket.id, participantInfo);

      // Notify other peers that a new hero entered the War Room
      socket.to(roomKey).emit('webrtc:peer_joined', participantInfo);

      // Broadcast meeting activity state to project
      io.to(`project:${projectId}`).emit('warroom:status', {
        active: true,
        count: roomMap.size,
        participants: Array.from(roomMap.values()),
      });

      console.log(`[WarRoom] ${user.name} joined warroom:${projectId}. Total: ${roomMap.size}`);
    });

    // WebRTC Peer-to-Peer Signaling Relay (Offer, Answer, ICE Candidates)
    socket.on('webrtc:signal', ({ targetSocketId, signalData }) => {
      io.to(targetSocketId).emit('webrtc:signal', {
        fromSocketId: socket.id,
        fromUser: user,
        signalData,
      });
    });

    // Sync media state (mute, camera off, screen sharing)
    socket.on('webrtc:media_state', ({ projectId = 'proj-1', isMuted, isVideoOff, isScreenSharing }) => {
      if (warRoomParticipants.has(projectId)) {
        const roomMap = warRoomParticipants.get(projectId);
        if (roomMap.has(socket.id)) {
          const current = roomMap.get(socket.id);
          current.isMuted = isMuted;
          current.isVideoOff = isVideoOff;
          current.isScreenSharing = isScreenSharing;

          socket.to(`warroom:${projectId}`).emit('webrtc:peer_media_updated', {
            socketId: socket.id,
            isMuted,
            isVideoOff,
            isScreenSharing,
          });
        }
      }
    });

    // Leave War Room
    socket.on('webrtc:leave_war_room', ({ projectId = 'proj-1' }) => {
      handleLeaveWarRoom(socket, projectId);
    });

    function handleLeaveWarRoom(s, pId) {
      if (warRoomParticipants.has(pId)) {
        const roomMap = warRoomParticipants.get(pId);
        if (roomMap.has(s.id)) {
          roomMap.delete(s.id);
          s.leave(`warroom:${pId}`);
          s.to(`warroom:${pId}`).emit('webrtc:peer_left', {
            socketId: s.id,
            userId: user._id,
          });

          io.to(`project:${pId}`).emit('warroom:status', {
            active: roomMap.size > 0,
            count: roomMap.size,
            participants: Array.from(roomMap.values()),
          });
          console.log(`[WarRoom] ${user.name} left warroom:${pId}. Remaining: ${roomMap.size}`);
        }
      }
    }

    // Reconnection State Resync (Diary Entry 25)
    socket.on('sync:request', ({ projectId = 'proj-1' }) => {
      const quests = db.find('quests', { projectId });
      const feed = db.find('activity_events', { projectId });
      feed.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      const onlineUsers = realtimeCache.getOnlineUsers(projectId);

      socket.emit('sync:response', {
        quests,
        feed: feed.slice(0, 50),
        onlineUsers,
        metrics: realtimeCache.getMetrics(),
      });
    });

    // Benchmark Latency Ping-Pong (Diary Entry 27)
    socket.on('benchmark:ping', (clientTimestamp) => {
      const serverTimestamp = Date.now();
      const latency = Math.max(1, serverTimestamp - clientTimestamp);
      realtimeCache.recordWebSocketLatency(latency);
      socket.emit('benchmark:pong', {
        clientTimestamp,
        serverTimestamp,
        measuredLatencyMs: latency,
      });
    });

    // Disconnect handling
    socket.on('disconnect', () => {
      const affectedProjectId = socket.currentProjectId || realtimeCache.removeUserBySocketId(socket.id);
      if (affectedProjectId) {
        realtimeCache.removeUserFromProject(affectedProjectId, socket.id);
        const onlineUsers = realtimeCache.getOnlineUsers(affectedProjectId);
        io.to(`project:${affectedProjectId}`).emit('presence:sync', {
          projectId: affectedProjectId,
          onlineUsers,
        });
        handleLeaveWarRoom(socket, affectedProjectId);
      }
      console.log(`[Socket.IO] Disconnected: ${user.name} (${socket.id})`);
    });
  });

  return io;
}
