import { io } from 'socket.io-client';

let socket = null;

export function getSocketUrl() {
  if (typeof window !== 'undefined') {
    // If inside a devtunnel or remote host, use current origin (Vite proxy forwards /socket.io)
    if (window.location.hostname.includes('devtunnels.ms')) {
      return window.location.origin;
    }
    // If on localhost / 127.0.0.1
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:5000';
    }
    return window.location.origin;
  }
  return 'http://localhost:5000';
}

export function initSocket(token) {
  if (socket && socket.connected) {
    return socket;
  }

  const socketUrl = getSocketUrl();

  try {
    socket = io(socketUrl, {
      auth: {
        token,
      },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 20,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('[Socket.IO Client] Connected successfully with ID:', socket.id);
    });

    socket.on('connect_error', (err) => {
      console.error('[Socket.IO Client] Connection error:', err.message);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket.IO Client] Disconnected:', reason);
    });

    return socket;
  } catch (err) {
    console.error('[Socket.IO Client] Initialization error:', err);
    return null;
  }
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
