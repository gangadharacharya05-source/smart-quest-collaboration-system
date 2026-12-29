import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { setupSocketServer } from './socket.js';
import { authRouter } from './routes/auth.js';
import { createQuestRouter } from './routes/quests.js';
import { feedRouter } from './routes/feed.js';
import { createMetricsRouter } from './routes/metrics.js';
import { createChatRouter } from './routes/chat.js';
import { createNotificationRouter } from './routes/notifications.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

// CORS configuration (Diary Entry 11: "CORS errors between client and server ports during connection resolved")
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

// Initialize Socket.IO engine
const io = setupSocketServer(server);

// Base health route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'Smart Quest Collaboration System',
    architecture: 'Zero-Latency Persistent WebSocket + Optimistic Concurrency Core',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/auth', authRouter);
app.use('/api/quests', createQuestRouter(io));
app.use('/api/feed', feedRouter);
app.use('/api/metrics', createMetricsRouter(io));
app.use('/api/chat', createChatRouter(io));
app.use('/api/notifications', createNotificationRouter(io));

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../../client/dist');

// Serve client production build if available (enables visiting http://localhost:5000 directly)
app.use(express.static(clientDistPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
    return next();
  }
  const indexPath = path.join(clientDistPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) next();
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🛡️  SMART QUEST COLLABORATION SYSTEM - BACKEND READY  🛡️`);
  console.log(`⚡  REST API:        http://localhost:${PORT}/api/health`);
  console.log(`⚡  Socket.IO Engine: Listening on port ${PORT}`);
  console.log(`🔒  OCC & Gamification Engines: ACTIVE`);
  console.log(`=======================================================`);
});
